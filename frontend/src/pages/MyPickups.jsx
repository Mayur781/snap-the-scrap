import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import Toast from '../components/Toast';
import Spinner from '../components/Spinner';
import { Calendar, CheckCircle2, XCircle, MapPin, Phone, MessageSquare, Award } from 'lucide-react';

const MyPickups = () => {
  const { user } = useContext(AuthContext);
  const [pickups, setPickups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPickups();
  }, []);

  const fetchPickups = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await api.get(`/pickups/${user.id}`);
      setPickups(data);
      setDemoMode(false);
    } catch (err) {
      console.warn('API error fetching pickups. Falling back to Local Storage.');
      const local = JSON.parse(localStorage.getItem('scheduled_pickups') || '[]');
      setPickups(local);
      setDemoMode(true);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center space-x-1 bg-green-50 text-green-800 px-3 py-1 rounded-xl text-xs font-bold border border-green-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center space-x-1 bg-rose-50 text-rose-800 px-3 py-1 rounded-xl text-xs font-bold border border-rose-200">
            <XCircle className="w-3.5 h-3.5" />
            <span>Cancelled</span>
          </span>
        );
      case 'scheduled':
      default:
        return (
          <span className="inline-flex items-center space-x-1 bg-blue-50 text-blue-800 px-3 py-1 rounded-xl text-xs font-bold border border-blue-200">
            <Calendar className="w-3.5 h-3.5" />
            <span>Scheduled</span>
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-emerald-950">My Scheduled Pickups</h1>
          <p className="text-gray-500 text-sm mt-1">Track and manage your recycling bookings with our traders</p>
        </div>
        <Link 
          to="/find-traders" 
          className="mt-4 sm:mt-0 bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-2xl shadow-sm hover:shadow-md transition-all text-sm text-center w-max"
        >
          Book Another Pickup ♻️
        </Link>
      </div>

      {demoMode && (
        <div className="mb-6 p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs font-semibold">
          ⚠️ Local Demo Mode active. Loading saved pick-ups from local storage cache.
        </div>
      )}

      {isLoading ? (
        <Spinner />
      ) : pickups.length === 0 ? (
        <div className="text-center py-16 bg-white border border-emerald-100 rounded-3xl shadow-sm">
          <p className="text-gray-500 font-semibold text-lg mb-2">No pickups scheduled yet! 📅</p>
          <p className="text-gray-400 text-sm mb-6">Choose a recycling partner from our trader directory to schedule collection.</p>
          <Link
            to="/find-traders"
            className="text-primary font-bold text-sm hover:underline"
          >
            Find a Recycling Trader
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {pickups.map((pickup) => (
            <div 
              key={pickup.id} 
              className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center"
            >
              {/* Left Side: Scrap info & status */}
              <div className="flex gap-4 items-start">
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
                  <div className="flex items-center space-x-2.5 mb-1.5 flex-wrap gap-y-1">
                    <h3 className="font-extrabold text-emerald-950 text-base">
                      {pickup.plastic_type} Scrap Collection
                    </h3>
                    {getStatusBadge(pickup.status)}
                  </div>
                  <p className="text-sm font-semibold text-emerald-900 mb-1">
                    Estimated weight: <span className="text-emerald-950 font-bold">{pickup.weight_kg} kg</span>
                  </p>
                  
                  {pickup.notes && (
                    <div className="flex items-start space-x-1.5 mt-2 bg-emerald-50/30 px-3 py-1.5 rounded-xl border border-emerald-50 max-w-lg">
                      <MessageSquare className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                      <p className="text-xs text-emerald-800 italic truncate">"{pickup.notes}"</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Side: Trader info & Booking Details */}
              <div className="w-full md:w-auto border-t md:border-t-0 border-emerald-50 pt-4 md:pt-0 flex flex-col sm:flex-row md:flex-col gap-6 md:gap-2 justify-between">
                <div>
                  <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Recycling Trader</span>
                  <span className="font-bold text-emerald-950 text-sm">
                    {pickup.trader_business_name || 'Eco Partner'}
                  </span>
                  <span className="text-gray-400 text-xs block">Prop: {pickup.trader_name}</span>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Scheduled Date</span>
                  <span className="font-bold text-primary text-sm flex items-center space-x-1.5">
                    <Calendar className="w-4 h-4 text-primary-light" />
                    <span>{new Date(pickup.scheduled_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </span>
                </div>
                
                {pickup.status === 'completed' && (
                  <div className="flex items-center space-x-1 bg-emerald-50 px-2 py-1 rounded-lg text-primary text-xs font-semibold w-max border border-emerald-100">
                    <Award className="w-3.5 h-3.5" />
                    <span>+{Math.round(pickup.weight_kg * 10)} Eco-Points</span>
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

export default MyPickups;
