import React, { useState, useEffect, useRef } from 'react';
import { translations, Language } from '../utils/translations';
import { addDays, addMonths, addYears, getDaysRemaining, getStatusColor } from '../utils/date';
import { Camera, Image, Check, X, Sparkles, RefreshCw, Layers, MapPin, Hash, FileText, ShieldCheck, AlertTriangle, XCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface QuickAddViewProps {
  currentLang: Language;
  categories: string[];
  locations: string[];
  onSave: (item: {
    name: string;
    photo: string;
    expiryDate: string;
    quantity: number;
    category: string;
    location: string;
    notes: string;
  }) => void;
  onClose: () => void;
}

export default function QuickAddView({
  currentLang,
  categories,
  locations,
  onSave,
  onClose
}: QuickAddViewProps) {
  const t = translations[currentLang];
  const isRtl = currentLang === 'fa' || currentLang === 'ar';

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<boolean>(false);

  // Form Fields
  const [productName, setProductName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [category, setCategory] = useState(categories[0] || 'Food');
  const [location, setLocation] = useState(locations[0] || 'Shelf');
  const [notes, setNotes] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Auto-start camera
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(false);
    stopCamera();
    try {
      const constraints = {
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      };
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access failed, falling back to manual upload:", err);
      setCameraError(true);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        setCapturedPhoto(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedPhoto(reader.result as string);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
  };

  const resetCapture = () => {
    setCapturedPhoto(null);
    startCamera();
  };

  // Quick Date presets
  const applyDatePreset = (preset: 'today' | '7d' | '10d' | '15d' | '1m' | '3m' | '6m' | '1y') => {
    let finalDate = '';
    if (preset === 'today') finalDate = addDays(0);
    else if (preset === '7d') finalDate = addDays(7);
    else if (preset === '10d') finalDate = addDays(10);
    else if (preset === '15d') finalDate = addDays(15);
    else if (preset === '1m') finalDate = addMonths(1);
    else if (preset === '3m') finalDate = addMonths(3);
    else if (preset === '6m') finalDate = addMonths(6);
    else if (preset === '1y') finalDate = addYears(1);

    setExpiryDate(finalDate);
  };

  const handleSave = (isNext: boolean) => {
    if (!productName.trim()) {
      alert(t.fillAllFieldsError);
      return;
    }
    if (!expiryDate) {
      alert(t.fillAllFieldsError);
      return;
    }

    onSave({
      name: productName.trim(),
      photo: capturedPhoto || '',
      expiryDate,
      quantity,
      category,
      location,
      notes: notes.trim()
    });

    if (isNext) {
      // Clear fields for the next product and trigger camera again
      setProductName('');
      setExpiryDate('');
      setQuantity(1);
      setNotes('');
      setCapturedPhoto(null);
      startCamera();
    } else {
      stopCamera();
      onClose();
    }
  };

  return (
    <div className={`fixed inset-0 z-50 bg-slate-900/95 flex flex-col ${isRtl ? 'rtl' : 'ltr'} text-white`}>
      
      {/* Header Bar */}
      <div className="flex items-center justify-between p-4 bg-slate-950 border-b border-slate-800">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <span>{t.quickAdd}</span>
        </h2>
        <button 
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="p-1.5 hover:bg-slate-800 rounded-full transition"
        >
          <X className="w-5 h-5 text-slate-400 hover:text-white" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col md:flex-row gap-6 max-w-6xl mx-auto w-full">
        
        {/* Left Side: Camera or Captured Photo */}
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-950 rounded-2xl p-4 border border-slate-800 relative min-h-[300px] md:min-h-[450px]">
          
          <canvas ref={canvasRef} className="hidden" />

          {!capturedPhoto ? (
            <div className="w-full h-full flex flex-col items-center justify-center relative">
              {(() => {
                const daysRemaining = expiryDate ? getDaysRemaining(expiryDate) : null;
                const colorStatus = daysRemaining !== null ? getStatusColor(daysRemaining, 'active') : null;

                let liveBorderClass = 'border-slate-800';
                let liveStatusBadge = null;

                if (colorStatus === 'green') {
                  liveBorderClass = 'border-emerald-500 ring-4 ring-emerald-500/15 shadow-emerald-500/10';
                  liveStatusBadge = (
                    <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-emerald-500 border border-emerald-400/30 text-white rounded-xl flex items-center gap-1 shadow-md z-10">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{t.statusGreen}</span>
                    </span>
                  );
                } else if (colorStatus === 'orange') {
                  liveBorderClass = 'border-amber-500 ring-4 ring-amber-500/15 shadow-amber-500/10';
                  liveStatusBadge = (
                    <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-amber-500 border border-amber-400/30 text-white rounded-xl flex items-center gap-1 shadow-md z-10">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{t.statusOrange}</span>
                    </span>
                  );
                } else if (colorStatus === 'red') {
                  liveBorderClass = 'border-rose-500 ring-4 ring-rose-500/15 shadow-rose-500/10';
                  liveStatusBadge = (
                    <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-rose-500 border border-rose-400/30 text-white rounded-xl flex items-center gap-1 shadow-md z-10">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{daysRemaining === 0 ? 'Today' : t.expiredLabel}</span>
                    </span>
                  );
                }

                return (
                  <>
                    {!cameraError ? (
                      <div className={`w-full max-w-sm aspect-video sm:aspect-square bg-black rounded-xl overflow-hidden relative border-2 transition-all duration-300 ${liveBorderClass}`}>
                        <video 
                          ref={videoRef} 
                          autoPlay 
                          playsInline 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 border-2 border-dashed border-emerald-500/40 pointer-events-none rounded-xl m-4" />
                        {liveStatusBadge}
                      </div>
                    ) : (
                      <div className="text-center p-6 bg-slate-900 border border-slate-800 rounded-2xl max-w-sm">
                        <Image className="w-12 h-12 mx-auto text-slate-600 mb-2" />
                        <p className="text-xs text-slate-400 mb-4">Camera not accessible. Upload file instead.</p>
                        <label className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition">
                          Choose Image
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileUpload} 
                            className="hidden" 
                          />
                        </label>
                      </div>
                    )}
                  </>
                );
              })()}

              {/* Huge camera trigger button */}
              {!cameraError && stream && (
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="mt-6 w-16 h-16 bg-rose-600 hover:bg-rose-500 rounded-full flex items-center justify-center border-4 border-slate-950 shadow-lg cursor-pointer transform hover:scale-105 active:scale-95 transition"
                >
                  <Camera className="w-7 h-7 text-white animate-pulse" />
                </button>
              )}

              {!cameraError && (
                <label className="mt-4 text-xs text-slate-400 hover:text-white cursor-pointer underline">
                  Or upload file
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileUpload} 
                    className="hidden" 
                  />
                </label>
              )}
            </div>
          ) : (
            // Photo is captured
            <div className="w-full flex flex-col items-center justify-center">
              {(() => {
                const daysRemaining = expiryDate ? getDaysRemaining(expiryDate) : null;
                const colorStatus = daysRemaining !== null ? getStatusColor(daysRemaining, 'active') : null;

                let photoBorderClass = 'border-slate-800';
                let photoStatusBadge = null;

                if (colorStatus === 'green') {
                  photoBorderClass = 'border-emerald-500 ring-4 ring-emerald-500/15 shadow-emerald-500/10';
                  photoStatusBadge = (
                    <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-emerald-500 border border-emerald-400/30 text-white rounded-xl flex items-center gap-1 shadow-md z-10">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{t.statusGreen}</span>
                    </span>
                  );
                } else if (colorStatus === 'orange') {
                  photoBorderClass = 'border-amber-500 ring-4 ring-amber-500/15 shadow-amber-500/10';
                  photoStatusBadge = (
                    <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-amber-500 border border-amber-400/30 text-white rounded-xl flex items-center gap-1 shadow-md z-10">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{t.statusOrange}</span>
                    </span>
                  );
                } else if (colorStatus === 'red') {
                  photoBorderClass = 'border-rose-500 ring-4 ring-rose-500/15 shadow-rose-500/10 animate-pulse';
                  photoStatusBadge = (
                    <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-rose-500 border border-rose-400/30 text-white rounded-xl flex items-center gap-1 shadow-md z-10">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{daysRemaining === 0 ? 'Today' : t.expiredLabel}</span>
                    </span>
                  );
                }

                return (
                  <div className={`max-w-xs w-full aspect-square rounded-xl overflow-hidden border-2 bg-black shadow-inner relative transition-all duration-300 ${photoBorderClass}`}>
                    <img 
                      src={capturedPhoto} 
                      alt="Captured snapshot" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    {photoStatusBadge}
                    <button
                      onClick={resetCapture}
                      className="absolute bottom-3 right-3 p-2 bg-slate-950/80 hover:bg-slate-950 text-white rounded-xl text-xs flex items-center gap-1 border border-slate-800 transition z-10"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{t.retakePhoto}</span>
                    </button>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Right Side: Fast-Input Form */}
        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          
          <div className="space-y-4">
            
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">{t.productName} *</label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Milk 1L"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            {/* Expiry Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">{t.expiryDate} *</label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
              
              {/* Expiry Fast Presets Buttons Grid */}
              <div className="grid grid-cols-4 gap-1.5 mt-2.5">
                <button
                  type="button"
                  onClick={() => applyDatePreset('today')}
                  className="py-1 px-1 text-[11px] font-semibold bg-rose-950/50 hover:bg-rose-950 border border-rose-900/30 text-rose-300 rounded-lg transition"
                >
                  {t.todayBtn}
                </button>
                <button
                  type="button"
                  onClick={() => applyDatePreset('7d')}
                  className="py-1 px-1 text-[11px] font-semibold bg-amber-950/40 hover:bg-amber-950/70 border border-amber-900/20 text-amber-300 rounded-lg transition"
                >
                  {t.plus7Days}
                </button>
                <button
                  type="button"
                  onClick={() => applyDatePreset('10d')}
                  className="py-1 px-1 text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                >
                  {t.plus10Days}
                </button>
                <button
                  type="button"
                  onClick={() => applyDatePreset('15d')}
                  className="py-1 px-1 text-[11px] font-semibold bg-emerald-950/40 hover:bg-emerald-950 border border-emerald-900/30 text-emerald-300 rounded-lg transition"
                >
                  {t.plus15Days}
                </button>
                <button
                  type="button"
                  onClick={() => applyDatePreset('1m')}
                  className="py-1 px-1 text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                >
                  {t.plus1Month}
                </button>
                <button
                  type="button"
                  onClick={() => applyDatePreset('3m')}
                  className="py-1 px-1 text-[11px] font-semibold bg-indigo-950/40 hover:bg-indigo-950 border border-indigo-900/30 text-indigo-300 rounded-lg transition"
                >
                  {t.plus3Months}
                </button>
                <button
                  type="button"
                  onClick={() => applyDatePreset('6m')}
                  className="py-1 px-1 text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                >
                  {t.plus6Months}
                </button>
                <button
                  type="button"
                  onClick={() => applyDatePreset('1y')}
                  className="py-1 px-1 text-[11px] font-semibold bg-violet-950/40 hover:bg-violet-950 border border-violet-900/30 text-violet-300 rounded-lg transition"
                >
                  {t.plus1Year}
                </button>
              </div>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-slate-500" />
                <span>{t.quantity}</span>
              </label>
              <div className="flex items-center gap-2">
                <button 
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center font-bold text-lg text-slate-300 hover:text-white transition"
                >
                  -
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="flex-1 px-3 py-2 text-center rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  min="1"
                />
                <button 
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center font-bold text-lg text-slate-300 hover:text-white transition"
                >
                  +
                </button>
              </div>
            </div>

            {/* Category and Location */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-slate-500" />
                  <span>{t.category}</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>{t.location}</span>
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {locations.map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>{t.notes}</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any comments, batch code, brand details..."
                className="w-full px-3.5 py-2 h-16 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>

          </div>

          {/* Bottom Actions Row */}
          <div className="grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-slate-800/60">
            <button
              onClick={() => handleSave(true)}
              className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 border border-slate-700 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-emerald-400" />
              <span>{t.saveNext}</span>
            </button>
            <button
              onClick={() => handleSave(false)}
              className="py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{t.saveClose}</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
