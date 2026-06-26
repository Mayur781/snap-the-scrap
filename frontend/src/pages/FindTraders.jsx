import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import Toast from '../components/Toast';
import Spinner from '../components/Spinner';
import { MapPin, Search, Calendar, Phone, Mail, Award, CheckCircle, ShieldAlert } from 'lucide-react';

const SEED_TRADERS = [
  { id: 1, name: 'John Doe', business_name: 'EcoCycle Solutions', phone: '+1 555-0199', email: 'contact@ecocycle.com', address: '123 Green Valley Road, Eco City', latitude: 37.774929, longitude: -122.419416, accepted_plastic_types: 'PET,HDPE,PP', is_available: true },
  { id: 2, name: 'Sarah Jenkins', business_name: 'GreenEarth Traders', phone: '+1 555-0245', email: 'sarah@greenearth.com', address: '456 Redwood Boulevard, Forest Hills', latitude: 37.789172, longitude: -122.401447, accepted_plastic_types: 'PVC,LDPE,PP', is_available: true },
  { id: 3, name: 'Robert Chen', business_name: 'PolyRecycle Co.', phone: '+1 555-0377', email: 'info@polyrecycle.com', address: '789 Industry Ave, Tech District', latitude: 37.762145, longitude: -122.438947, accepted_plastic_types: 'PET,PP,PS', is_available: true },
  { id: 4, name: 'Elena Rostova', business_name: 'ScrapMaster Recycling', phone: '+1 555-0488', email: 'elena@scrapmaster.com', address: '101 Recycling Street, Downtown', latitude: 37.778945, longitude: -122.411234, accepted_plastic_types: 'PET,HDPE,LDPE,PP,PS,Other', is_available: true },
  { id: 5, name: 'Michael Green', business_name: 'PurePlanet Waste', phone: '+1 555-0599', email: 'michael@pureplanet.com', address: '202 Clean Air Way, Ocean Breeze', latitude: 37.750123, longitude: -122.420987, accepted_plastic_types: 'HDPE,LDPE,Other', is_available: true }
];

const FindTraders = () => {
  const { user } = useContext(AuthContext);
  const [traders, setTraders] = useState([]);
  const [userItems, setUserItems] = useState([]);
  const [filterType, setFilterType] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [selectedTrader, setSelectedTrader] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [scheduledDate, setScheduledDate] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTraders();
    fetchUserItems();
  }, [filterType]);

  const fetchTraders = async () => {
    setIsLoading(true);
    try {
      const endpoint = filterType ? `/traders?plastic_type=${filterType}` : '/traders';
      const data = await api.get(endpoint);
      setTraders(data);
      setDemoMode(false);
    } catch (err) {
      console.warn('API error fetching traders. Falling back to local mock data.', err);
      // Fallback
      let mockList = SEED_TRADERS;
      if (filterType) {
        mockList = SEED_TRADERS.filter(trader => 
          trader.accepted_plastic_types.toLowerCase().includes(filterType.toLowerCase())
        );
      }
      setTraders(mockList);
      setDemoMode(true);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserItems = async () => {
    try {
      const data = await api.get('/plastic-items');
      // Filter out collected items; only pending are eligible for scheduling
      const pendingItems = data.filter(item => item.status === 'pending');
      setUserItems(pendingItems);
    } catch (err) {
      // Fallback
      const localItems = JSON.parse(localStorage.getItem('snapped_items') || '[]');
      const pendingItems = localItems.filter(item => item.status === 'pending');
      setUserItems(pendingItems);
    }
  };

  const handleOpenBookingModal = (trader) => {
    setSelectedTrader(trader);
    // Auto-select first item if available
    if (userItems.length > 0) {
      setSelectedItem(userItems[0]);
    }
    // Default tomorrow's date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setScheduledDate(tomorrow.toISOString().split('T')[0]);
  };

  const handleCloseBookingModal = () => {
    setSelectedTrader(null);
    setSelectedItem(null);
    setScheduledDate('');
    setNotes('');
  };

  const handleBookPickup = async (e) => {
    e.preventDefault();
    if (!selectedTrader || !selectedItem || !scheduledDate) {
      setToast({ message: 'Please select an item and scheduling date.', type: 'error' });
      return;
    }

    setBookingLoading(true);
    const pickupData = {
      trader_id: selectedTrader.id,
      plastic_item_id: selectedItem.id,
      scheduled_date: scheduledDate,
      notes: notes
    };

    try {
      await api.post('/pickups', pickupData);
      setToast({ message: 'Pickup Scheduled! ♻️', type: 'success' });
      
      // Update plastic items list status locally
      const localItems = JSON.parse(localStorage.getItem('snapped_items') || '[]');
      const updatedLocal = localItems.map(item => {
        if (item.id === selectedItem.id) {
          return { ...item, status: 'scheduled' }; // optional status update local
        }
        return item;
      });
      localStorage.setItem('snapped_items', JSON.stringify(updatedLocal));
      
      setTimeout(() => {
        handleCloseBookingModal();
        navigate('/my-pickups');
      }, 1200);
    } catch (err) {
      console.warn('API booking failed. Saving pickup in LocalStorage fallback.', err);
      
      // Local Fallback
      const mockPickup = {
        id: Math.floor(Math.random() * 10000) + 1,
        user_id: user ? user.id : 1,
        trader_id: selectedTrader.id,
        plastic_item_id: selectedItem.id,
        scheduled_date: scheduledDate,
        status: 'scheduled',
        notes: notes,
        created_at: new Date().toISOString(),
        // Join properties
        trader_name: selectedTrader.name,
        trader_business_name: selectedTrader.business_name,
        trader_phone: selectedTrader.phone,
        trader_email: selectedTrader.email,
        trader_address: selectedTrader.address,
        plastic_type: selectedItem.plastic_type,
        weight_kg: selectedItem.weight_kg,
        image_url: selectedItem.image_url
      };

      const localPickups = JSON.parse(localStorage.getItem('scheduled_pickups') || '[]');
      localPickups.unshift(mockPickup);
      localStorage.setItem('scheduled_pickups', JSON.stringify(localPickups));

      // Also update status of item to scheduled
      const localSnaps = JSON.parse(localStorage.getItem('snapped_items') || '[]');
      const updatedSnaps = localSnaps.map(snap => {
        if (snap.id === selectedItem.id) {
          return { ...snap, status: 'scheduled' };
        }
        return snap;
      });
      localStorage.setItem('snapped_items', JSON.stringify(updatedSnaps));

      setToast({ message: 'Pickup Scheduled (Demo Mode)! ♻️', type: 'success' });
      
      setTimeout(() => {
        handleCloseBookingModal();
        navigate('/my-pickups');
      }, 1200);
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-emerald-950">Recycling Trader Directory</h1>
          <p className="text-gray-500 text-sm mt-1">Connect with nearby licensed traders accepting your scrap type</p>
        </div>

        {demoMode && (
          <div className="mt-4 md:mt-0 flex items-center space-x-1.5 bg-amber-50 text-amber-800 px-3.5 py-2 rounded-2xl border border-amber-200 text-xs font-semibold">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>Local Demo Mode active</span>
          </div>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-emerald-100 p-4 rounded-3xl shadow-sm mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center space-x-2 text-emerald-950 font-bold text-sm w-full sm:w-auto">
          <Search className="w-5 h-5 text-primary" />
          <span>Filter by Plastic Type:</span>
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="w-full sm:w-64 px-4 py-2.5 bg-emerald-50/40 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl text-sm font-semibold outline-none"
        >
          <option value="">All Plastics</option>
          <option value="PET">PET (Type 1)</option>
          <option value="HDPE">HDPE (Type 2)</option>
          <option value="PVC">PVC (Type 3)</option>
          <option value="LDPE">LDPE (Type 4)</option>
          <option value="PP">PP (Type 5)</option>
          <option value="PS">PS (Type 6)</option>
          <option value="Other">Other (Type 7)</option>
        </select>
      </div>

      {/* Grid listing */}
      {isLoading ? (
        <Spinner />
      ) : traders.length === 0 ? (
        <div className="text-center py-16 bg-white border border-emerald-100 rounded-3xl shadow-sm">
          <p className="text-gray-500 font-semibold text-lg">No traders found accepting {filterType} scraps. ♻️</p>
          <button 
            onClick={() => setFilterType('')}
            className="mt-4 text-primary hover:underline font-bold text-sm"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {traders.map((trader) => (
            <div 
              key={trader.id} 
              className="bg-white border border-emerald-100 hover:border-emerald-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <span className="inline-block bg-emerald-50 text-primary-dark px-2.5 py-1 rounded-xl text-xs font-bold border border-emerald-100 mb-2">
                      Available for Pickup
                    </span>
                    <h3 className="text-xl font-bold text-emerald-950 leading-tight">
                      {trader.business_name || trader.name}
                    </h3>
                    <p className="text-gray-400 text-xs mt-0.5">Prop: {trader.name}</p>
                  </div>
                </div>

                {/* Info List */}
                <div className="space-y-2 text-sm text-gray-600 mb-6">
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                    <span>{trader.address}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{trader.phone}</span>
                  </div>
                  {trader.email && (
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>{trader.email}</span>
                    </div>
                  )}
                </div>

                {/* Accepted Types */}
                <div className="mb-6">
                  <span className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
                    Accepted Materials:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {trader.accepted_plastic_types.split(',').map((type) => (
                      <span 
                        key={type}
                        className="bg-emerald-100/40 text-primary-dark font-bold text-xxs px-2.5 py-1 rounded-lg"
                        style={{ fontSize: '0.7rem' }}
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div>
                <button
                  onClick={() => handleOpenBookingModal(trader)}
                  className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex justify-center items-center space-x-1.5 text-sm"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Pickup</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Dialog Modal */}
      {selectedTrader && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-emerald-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-emerald-100 rounded-3xl shadow-2xl max-w-lg w-full p-8 relative">
            <h2 className="text-2xl font-extrabold text-emerald-950 mb-2">Schedule Recycling Pickup</h2>
            <p className="text-gray-500 text-sm mb-6">
              Book collection with <span className="font-bold text-emerald-950">{selectedTrader.business_name}</span>.
            </p>

            {userItems.length === 0 ? (
              <div className="text-center py-6 bg-emerald-50/20 border border-emerald-100 rounded-2xl mb-6">
                <p className="text-sm font-semibold text-gray-500">
                  You have no pending snaps to schedule for pickup! 📸
                </p>
                <button
                  onClick={() => {
                    handleCloseBookingModal();
                    navigate('/snap-it');
                  }}
                  className="mt-3 text-primary font-bold text-sm hover:underline"
                >
                  Snap a photo of your scrap first
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookPickup} className="space-y-5">
                {/* Select Scrap Item */}
                <div>
                  <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
                    Choose Scrapped Plastic Item *
                  </label>
                  <select
                    value={selectedItem ? selectedItem.id : ''}
                    onChange={(e) => {
                      const item = userItems.find(i => i.id === parseInt(e.target.value, 10));
                      setSelectedItem(item);
                    }}
                    className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl text-sm font-semibold outline-none"
                  >
                    {userItems.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.plastic_type} scrap - {item.weight_kg} kg ({item.description || 'No description'})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Scheduled Date */}
                <div>
                  <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
                    Select Collection Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl text-sm font-semibold outline-none"
                  />
                </div>

                {/* Extra Notes */}
                <div>
                  <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
                    Pickup Notes / Special Instructions
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Ring the bell on arrival, box is on the porch..."
                    rows="2"
                    className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl text-sm font-semibold outline-none resize-none"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="flex-1 bg-primary hover:bg-primary-dark disabled:bg-emerald-800/60 text-white font-bold py-3.5 px-4 rounded-2xl shadow-md transition-colors flex justify-center items-center space-x-2"
                  >
                    {bookingLoading ? (
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <>
                        <span>Confirm Booking</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseBookingModal}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3.5 px-6 rounded-2xl transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FindTraders;
export { SEED_TRADERS };
