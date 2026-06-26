import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import Toast from '../components/Toast';
import Spinner from '../components/Spinner';
import { Camera, Calendar, Award, CheckCircle2, AlertCircle, ShoppingBag, ArrowRight, ShieldAlert } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [snaps, setSnaps] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    let itemsLoaded = false;
    let pickupsLoaded = false;

    // Load Snaps
    try {
      const data = await api.get('/plastic-items');
      setSnaps(data);
      itemsLoaded = true;
    } catch (err) {
      console.warn('API snaps fetch failed. Loading from local storage.');
      const local = JSON.parse(localStorage.getItem('snapped_items') || '[]');
      setSnaps(local);
      setDemoMode(true);
    }

    // Load Pickups
    if (user) {
      try {
        const data = await api.get(`/pickups/${user.id}`);
        setPickups(data);
        pickupsLoaded = true;
      } catch (err) {
        console.warn('API pickups fetch failed. Loading from local storage.');
        const local = JSON.parse(localStorage.getItem('scheduled_pickups') || '[]');
        setPickups(local);
        setDemoMode(true);
      }
    }

    setIsLoading(false);
  };

  // Statistics calculation
  const totalWeight = snaps.reduce((sum, s) => sum + parseFloat(s.weight_kg || 0), 0).toFixed(1);
  const pickupsScheduled = pickups.filter(p => p.status === 'scheduled').length;
  const pickupsCompleted = pickups.filter(p => p.status === 'completed').length;
  
  // Eco points calculation: 10 points per kg of collected plastic
  const collectedWeight = snaps
    .filter(s => s.status === 'collected')
    .reduce((sum, s) => sum + parseFloat(s.weight_kg || 0), 0);
  const ecoPoints = Math.round(collectedWeight * 10);

  // Recent snaps list (last 3 items)
  const recentSnaps = snaps.slice(0, 3);
  // Upcoming pickups (scheduled only, last 3)
  const upcomingPickups = pickups.filter(p => p.status === 'scheduled').slice(0, 3);

  if (isLoading) {
    return <Spinner fullPage />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary to-emerald-800 text-white rounded-3xl p-8 mb-8 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 bg-white/10 w-64 h-64 rounded-full"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold mb-2">Welcome Back, {user?.name}!</h1>
            <p className="text-emerald-100 max-w-xl">
              Thank you for keeping our ecosystem clean. Keep snapping and recycling to earn more points!
            </p>
          </div>
          <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm border border-white/20 p-4 rounded-2xl w-max">
            <Award className="w-8 h-8 text-primary-light animate-bounce" />
            <div>
              <span className="block text-2xl font-bold">{ecoPoints}</span>
              <span className="text-xs text-emerald-100 font-semibold uppercase tracking-wider">Eco-Points Earned</span>
            </div>
          </div>
        </div>
      </div>

      {demoMode && (
        <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-3xl flex items-center space-x-2 text-amber-800 text-sm font-semibold shadow-sm">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
          <span>Notice: App is running in database-offline mode. Changes are saved to local browser memory.</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        {/* Total submitted */}
        <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-primary rounded-2xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-2xl font-extrabold text-emerald-950">{totalWeight} kg</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Plastic Snapped</span>
          </div>
        </div>

        {/* Pickups Scheduled */}
        <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-primary rounded-2xl">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-2xl font-extrabold text-emerald-950">{pickupsScheduled}</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Upcoming Pickups</span>
          </div>
        </div>

        {/* Pickups Completed */}
        <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-primary rounded-2xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-2xl font-extrabold text-emerald-950">{pickupsCompleted}</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Completed Collections</span>
          </div>
        </div>
      </div>

      {/* Sub-grid: Recent Snaps & Upcoming Pickups */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Snaps Card */}
        <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-emerald-50">
            <h2 className="text-xl font-bold text-emerald-950 flex items-center space-x-2">
              <Camera className="w-5 h-5 text-primary" />
              <span>Recent Snaps</span>
            </h2>
            <Link to="/snap-it" className="text-primary hover:text-primary-dark font-bold text-xs flex items-center space-x-0.5">
              <span>Snap New</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentSnaps.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400 font-semibold mb-2">No scraps snapped yet! 📷</p>
              <Link to="/snap-it" className="text-primary font-bold text-sm hover:underline">
                Upload your first scrap photo
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentSnaps.map((snap) => (
                <div key={snap.id} className="flex items-center gap-4 bg-emerald-50/20 border border-emerald-50 p-4 rounded-2xl">
                  {snap.image_url && (
                    <img
                      src={snap.image_url.startsWith('http') || snap.image_url.startsWith('blob')
                        ? snap.image_url 
                        : `http://localhost:5000${snap.image_url}`}
                      alt={snap.plastic_type}
                      className="w-16 h-16 object-cover rounded-xl border border-emerald-100"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-950 text-sm">{snap.plastic_type} Scrap</span>
                      <span className="text-xs text-gray-500 font-medium">{new Date(snap.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-gray-500 font-medium truncate mt-0.5">{snap.weight_kg} kg — {snap.description || 'No description'}</p>
                    <div className="mt-2">
                      <span className={`inline-block px-2.5 py-0.5 rounded-lg text-xxs font-bold uppercase tracking-wider ${
                        snap.status === 'collected' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`} style={{ fontSize: '0.65rem' }}>
                        {snap.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              
              {snaps.length > 3 && (
                <Link to="/profile" className="block text-center text-primary font-bold text-xs mt-4 hover:underline">
                  View All Submissions
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Pickups Card */}
        <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-emerald-50">
            <h2 className="text-xl font-bold text-emerald-950 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-primary" />
              <span>Upcoming Pickups</span>
            </h2>
            <Link to="/find-traders" className="text-primary hover:text-primary-dark font-bold text-xs flex items-center space-x-0.5">
              <span>Book New</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {upcomingPickups.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400 font-semibold mb-2">No upcoming pickups scheduled. ♻️</p>
              <Link to="/find-traders" className="text-primary font-bold text-sm hover:underline">
                Find local traders
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingPickups.map((pickup) => (
                <div key={pickup.id} className="bg-emerald-50/20 border border-emerald-50 p-4 rounded-2xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-emerald-950 text-sm">{pickup.trader_business_name || 'Recycling Partner'}</span>
                    <span className="bg-primary-light/20 text-primary-dark font-bold text-xs px-2.5 py-0.5 rounded-lg border border-primary-light/10">
                      {new Date(pickup.scheduled_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 space-y-1">
                    <p><span className="font-semibold text-emerald-900">Scrap details:</span> {pickup.plastic_type} - {pickup.weight_kg} kg</p>
                    <p><span className="font-semibold text-emerald-900">Collector phone:</span> {pickup.trader_phone}</p>
                    {pickup.notes && <p className="italic mt-1 text-emerald-700/80">"{pickup.notes}"</p>}
                  </div>
                </div>
              ))}
              
              <Link to="/my-pickups" className="block text-center text-primary font-bold text-xs mt-4 hover:underline">
                View All Pickups
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
