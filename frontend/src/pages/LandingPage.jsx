import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Camera, MapPin, Calendar, Award, ArrowRight, ShieldCheck, Recycle } from 'lucide-react';

const LandingPage = () => {
  const { user } = useContext(AuthContext);

  const steps = [
    {
      icon: <Camera className="w-8 h-8 text-primary" />,
      title: "1. Snap your Scrap",
      description: "Take a clear picture of your plastic waste, estimate the weight, and select the plastic type (PET, HDPE, PP, etc.)."
    },
    {
      icon: <MapPin className="w-8 h-8 text-primary" />,
      title: "2. Connect with Traders",
      description: "Browse nearby recycling traders filterable by the specific types of plastic they accept for processing."
    },
    {
      icon: <Calendar className="w-8 h-8 text-primary" />,
      title: "3. Schedule Pickup",
      description: "Pick a date that works for you, submit the request, and wait for the trader to collect. Earn Eco-Points instantly!"
    }
  ];

  return (
    <div className="bg-[#F9FBF9] min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 sm:pt-24 sm:pb-36 bg-gradient-to-b from-emerald-50/50 via-white to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Tagline Badge */}
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-primary ring-1 ring-inset ring-emerald-600/10 mb-6 animate-pulse">
              🌱 Empowering Community Recycling
            </span>
            
            <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-gray-900 leading-none mb-6">
              <span className="bg-gradient-to-r from-primary to-emerald-800 bg-clip-text text-transparent block sm:inline">
                Snap the Scrap
              </span>
            </h1>
            
            <p className="text-2xl sm:text-3xl font-medium text-emerald-950 max-w-xl mx-auto mb-6">
              "Snap it. Send it. Save the Planet."
            </p>
            
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              We connect environment-conscious citizens with certified local plastic recycling traders.
              Upload photos of your plastic scrap, book pickups, and watch your impact grow.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="flex items-center space-x-2 bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link
                    to="/snap-it"
                    className="bg-white hover:bg-emerald-50 text-primary border border-emerald-200 px-8 py-4 rounded-2xl font-bold shadow-sm hover:shadow-md transition-all duration-200"
                  >
                    Snap New Scrap 📸
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="flex items-center space-x-2 bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link
                    to="/login"
                    className="bg-white hover:bg-emerald-50 text-primary border border-emerald-200 px-8 py-4 rounded-2xl font-bold shadow-sm hover:shadow-md transition-all duration-200"
                  >
                    Find Traders ♻️
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white border-y border-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              How It Works
            </h2>
            <div className="h-1 w-16 bg-primary mx-auto my-4 rounded-full"></div>
            <p className="text-lg text-gray-600">
              Recycling has never been this simple. Just follow three easy steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div 
                key={index} 
                className="flex flex-col items-center text-center p-6 bg-brandbg/40 rounded-3xl border border-emerald-100 hover:shadow-md transition-all duration-300"
              >
                <div className="p-4 bg-emerald-50 rounded-2xl mb-5 ring-4 ring-emerald-50/50">
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold text-emerald-950 mb-3">{step.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us / Features */}
      <section className="py-20 bg-[#F9FBF9]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl mb-6">
                Why use "Snap the Scrap"?
              </h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="p-2 bg-emerald-100 rounded-xl text-primary mt-1">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">Certified Recycling Partners</h4>
                    <p className="text-gray-600 text-sm mt-1">We work only with licensed, local traders who adhere to environmental safety regulations for processing plastics.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="p-2 bg-emerald-100 rounded-xl text-primary mt-1">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">Earn Rewards / Eco-Points</h4>
                    <p className="text-gray-600 text-sm mt-1">Receive 10 Eco-Points for every 1 kg of plastic collected. Level up your profile and showcase your green achievements.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="p-2 bg-emerald-100 rounded-xl text-primary mt-1">
                    <Recycle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">Traceable Waste Lifecycle</h4>
                    <p className="text-gray-600 text-sm mt-1">Know exactly where your plastic goes. Follow status updates from pending to scheduled and collected.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Callout */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary-light/20 to-primary/10 rounded-3xl transform rotate-3 scale-95 -z-10"></div>
              <div className="bg-white p-8 rounded-3xl border border-emerald-100 shadow-xl">
                <h3 className="text-2xl font-bold text-emerald-950 mb-4 flex items-center space-x-2">
                  <span>Green Stats Tracker</span>
                </h3>
                <p className="text-gray-600 mb-6 text-sm">
                  Join our community of eco-warriors. Check our collective progress in reducing ocean-bound plastic.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-emerald-50/50 p-4 rounded-2xl text-center border border-emerald-50">
                    <span className="block text-3xl font-extrabold text-primary">12,450+</span>
                    <span className="text-xs text-gray-500 font-medium">Kg Plastic Recycled</span>
                  </div>
                  <div className="bg-emerald-50/50 p-4 rounded-2xl text-center border border-emerald-50">
                    <span className="block text-3xl font-extrabold text-primary">850+</span>
                    <span className="text-xs text-gray-500 font-medium">Completed Pickups</span>
                  </div>
                  <div className="bg-emerald-50/50 p-4 rounded-2xl text-center border border-emerald-50">
                    <span className="block text-3xl font-extrabold text-primary">125+</span>
                    <span className="text-xs text-gray-500 font-medium">Registered Traders</span>
                  </div>
                  <div className="bg-emerald-50/50 p-4 rounded-2xl text-center border border-emerald-50">
                    <span className="block text-3xl font-extrabold text-primary">45,000+</span>
                    <span className="text-xs text-gray-500 font-medium">Eco-Points Issued</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-emerald-950 text-emerald-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center items-center space-x-2 mb-4">
            <Camera className="w-6 h-6 text-primary-light" />
            <span className="text-lg font-bold text-[#F9FBF9]">Snap the Scrap</span>
          </div>
          <p className="text-sm text-emerald-200/60">&copy; {new Date().getFullYear()} Snap the Scrap. All rights reserved. Save our planet, one snap at a time.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
