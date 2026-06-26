import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SnapIt from './pages/SnapIt';
import FindTraders from './pages/FindTraders';
import MyPickups from './pages/MyPickups';
import Profile from './pages/Profile';
import TraderAdmin from './pages/TraderAdmin';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-[#F9FBF9] flex flex-col justify-between">
          <div>
            <Navbar />
            <main className="pb-16">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Protected User Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/snap-it"
                  element={
                    <ProtectedRoute>
                      <SnapIt />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/find-traders"
                  element={
                    <ProtectedRoute>
                      <FindTraders />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-pickups"
                  element={
                    <ProtectedRoute>
                      <MyPickups />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                {/* Simulated Trader Portal - Accessible for easy testing/review */}
                <Route path="/trader-admin" element={<TraderAdmin />} />
              </Routes>
            </main>
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
