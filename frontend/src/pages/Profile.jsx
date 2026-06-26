import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import Toast from '../components/Toast';
import Spinner from '../components/Spinner';
import { User, Phone, MapPin, Mail, Award, CheckCircle2, AlertCircle, RefreshCw, ClipboardList, ShieldAlert } from 'lucide-react';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [snaps, setSnaps] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    fetchSnaps();
  }, []);

  const fetchSnaps = async () => {
    setIsLoading(true);
    try {
      const data = await api.get('/plastic-items');
      setSnaps(data);
      setDemoMode(false);
    } catch (err) {
      console.warn('API error fetching snaps. Loading from local storage.');
      const local = JSON.parse(localStorage.getItem('snapped_items') || '[]');
      setSnaps(local);
      setDemoMode(true);
    } finally {
      setIsLoading(false);
    }
  };

  const totalSnapsCount = snaps.length;
  const totalWeight = snaps.reduce((sum, snap) => sum + parseFloat(snap.weight_kg || 0), 0).toFixed(1);
  const collectedWeight = snaps
    .filter(s => s.status === 'collected')
    .reduce((sum, s) => sum + parseFloat(s.weight_kg || 0), 0);
  const ecoPoints = Math.round(collectedWeight * 10);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Side: Profile Card */}
        <div className="w-full md:w-1/3 space-y-6">
          <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm text-center">
            {/* Avatar block */}
            <div className="relative w-28 h-28 bg-gradient-to-br from-primary-light to-primary rounded-full mx-auto flex items-center justify-center text-white mb-4 shadow-md ring-8 ring-emerald-50">
              <User className="w-14 h-14" />
            </div>
            
            <h2 className="text-2xl font-extrabold text-emerald-950">{user?.name}</h2>
            <p className="text-gray-400 text-xs mt-0.5">Eco-Citizen Partner</p>

            {/* Eco badge */}
            <div className="mt-4 flex items-center justify-center space-x-2 bg-emerald-50 text-primary-dark px-4 py-2 rounded-2xl border border-emerald-100 shadow-sm w-max mx-auto font-bold text-sm">
              <Award className="w-5 h-5 text-primary animate-pulse" />
              <span>{ecoPoints} Eco-Points</span>
            </div>

            {/* Micro details */}
            <div className="mt-8 text-left space-y-4 border-t border-emerald-50 pt-6 text-sm text-gray-600">
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="truncate">{user?.email}</span>
              </div>
              {user?.phone && (
                <div className="flex items-center space-x-3">
                  <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{user.phone}</span>
                </div>
              )}
              {user?.address && (
                <div className="flex items-start space-x-3">
                  <MapPin className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                  <span className="text-xs leading-relaxed">{user.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick stats summary */}
          <div className="bg-emerald-950 text-white rounded-3xl p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-emerald-300 uppercase tracking-wider mb-2">Recycling Impact</h4>
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-sm text-emerald-100 font-semibold">Total Scraps Snapped</span>
              <span className="text-xl font-bold">{totalSnapsCount} items</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-emerald-100 font-semibold">Overall Recycled weight</span>
              <span className="text-xl font-bold">{totalWeight} kg</span>
            </div>
          </div>
        </div>

        {/* Right Side: Snap Submission History */}
        <div className="flex-1 w-full">
          <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm min-h-[500px]">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-emerald-50">
              <h3 className="text-xl font-bold text-emerald-950 flex items-center space-x-2">
                <ClipboardList className="w-5 h-5 text-primary" />
                <span>My Snaps History</span>
              </h3>
              <button 
                onClick={fetchSnaps}
                className="text-gray-400 hover:text-primary transition-colors"
                title="Refresh snaps history"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {demoMode && (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-center space-x-1.5 text-amber-800 text-xs font-semibold">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>Running offline fallback. Syncing history locally.</span>
              </div>
            )}

            {isLoading ? (
              <Spinner />
            ) : snaps.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-400 font-bold mb-2">No scraps submitted yet! 📷</p>
                <p className="text-gray-500 text-xs mb-4">Snap photos of plastic items on your phone and submit them to find buyers.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {snaps.map((snap) => (
                  <div 
                    key={snap.id} 
                    className="border border-emerald-50 rounded-2xl overflow-hidden bg-emerald-50/10 flex flex-col justify-between"
                  >
                    <div>
                      {/* Image */}
                      {snap.image_url && (
                        <div className="relative h-40">
                          <img
                            src={snap.image_url.startsWith('http') || snap.image_url.startsWith('blob')
                              ? snap.image_url 
                              : `http://localhost:5000${snap.image_url}`}
                            alt={snap.plastic_type}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 right-2">
                            <span className={`inline-block px-2 py-0.5 rounded-lg text-xxs font-bold uppercase tracking-wider ${
                              snap.status === 'collected' 
                                ? 'bg-green-600 text-white shadow-sm' 
                                : 'bg-amber-600 text-white shadow-sm'
                            }`} style={{ fontSize: '0.65rem' }}>
                              {snap.status}
                            </span>
                          </div>
                        </div>
                      )}
                      
                      {/* Body */}
                      <div className="p-4 space-y-2">
                        <div className="flex justify-between items-start">
                          <h4 className="font-extrabold text-emerald-950 text-sm">
                            {snap.plastic_type} Plastic
                          </h4>
                          <span className="text-emerald-950 font-bold text-xs bg-emerald-100 px-2 py-0.5 rounded-lg">
                            {snap.weight_kg} kg
                          </span>
                        </div>
                        {snap.description && (
                          <p className="text-gray-500 text-xs italic mt-1 font-medium truncate">
                            "{snap.description}"
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {/* Footer date */}
                    <div className="bg-emerald-50/20 px-4 py-2 border-t border-emerald-50 flex items-center justify-between text-xxs text-gray-400 font-semibold" style={{ fontSize: '0.7rem' }}>
                      <span>ID: #{snap.id}</span>
                      <span>{new Date(snap.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
