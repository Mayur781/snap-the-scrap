import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Camera, Menu, X, Award, LogOut, User, MapPin, Calendar, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  // Let's retrieve plastic items from localStorage to estimate points dynamically
  // or we can calculate eco-points as 10 points per kg of collected plastic.
  // We will display a nice static or computed eco-points badge on navbar.
  // In user profile we will compute it dynamically based on collected snaps!
  const getEcoPoints = () => {
    try {
      const items = JSON.parse(localStorage.getItem('snapped_items') || '[]');
      const collectedWeight = items
        .filter(item => item.status === 'collected')
        .reduce((sum, item) => sum + parseFloat(item.weight_kg || 0), 0);
      return Math.round(collectedWeight * 10);
    } catch (e) {
      return 0;
    }
  };

  const linkClass = (path) => 
    `flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
      isActive(path) 
        ? 'bg-primary-dark text-white shadow-md' 
        : 'text-emerald-950 hover:bg-emerald-50 hover:text-primary-dark'
    }`;

  const mobileLinkClass = (path) =>
    `flex items-center space-x-2 px-4 py-3 rounded-xl text-base font-semibold transition-all duration-200 ${
      isActive(path)
        ? 'bg-primary-dark text-white'
        : 'text-emerald-950 hover:bg-emerald-50 hover:text-primary-dark'
    }`;

  return (
    <nav className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-emerald-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Brand */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="relative p-2 bg-gradient-to-br from-primary-light to-primary rounded-xl text-[#F9FBF9] shadow-md group-hover:scale-105 transition-transform duration-200">
              <Camera className="w-6 h-6" />
              <div className="absolute -bottom-1 -right-1 bg-emerald-800 text-white rounded-full p-0.5 border border-white">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                </svg>
              </div>
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-emerald-800 bg-clip-text text-transparent">
              Snap the Scrap
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-2">
            <Link to="/" className={linkClass('/')}>
              <span>Home</span>
            </Link>
            {user && (
              <>
                <Link to="/dashboard" className={linkClass('/dashboard')}>
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <Link to="/snap-it" className={linkClass('/snap-it')}>
                  <Camera className="w-4 h-4" />
                  <span>Snap It</span>
                </Link>
                <Link to="/find-traders" className={linkClass('/find-traders')}>
                  <MapPin className="w-4 h-4" />
                  <span>Find Traders</span>
                </Link>
                <Link to="/my-pickups" className={linkClass('/my-pickups')}>
                  <Calendar className="w-4 h-4" />
                  <span>My Pickups</span>
                </Link>
                <Link to="/trader-admin" className={linkClass('/trader-admin')}>
                  <span>Trader Portal</span>
                </Link>
                <Link to="/profile" className={linkClass('/profile')}>
                  <User className="w-4 h-4" />
                  <span>Profile</span>
                </Link>
              </>
            )}
          </div>

          {/* User Section / Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-4">
                {/* Eco Points Badge */}
                <div className="flex items-center bg-emerald-50 text-primary-dark px-3 py-1.5 rounded-full border border-emerald-100 shadow-sm text-sm font-semibold">
                  <Award className="w-4 h-4 text-primary mr-1 animate-pulse" />
                  <span>{getEcoPoints()} Eco-Points</span>
                </div>
                
                {/* Profile Link */}
                <span className="text-sm font-medium text-gray-700">
                  Hi, <span className="font-semibold text-emerald-950">{user.name}</span>
                </span>
                
                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 focus:outline-none"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-primary hover:text-primary-dark px-4 py-2 text-sm font-bold transition-all"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            {user && (
              <div className="flex items-center bg-emerald-50 text-primary px-2.5 py-1 rounded-full text-xs font-bold mr-2 border border-emerald-100">
                <Award className="w-3.5 h-3.5 mr-1" />
                <span>{getEcoPoints()} pts</span>
              </div>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl text-emerald-950 hover:bg-emerald-50 hover:text-primary-dark focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white/95 border-b border-emerald-100 py-3 px-4 space-y-1 shadow-lg animate-fade-in">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className={mobileLinkClass('/')}
          >
            <span>Home</span>
          </Link>
          {user ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass('/dashboard')}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Dashboard</span>
              </Link>
              <Link
                to="/snap-it"
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass('/snap-it')}
              >
                <Camera className="w-5 h-5" />
                <span>Snap It</span>
              </Link>
              <Link
                to="/find-traders"
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass('/find-traders')}
              >
                <MapPin className="w-5 h-5" />
                <span>Find Traders</span>
              </Link>
              <Link
                to="/my-pickups"
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass('/my-pickups')}
              >
                <Calendar className="w-5 h-5" />
                <span>My Pickups</span>
              </Link>
              <Link
                to="/trader-admin"
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass('/trader-admin')}
              >
                <span>Trader Portal</span>
              </Link>
              <Link
                to="/profile"
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass('/profile')}
              >
                <User className="w-5 h-5" />
                <span>Profile</span>
              </Link>
              
              <div className="pt-4 pb-2 border-t border-emerald-50 mt-4 flex flex-col space-y-2">
                <div className="px-4 text-sm text-gray-500">
                  Logged in as <span className="font-semibold text-emerald-950">{user.name}</span>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center justify-center space-x-2 bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800 w-full py-3 rounded-xl text-base font-bold transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="pt-4 border-t border-emerald-50 flex flex-col space-y-2">
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="flex justify-center text-primary border border-primary hover:bg-emerald-50 py-3 rounded-xl font-bold transition-all text-base"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="flex justify-center bg-primary hover:bg-primary-dark text-white py-3 rounded-xl font-bold shadow-md transition-all text-base"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
