
import React, { useState, useRef } from 'react';
import { GeminiService } from '../services/geminiService';
import { Language } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Upload, 
  Brain, 
  Sparkles, 
  FileCheck, 
  Download, 
  Share2, 
  GraduationCap, 
  Loader2, 
  RefreshCw,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface CorrectionModuleProps {
  lang: Language;
}

const CorrectionModule: React.FC<CorrectionModuleProps> = ({ lang }) => {
  const isRTL = lang === 'ar';
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    try {
      const response = await GeminiService.analyzeAnswerSheet(image, "فرض محروس في مادة الرياضيات، المستوى الثالثة إعدادي، الدورة الأولى.");
      setResult(response);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className={`h-full flex flex-col p-6 md:p-10 overflow-y-auto custom-scrollbar bg-slate-950 pb-32 ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto w-full space-y-12">
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 border-b border-white/5 pb-10"
        >
          <div className="space-y-4">
             <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-600/40 rotate-3 group hover:rotate-0 transition-transform">
                   <FileCheck size={32} className="text-white" />
                </div>
                <div>
                   <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-tight">المصحح البيداغوجي الفائق <span className="text-indigo-500">✨</span></h2>
                   <p className="text-slate-500 font-bold text-lg">تصحيح ذكي، تنقيط دقيق، وملاحظات تشجع التلاميذ على التميز والنمو.</p>
                </div>
             </div>
          </div>
          <div className="flex gap-4">
             <div className="px-6 py-4 bg-emerald-500/10 rounded-[24px] border border-emerald-500/20 text-emerald-500 font-black text-sm flex items-center gap-3 shadow-xl">
                <Sparkles size={18} /> مدعوم بـ Gemini 3 Pro
             </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Upload Section */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div 
              className="glass-panel p-8 rounded-[60px] border-white/5 flex flex-col items-center justify-center min-h-[550px] border-dashed border-4 hover:border-indigo-500/50 transition-all cursor-pointer group relative overflow-hidden shadow-2xl backdrop-blur-xl" 
              onClick={() => fileInputRef.current?.click()}
            >
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
              
              <AnimatePresence mode="wait">
                {image ? (
                  <motion.div 
                    key="preview"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute inset-0 w-full h-full rounded-[56px] overflow-hidden shadow-2xl"
                  >
                    <img src={image} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-indigo-950/60 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-white text-indigo-950 px-8 py-4 rounded-2xl font-black shadow-2xl flex items-center gap-3">
                        <ImageIcon size={20} />
                        تغيير الصورة
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center space-y-8"
                  >
                    <div className="w-32 h-32 bg-slate-900 rounded-[40px] flex items-center justify-center mx-auto ring-[12px] ring-slate-900/50 group-hover:scale-110 transition-transform shadow-2xl">
                        <Camera size={48} className="text-slate-500" />
                    </div>
                    <div className="space-y-3">
                      <p className="text-white text-3xl font-black">اضغط للتصوير أو الرفع</p>
                      <p className="text-slate-500 font-bold text-lg">صور ورقة الإجابة بوضوح لنتائج دقيقة واحترافية</p>
                    </div>
                    <div className="flex gap-3 justify-center">
                       <span className="px-5 py-2 bg-slate-800 rounded-full text-[11px] text-slate-500 font-black uppercase tracking-widest">PNG</span>
                       <span className="px-5 py-2 bg-slate-800 rounded-full text-[11px] text-slate-500 font-black uppercase tracking-widest">JPG</span>
                       <span className="px-5 py-2 bg-slate-800 rounded-full text-[11px] text-slate-500 font-black uppercase tracking-widest">PDF</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <AnimatePresence>
              {image && !isAnalyzing && !result && (
                <motion.button 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startAnalysis}
                  className="w-full py-7 bg-indigo-600 text-white rounded-[32px] font-black text-2xl shadow-2xl shadow-indigo-600/40 hover:bg-indigo-500 transition-all flex items-center justify-center gap-4"
                >
                  بدء التصحيح البيداغوجي <Brain size={32} />
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Result Section */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel p-12 rounded-[60px] border-white/5 flex flex-col relative overflow-hidden bg-slate-900/20 shadow-2xl backdrop-blur-3xl"
          >
            <div className="absolute top-0 right-0 p-8">
               <span className={`text-[11px] font-black px-6 py-2.5 rounded-2xl border uppercase tracking-[0.2em] flex items-center gap-3 ${isAnalyzing ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse' : result ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-slate-800 text-slate-500 border-white/5'}`}>
                 {isAnalyzing ? <Loader2 className="animate-spin" size={16} /> : result ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                 {isAnalyzing ? 'جاري قراءة خط اليد...' : result ? 'تقرير التصحيح النهائي' : 'بانتظار ورقة الإجابة'}
               </span>
            </div>

            <div className="mt-16 flex-1">
              <AnimatePresence mode="wait">
                {isAnalyzing ? (
                  <motion.div 
                    key="analyzing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col items-center justify-center space-y-10"
                  >
                     <div className="w-32 h-32 relative">
                       <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                       <div className="absolute inset-0 border-t-4 border-indigo-500 rounded-full animate-spin"></div>
                       <GraduationCap size={48} className="text-indigo-500 absolute inset-0 m-auto animate-pulse" />
                     </div>
                     <div className="text-center space-y-4">
                       <p className="text-white font-black text-3xl">تحليل معمق للورقة...</p>
                       <p className="text-slate-500 italic text-lg font-medium">نقوم بمطابقة الإجابات مع المعايير البيداغوجية المغربية الرسمية</p>
                     </div>
                  </motion.div>
                ) : result ? (
                  <motion.div 
                    key="result"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-10"
                  >
                    <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed font-bold text-lg markdown-content-display">
                      {result}
                    </div>
                    <div className="flex flex-col md:flex-row gap-6 pt-10 border-t border-white/5">
                       <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex-1 py-5 bg-indigo-600/10 text-indigo-400 rounded-2xl font-black text-sm hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-3 shadow-xl"
                       >
                         <Download size={20} /> تنزيل كـ PDF
                       </motion.button>
                       <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex-1 py-5 bg-emerald-600/10 text-emerald-400 rounded-2xl font-black text-sm hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center gap-3 shadow-xl"
                       >
                         <Share2 size={20} /> مشاركة النتيجة
                       </motion.button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full flex flex-col items-center justify-center opacity-20 text-slate-500 space-y-8"
                  >
                     <FileCheck size={120} strokeWidth={1} />
                     <p className="text-2xl font-black tracking-tighter">تقرير الأداء البيداغوجي سيظهر هنا</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {result && (
                <motion.button 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  onClick={() => {setImage(null); setResult(null);}}
                  className="mt-10 w-full py-5 bg-slate-800/50 text-slate-400 rounded-[24px] font-black hover:bg-slate-700 hover:text-white transition-all text-sm flex items-center justify-center gap-3 border border-white/5 shadow-xl"
                >
                  <RefreshCw size={18} /> تصحيح ورقة تلميذ آخر
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CorrectionModule;

