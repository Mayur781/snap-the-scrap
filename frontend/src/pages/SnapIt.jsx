import React, { useState, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import Toast from '../components/Toast';
import { Camera, Upload, Trash2, ArrowLeft, CheckCircle2 } from 'lucide-react';

const PLASTIC_TYPES = ['PET', 'HDPE', 'PVC', 'LDPE', 'PP', 'PS', 'Other'];

const SnapIt = () => {
  const { user } = useContext(AuthContext);
  const [plasticType, setPlasticType] = useState('PET');
  const [weight, setWeight] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedItem, setSubmittedItem] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setToast({ message: 'Only image files are allowed!', type: 'error' });
        return;
      }
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setToast({ message: 'Only image files are allowed!', type: 'error' });
        return;
      }
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setPreviewUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      setToast({ message: 'Please snap or upload a picture of the scrap.', type: 'error' });
      return;
    }
    if (!weight || parseFloat(weight) <= 0) {
      setToast({ message: 'Please specify a valid weight greater than 0 kg.', type: 'error' });
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append('plastic_type', plasticType);
    formData.append('weight_kg', weight);
    formData.append('description', description);
    formData.append('image', image);

    try {
      // Attempt backend API post
      const response = await api.post('/plastic-items', formData, true);
      setSubmittedItem(response.item);
      
      // Update local copy of items for dashboard integrity
      const currentLocal = JSON.parse(localStorage.getItem('snapped_items') || '[]');
      currentLocal.unshift(response.item);
      localStorage.setItem('snapped_items', JSON.stringify(currentLocal));

      setIsSuccess(true);
      setToast({ message: 'Scrap Snapped! 📸 Item submitted successfully.', type: 'success' });
    } catch (err) {
      console.warn('API submission failed. Falling back to Local Storage Demo Mode.', err);
      
      // Fallback: Store locally
      const mockItem = {
        id: Math.floor(Math.random() * 10000) + 1,
        user_id: user ? user.id : 1,
        image_url: previewUrl, // Use blob URL for preview
        plastic_type: plasticType,
        weight_kg: parseFloat(weight),
        description: description,
        status: 'pending',
        created_at: new Date().toISOString()
      };

      const currentLocal = JSON.parse(localStorage.getItem('snapped_items') || '[]');
      currentLocal.unshift(mockItem);
      localStorage.setItem('snapped_items', JSON.stringify(currentLocal));
      
      setSubmittedItem(mockItem);
      setDemoMode(true);
      setIsSuccess(true);
      setToast({ message: 'Saved Locally (Demo Mode: Backend unavailable).', type: 'success' });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setPlasticType('PET');
    setWeight('');
    setDescription('');
    setImage(null);
    setPreviewUrl('');
    setIsSuccess(false);
    setSubmittedItem(null);
    setDemoMode(false);
  };

  if (isSuccess && submittedItem) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        
        <div className="bg-white border border-emerald-100 rounded-3xl shadow-xl p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-emerald-50 text-primary rounded-full ring-8 ring-emerald-50/50">
              <CheckCircle2 className="w-16 h-16" />
            </div>
          </div>

          <h2 className="text-3xl font-extrabold text-emerald-950 mb-2">
            Scrap Snapped! 📸
          </h2>
          <p className="text-gray-500 mb-8">
            Your item has been successfully submitted and is ready to be recycled.
          </p>

          {demoMode && (
            <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs font-semibold">
              ⚠️ Running in Local Demo Mode: Saved directly to browser memory.
            </div>
          )}

          {/* Item details card */}
          <div className="bg-emerald-50/30 border border-emerald-100 rounded-3xl p-6 text-left mb-8 flex flex-col md:flex-row gap-6 items-center">
            {submittedItem.image_url && (
              <img
                src={submittedItem.image_url.startsWith('http') || submittedItem.image_url.startsWith('blob')
                  ? submittedItem.image_url 
                  : `http://localhost:5000${submittedItem.image_url}`}
                alt="Snapped Scrap"
                className="w-32 h-32 object-cover rounded-2xl border border-emerald-100 shadow-sm"
              />
            )}
            <div className="flex-1 w-full space-y-2">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-gray-500 font-medium">Plastic Type:</span>
                <span className="font-bold text-emerald-950 bg-emerald-100/60 px-2 py-0.5 rounded-lg w-max text-xs">{submittedItem.plastic_type}</span>
                
                <span className="text-gray-500 font-medium">Estimated Weight:</span>
                <span className="font-bold text-emerald-950">{submittedItem.weight_kg} kg</span>
                
                <span className="text-gray-500 font-medium">Status:</span>
                <span className="font-bold text-amber-700 capitalize">{submittedItem.status}</span>
                
                <span className="text-gray-500 font-medium">Submitted on:</span>
                <span className="font-bold text-emerald-950">{new Date(submittedItem.created_at).toLocaleDateString()}</span>
              </div>
              {submittedItem.description && (
                <p className="text-gray-600 text-xs mt-2 border-t border-emerald-50 pt-2 italic">
                  "{submittedItem.description}"
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-primary hover:bg-primary-dark text-white font-bold py-3.5 px-6 rounded-2xl shadow-md transition-all duration-200"
            >
              Go to Dashboard
            </button>
            <button
              onClick={resetForm}
              className="bg-white hover:bg-emerald-50 text-primary border border-emerald-200 font-bold py-3.5 px-6 rounded-2xl shadow-sm transition-all duration-200"
            >
              Snap Another Item
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <div className="mb-6 flex items-center">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center space-x-1 text-gray-500 hover:text-emerald-950 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      <div className="bg-white border border-emerald-100 rounded-3xl shadow-xl p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-emerald-950 flex items-center space-x-2">
            <Camera className="w-8 h-8 text-primary" />
            <span>Snap & Submit Scrap</span>
          </h2>
          <p className="text-gray-500 text-sm mt-1">Upload a photo of your plastic scrap to find a trader for pickup</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Uploader */}
          <div>
            <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
              Snap Photo *
            </label>
            
            {previewUrl ? (
              <div className="relative group border border-emerald-100 rounded-2xl overflow-hidden shadow-md">
                <img
                  src={previewUrl}
                  alt="Scrap Preview"
                  className="w-full h-64 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current.click()}
                    className="p-3 bg-white text-emerald-950 hover:bg-emerald-50 rounded-2xl font-bold transition-transform transform scale-90 group-hover:scale-100 duration-200"
                  >
                    Change Image
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="p-3 bg-rose-600 text-white hover:bg-rose-700 rounded-2xl transition-transform transform scale-90 group-hover:scale-100 duration-200"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
                className="border-2 border-dashed border-emerald-200 hover:border-primary hover:bg-emerald-50/20 rounded-2xl p-12 text-center cursor-pointer transition-all duration-200"
              >
                <div className="flex flex-col items-center space-y-3">
                  <div className="p-4 bg-emerald-50 text-primary rounded-full">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div className="text-sm font-semibold text-emerald-950">
                    Drag and drop your scrap photo here
                  </div>
                  <div className="text-xs text-gray-500">
                    Supports JPEG, PNG, WEBP (Max 5MB)
                  </div>
                  <button
                    type="button"
                    className="bg-emerald-100/60 hover:bg-emerald-100 text-primary font-bold py-2.5 px-5 rounded-xl text-xs transition-colors"
                  >
                    Choose File / Open Camera
                  </button>
                </div>
              </div>
            )}
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Plastic Type */}
            <div>
              <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
                Plastic Category *
              </label>
              <select
                value={plasticType}
                onChange={(e) => setPlasticType(e.target.value)}
                className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl text-sm font-semibold transition-all duration-200 outline-none"
              >
                {PLASTIC_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Estimated Weight */}
            <div>
              <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
                Weight Estimate (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 2.5"
                className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl text-sm font-semibold transition-all duration-200 outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
              Description / Notes
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Standard soda bottles, washed and squashed..."
              rows="3"
              className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-100 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl text-sm font-semibold transition-all duration-200 outline-none resize-none"
            />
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
              <span>Submit Snap</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SnapIt;
