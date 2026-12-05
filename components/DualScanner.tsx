
import React, { useState, useRef } from 'react';
import { GeminiService } from '../services/geminiService';

const DualScanner: React.FC = () => {
  const [arImage, setArImage] = useState<string | null>(null);
  const [frImage, setFrImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState('');

  const arInputRef = useRef<HTMLInputElement>(null);
  const frInputRef = useRef<HTMLInputElement>(null);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>, type: 'AR' | 'FR') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'AR') setArImage(reader.result as string);
        else setFrImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startScan = async () => {
    if (!arImage || !frImage) return;
    setIsScanning(true);
    setResult(null);
    setVideoUrl(null);
    const res = await GeminiService.analyzeDualImages(arImage, frImage);
    setResult(res);
    setIsScanning(false);
  };

  const createVideoTutorial = async () => {
    if (!result) return;
    setIsGeneratingVideo(true);
    setVideoStatus('استخدم مشغل الدروس التفاعلي داخل قسم دروس المنهاج لعرض الدروس بأسلوب الفيديو.');
    try {
      const url = await GeminiService.generateVideo(result, (msg) => setVideoStatus(msg));
      if (url) setVideoUrl(url);
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  return (
    <div className="h-full p-8 overflow-y-auto bg-slate-950 text-right custom-scrollbar" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-10 pb-20">
        <header className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-right">
            <h2 className="text-4xl font-black text-white">السكار السينمائي المزدوج 📱🎬</h2>
            <p className="text-slate-500 mt-2 font-bold">صور الواجهات.. ودع الذكاء الاصطناعي يصنع لك الفيديو الترويجي.</p>
          </div>
          <div className="hidden md:flex gap-2">
            <span className="px-4 py-2 bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-black border border-indigo-500/20">VEO 3.1 ENGINE</span>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Arabic Slot */}
          <div 
            className="glass-panel p-6 rounded-[40px] border-slate-800 border-dashed border-2 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden group cursor-pointer"
            onClick={() => arInputRef.current?.click()}
          >
            <input type="file" ref={arInputRef} hidden onChange={(e) => handleImage(e, 'AR')} />
            {arImage ? (
              <div className="absolute inset-0 w-full h-full">
                <img src={arImage} className="w-full h-full object-cover" />
                {isScanning && <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,1)] animate-[scan_2s_infinite]"></div>}
              </div>
            ) : (
              <div className="text-center space-y-4">
                <i className="fa-solid fa-cloud-arrow-up text-4xl text-slate-600"></i>
                <p className="text-white font-black">ارفع الواجهة بالعربية</p>
              </div>
            )}
            <div className="absolute top-4 right-4 bg-slate-950/80 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 border border-slate-800">ARABIC UI</div>
          </div>

          {/* French Slot */}
          <div 
            className="glass-panel p-6 rounded-[40px] border-slate-800 border-dashed border-2 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden group cursor-pointer"
            onClick={() => frInputRef.current?.click()}
          >
            <input type="file" ref={frInputRef} hidden onChange={(e) => handleImage(e, 'FR')} />
            {frImage ? (
              <div className="absolute inset-0 w-full h-full">
                <img src={frImage} className="w-full h-full object-cover" />
                {isScanning && <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,1)] animate-[scan_2s_infinite]"></div>}
              </div>
            ) : (
              <div className="text-center space-y-4">
                <i className="fa-solid fa-cloud-arrow-up text-4xl text-slate-600"></i>
                <p className="text-white font-black">ارفع الواجهة بالفرنسية</p>
              </div>
            )}
            <div className="absolute top-4 right-4 bg-slate-950/80 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 border border-slate-800">FRENCH UI</div>
          </div>
        </div>

        <button 
          onClick={startScan} 
          disabled={!arImage || !frImage || isScanning || isGeneratingVideo} 
          className="w-full py-5 bg-indigo-600 text-white rounded-[30px] font-black text-lg shadow-2xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {isScanning ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-bolt"></i>}
          تحليل ومقارنة الواجهتين
        </button>

        {result && (
          <div className="space-y-8 animate-in slide-in-from-bottom-6">
            <div className="glass-panel p-10 rounded-[40px] border-indigo-500/30 bg-indigo-500/5">
              <h3 className="text-xl font-black text-white mb-6 border-b border-slate-800 pb-4 flex items-center gap-3">
                <i className="fa-solid fa-file-lines text-indigo-400"></i> تقرير التحليل المزدوج
              </h3>
              <div className="prose prose-invert max-w-none text-slate-300 leading-loose whitespace-pre-wrap font-bold italic mb-8">
                {result}
              </div>
              
              {!videoUrl && !isGeneratingVideo && (
                <button 
                  onClick={createVideoTutorial}
                  className="w-full py-5 bg-gradient-to-r from-amber-600 to-yellow-500 text-slate-950 rounded-[25px] font-black text-lg shadow-2xl hover:shadow-amber-500/20 transition-all flex items-center justify-center gap-3"
                >
                  <i className="fa-solid fa-clapperboard"></i> إنتاج فيديو ترويجي للأداة (Veo)
                </button>
              )}

              {isGeneratingVideo && (
                <div className="p-10 border-2 border-dashed border-amber-500/30 rounded-3xl text-center space-y-6">
                  <div className="w-16 h-16 relative mx-auto">
                    <div className="absolute inset-0 border-4 border-amber-500/20 rounded-full"></div>
                    <div className="absolute inset-0 border-t-4 border-amber-500 rounded-full animate-spin"></div>
                  </div>
                  <p className="text-amber-500 font-black animate-pulse">{videoStatus}</p>
                </div>
              )}

              {videoUrl && (
                <div className="space-y-6 animate-in zoom-in-95">
                  <div className="aspect-video bg-black rounded-[30px] overflow-hidden shadow-2xl border-4 border-indigo-500/20">
                    <video src={videoUrl} controls className="w-full h-full" autoPlay />
                  </div>
                  <div className="flex gap-4">
                    <a 
                      href={videoUrl} 
                      download="ProfMaroc_Promo.mp4" 
                      className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-center shadow-lg hover:bg-indigo-500 transition-all"
                    >
                      تحميل الفيديو 📥
                    </a>
                    <button 
                      onClick={() => setVideoUrl(null)}
                      className="px-8 py-4 bg-slate-800 text-slate-400 rounded-2xl font-black hover:bg-slate-700 transition-all"
                    >
                      إعادة المحاولة
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default DualScanner;
