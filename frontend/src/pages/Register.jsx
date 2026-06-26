import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';
import { UserPlus, User, Mail, Lock, Phone, MapPin } from 'lucide-react';

const Register = () => {
  const { register } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setToast({ message: 'Name, email, and password are required.', type: 'error' });
      return;
    }

    setIsLoading(true);
    try {
      await register(name, email, password, phone, address);
      setToast({ message: 'Registered and logged in successfully! Welcome to Snap the Scrap.', type: 'success' });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (err) {
      setToast({ message: err.message || 'Registration failed. Try again.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-tr from-emerald-50/40 via-[#F9FBF9] to-emerald-50/20 px-4 py-8">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      
      <div className="max-w-md w-full bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-emerald-950 flex items-center justify-center space-x-2">
            <UserPlus className="w-8 h-8 text-primary" />
            <span>Join the Platform</span>
          </h2>
          <p className="text-gray-500 text-sm mt-2">Become an Eco-Citizen and start recycling today!</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name input */}
          <div className="relative">
            <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1.5">
              Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 w-5 h-5 text-emerald-700/60" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="pl-12 pr-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl w-full text-sm font-semibold transition-all duration-200 outline-none placeholder:text-emerald-900/35"
              />
            </div>
          </div>

          {/* Email input */}
          <div className="relative">
            <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1.5">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-emerald-700/60" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="pl-12 pr-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl w-full text-sm font-semibold transition-all duration-200 outline-none placeholder:text-emerald-900/35"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="relative">
            <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1.5">
              Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-5 h-5 text-emerald-700/60" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="pl-12 pr-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl w-full text-sm font-semibold transition-all duration-200 outline-none placeholder:text-emerald-900/35"
              />
            </div>
          </div>

          {/* Phone input */}
          <div className="relative">
            <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3.5 w-5 h-5 text-emerald-700/60" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="pl-12 pr-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl w-full text-sm font-semibold transition-all duration-200 outline-none placeholder:text-emerald-900/35"
              />
            </div>
          </div>

          {/* Address input */}
          <div className="relative">
            <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1.5">
              Pickup Address
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3.5 w-5 h-5 text-emerald-700/60" />
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Your primary collection address"
                rows="2"
                className="pl-12 pr-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl w-full text-sm font-semibold transition-all duration-200 outline-none placeholder:text-emerald-900/35 resize-none"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary hover:bg-primary-dark disabled:bg-emerald-800/60 text-white font-bold py-3.5 px-4 rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 flex justify-center items-center"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center border-t border-emerald-50 pt-5">
          <p className="text-sm text-gray-500 font-semibold">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline font-bold">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
