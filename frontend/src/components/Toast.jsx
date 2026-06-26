import React, { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgClass = type === 'success' 
    ? 'bg-emerald-800 text-[#F9FBF9] border border-emerald-600' 
    : 'bg-rose-900 text-[#F9FBF9] border border-rose-600';

  return (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center p-4 rounded-xl shadow-2xl max-w-md ${bgClass} transition-all duration-300 transform translate-y-0 scale-100`}>
      <div className="flex items-center space-x-2">
        {type === 'success' ? (
          <span className="text-lg">✅</span>
        ) : (
          <span className="text-lg">❌</span>
        )}
        <span className="text-sm font-semibold">{message}</span>
      </div>
      <button 
        onClick={onClose} 
        className="ml-6 text-gray-300 hover:text-white text-lg font-bold focus:outline-none"
      >
        &times;
      </button>
    </div>
  );
};

export default Toast;
