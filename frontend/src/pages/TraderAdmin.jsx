import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Toast from '../components/Toast';
import Spinner from '../components/Spinner';
import { SEED_TRADERS } from './FindTraders';
import { ClipboardList, CheckCircle2, User, Phone, MapPin, Building, ShieldAlert, Check } from 'lucide-react';

const TraderAdmin = () => {
  const [traders, setTraders] = useState(SEED_TRADERS);
  const [selectedTraderId, setSelectedTraderId] = useState(1);
  const [pickups, setPickups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('scheduled');
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    fetchTradersList();
  }, []);

  useEffect(() => {
    fetchTraderPickups();
  }, [selectedTraderId]);

  const fetchTradersList = async () => {
    try {
      const data = await api.get('/traders');
      if (data.length > 0) {
        setTraders(data);
        setSelectedTraderId(data[0].id);
      }
    } catch (e) {
      console.warn('API error loading traders list for admin panel. Using seeds.');
      setTraders(SEED_TRADERS);
    }
  };

  const fetchTraderPickups = async () => {
    setIsLoading(true);
    try {
      const data = await api.get(`/pickups/trader/${selectedTraderId}`);
      setPickups(data);
      setDemoMode(false);
    } catch (err) {
      console.warn('API error fetching trader pickups. Loading from local storage.');
      const local = JSON.parse(localStorage.getItem('scheduled_pickups') || '[]');
      const filtered = local.filter(p => p.trader_id === parseInt(selectedTraderId, 10));
      setPickups(filtered);
      setDemoMode(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (pickupId, status) => {
    try {
      // Try calling backend status update
      await api.put(`/pickups/${pickupId}/status`, { status });
      setToast({ message: `Pickup marked as ${status}!`, type: 'success' });
      fetchTraderPickups();
    } catch (err) {
      console.warn('API status update failed. Performing local storage update fallback.', err);
      
      // Local Fallback: Update Pickups
      const localPickups = JSON.parse(localStorage.getItem('scheduled_pickups') || '[]');
      const targetPickup = localPickups.find(p => p.id === pickupId);
      
      if (!targetPickup) {
        setToast({ message: 'Pickup not found locally.', type: 'error' });
        return;
      }

      const updatedPickups = localPickups.map(p => {
        if (p.id === pickupId) {
          return { ...p, status };
        }
        return p;
      });
      localStorage.setItem('scheduled_pickups', JSON.stringify(updatedPickups));

      // Local Fallback: Update Snaps
      const localSnaps = JSON.parse(localStorage.getItem('snapped_items') || '[]');
      const updatedSnaps = localSnaps.map(snap => {
        if (snap.id === targetPickup.plastic_item_id) {
          return { ...snap, status: status === 'completed' ? 'collected' : 'pending' };
        }
        return snap;
      });
      localStorage.setItem('snapped_items', JSON.stringify(updatedSnaps));

      setToast({ message: `Success (Demo Mode): Collection marked as ${status}.`, type: 'success' });
      
      // Reload UI list
      const filtered = updatedPickups.filter(p => p.trader_id === parseInt(selectedTraderId, 10));
      setPickups(filtered);
    }
  };

  const filteredPickups = pickups.filter(p => p.status === activeTab);
  const currentTraderName = traders.find(t => t.id === parseInt(selectedTraderId, 10))?.business_name || 'Eco Partner';

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-emerald-950">Trader Service Portal</h1>
          <p className="text-gray-500 text-sm mt-1">Simulate collector operations and manage bookings</p>
        </div>

        {/* Account Switcher */}
        <div className="mt-4 md:mt-0 flex items-center space-x-3 bg-white border border-emerald-100 p-3 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center space-x-1">
            <Building className="w-4 h-4 text-primary" />
            <span>Active Account:</span>
          </span>
          <select
            value={selectedTraderId}
            onChange={(e) => setSelectedTraderId(e.target.value)}
            className="bg-emerald-50/40 border border-emerald-100 focus:border-primary focus:ring-1 focus:ring-primary/20 rounded-xl text-xs font-bold outline-none py-1.5 px-3"
          >
            {traders.map(t => (
              <option key={t.id} value={t.id}>
                {t.business_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {demoMode && (
        <div className="mb-6 p-3.5 bg-amber-50 border border-amber-200 rounded-3xl flex items-center space-x-1.5 text-amber-800 text-xs font-semibold shadow-sm">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
          <span>Admin Portal is operating locally. Action changes will write back to browser cache memory.</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-emerald-100 mb-6">
        <button
          onClick={() => setActiveTab('scheduled')}
          className={`pb-3.5 px-6 font-bold text-sm border-b-2 transition-all ${
            activeTab === 'scheduled'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-400 hover:text-emerald-950'
          }`}
        >
          Scheduled Requests ({pickups.filter(p => p.status === 'scheduled').length})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`pb-3.5 px-6 font-bold text-sm border-b-2 transition-all ${
            activeTab === 'completed'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-400 hover:text-emerald-950'
          }`}
        >
          Completed Collections ({pickups.filter(p => p.status === 'completed').length})
        </button>
      </div>

      {/* List */}
      {isLoading ? (
        <Spinner />
      ) : filteredPickups.length === 0 ? (
        <div className="text-center py-16 bg-white border border-emerald-100 rounded-3xl shadow-sm">
          <ClipboardList className="w-12 h-12 text-emerald-200 mx-auto mb-3" />
          <p className="text-gray-400 font-semibold text-base">
            No {activeTab} pickups found for {currentTraderName}.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPickups.map((pickup) => (
            <div 
              key={pickup.id} 
              className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center"
            >
              {/* Left Info: Scrap detail & client address */}
              <div className="flex gap-4 items-start w-full md:w-auto">
                {pickup.image_url && (
                  <img
                    src={pickup.image_url.startsWith('http') || pickup.image_url.startsWith('blob')
                      ? pickup.image_url 
                      : `http://localhost:5000${pickup.image_url}`}
                    alt="Scrap item"
                    className="w-20 h-20 object-cover rounded-2xl border border-emerald-100 shadow-sm shrink-0"
                  />
                )}
                <div>
                  <div className="mb-2">
                    <span className="bg-emerald-100 text-primary-dark font-extrabold text-xs px-2.5 py-0.5 rounded-lg border border-emerald-200">
                      {pickup.plastic_type} Scrap
                    </span>
                    <span className="ml-2 text-emerald-950 font-bold text-sm">
                      {pickup.weight_kg} kg
                    </span>
                  </div>
                  
                  {/* Client Info */}
                  <div className="space-y-1 mt-3">
                    <div className="flex items-center space-x-1.5 text-xs text-gray-500 font-semibold">
                      <User className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>Sender: <strong className="text-emerald-950">{pickup.user_name || 'Eco Citizen'}</strong></span>
                    </div>
                    <div className="flex items-center space-x-1.5 text-xs text-gray-500 font-semibold">
                      <Phone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>Phone: {pickup.user_phone || '+1 555-xxxx'}</span>
                    </div>
                    <div className="flex items-start space-x-1.5 text-xs text-gray-500 font-semibold max-w-md">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">Address: {pickup.user_address || 'No address specified'}</span>
                    </div>
                  </div>
                  
                  {pickup.notes && (
                    <p className="mt-3 text-xs text-emerald-800 italic bg-emerald-50/20 px-3 py-1.5 rounded-xl border border-emerald-50/40">
                      Notes: "{pickup.notes}"
                    </p>
                  )}
                </div>
              </div>

              {/* Right Info: Dates & Actions */}
              <div className="w-full md:w-auto border-t md:border-t-0 border-emerald-50 pt-4 md:pt-0 flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 shrink-0">
                <div className="text-left md:text-right">
                  <span className="block text-xxs font-bold text-gray-400 uppercase tracking-wider" style={{ fontSize: '0.65rem' }}>Collection Date</span>
                  <span className="font-extrabold text-emerald-950 text-sm">
                    {new Date(pickup.scheduled_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                  </span>
                </div>

                {pickup.status === 'scheduled' && (
                  <button
                    onClick={() => handleUpdateStatus(pickup.id, 'completed')}
                    className="bg-primary hover:bg-primary-dark text-white font-bold py-2.5 px-5 rounded-2xl shadow-sm hover:shadow-md transition-all text-xs flex items-center space-x-1"
                  >
                    <Check className="w-4 h-4" />
                    <span>Complete Collection</span>
                  </button>
                )}
                
                {pickup.status === 'completed' && (
                  <div className="flex items-center space-x-1 text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-2xl text-xs font-bold shadow-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Collected</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TraderAdmin;
