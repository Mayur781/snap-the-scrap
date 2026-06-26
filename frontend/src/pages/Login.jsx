import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';
import { LogIn, Mail, Lock } from 'lucide-react';

const Login = () => {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setToast({ message: 'Please enter all fields', type: 'error' });
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      setToast({ message: 'Logged in successfully! Welcome back.', type: 'success' });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (err) {
      setToast({ message: err.message || 'Login failed. Invalid credentials.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-tr from-emerald-50/40 via-[#F9FBF9] to-emerald-50/20 px-4">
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
            <LogIn className="w-8 h-8 text-primary" />
            <span>Welcome Back</span>
          </h2>
          <p className="text-gray-500 text-sm mt-2">Log in to snap scraps and connect with traders</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email input */}
          <div className="relative">
            <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-emerald-700/60" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="pl-12 pr-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl w-full text-sm font-semibold transition-all duration-200 outline-none placeholder:text-emerald-900/35"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="relative">
            <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-5 h-5 text-emerald-700/60" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-12 pr-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl w-full text-sm font-semibold transition-all duration-200 outline-none placeholder:text-emerald-900/35"
              />
            </div>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary hover:bg-primary-dark disabled:bg-emerald-800/60 text-white font-bold py-3.5 px-4 rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 flex justify-center items-center space-x-2"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-emerald-50 pt-6">
          <p className="text-sm text-gray-500 font-semibold">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary hover:underline font-bold">
              Sign Up Free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
