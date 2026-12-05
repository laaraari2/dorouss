
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';
import { Language } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Facebook, 
  Instagram, 
  MessageCircle, 
  Music2, 
  Linkedin, 
  Target, 
  Share2, 
  Megaphone, 
  TrendingUp, 
  Sparkles, 
  Copy, 
  Lightbulb, 
  Loader2, 
  Settings2,
  Users,
  UserCheck,
  Building2,
  Crosshair
} from 'lucide-react';

interface MarketingHubProps {
  lang: Language;
}

const PLATFORMS = [
  { id: 'Facebook', icon: Facebook, color: 'bg-[#1877F2]', text: 'فيسبوك' },
  { id: 'Instagram', icon: Instagram, color: 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]', text: 'إنستغرام' },
  { id: 'WhatsApp', icon: MessageCircle, color: 'bg-[#25D366]', text: 'واتساب' },
  { id: 'TikTok', icon: Music2, color: 'bg-black', text: 'تيك توك' },
  { id: 'LinkedIn', icon: Linkedin, color: 'bg-[#0A66C2]', text: 'لينكد إن' }
];

const TARGETS = [
  { id: 'teachers', label: 'الأساتذة والمدرسون', icon: Users },
  { id: 'principals', label: 'مديرو المؤسسات', icon: UserCheck },
  { id: 'parents', label: 'آباء وأولياء الأمور', icon: Users },
  { id: 'centers', label: 'مراكز الدعم واللغات', icon: Building2 }
];

const MarketingHub: React.FC<MarketingHubProps> = ({ lang }) => {
  const isRTL = lang === 'ar';
  const [target, setTarget] = useState(TARGETS[0].id);
  const [platform, setPlatform] = useState(PLATFORMS[0].id);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<any>(null);

  const generateAd = async () => {
    setIsGenerating(true);
    const targetLabel = TARGETS.find(t => t.id === target)?.label || target;
    try {
      const data = await GeminiService.generateMarketingContent(targetLabel, platform);
      setResult(data);
    } catch (e) {
      alert(isRTL ? "عذراً، المحرك مشغول حالياً." : "Le moteur est occupé.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const fullText = `${result.hook}\n\n${result.body}\n\n${result.cta}\n\n${(result.hashtags || []).join(' ')}`;
    navigator.clipboard.writeText(fullText);
    alert(isRTL ? 'تم نسخ النص الإعلاني بنجاح! ✅' : 'Copié avec succès ! ✅');
  };

  return (
    <div className={`h-full p-6 md:p-10 overflow-y-auto custom-scrollbar bg-slate-950 pb-40 ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto space-y-12">
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 border-b border-white/5 pb-10"
        >
          <div className="space-y-4">
             <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-600/40 rotate-3 group hover:rotate-0 transition-transform">
                   <Megaphone size={32} className="text-white" />
                </div>
                <div>
                   <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-tight">مركز المبيعات الذكي <span className="text-indigo-500">🚀</span></h2>
                   <p className="text-indigo-400 font-black tracking-[0.2em] uppercase text-xs mt-2">أدوات الأستاذ لعرعري مصطفى للترويج والنمو</p>
                </div>
             </div>
          </div>
          <div className="bg-slate-900/50 backdrop-blur-md border border-white/5 p-5 rounded-[32px] flex items-center gap-5 shadow-xl">
             <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shadow-inner">
                <TrendingUp size={24} />
             </div>
             <div>
                <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest">حالة محرك البيع</p>
                <p className="text-white font-black text-lg">جاهز لخدمتك</p>
             </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
           {/* Sidebar Control Panel */}
           <div className="lg:col-span-4 space-y-8">
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-panel p-10 rounded-[48px] border-white/5 space-y-12 shadow-2xl relative overflow-hidden"
              >
                 <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-[60px] rounded-full"></div>
                 
                 <div className="space-y-8 relative z-10">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-3">
                       <Crosshair size={16} className="text-indigo-500" /> الجمهور المستهدف
                    </label>
                    <div className="grid grid-cols-1 gap-3">
                       {TARGETS.map(t => (
                          <motion.button 
                             key={t.id} 
                             whileHover={{ scale: 1.02 }}
                             whileTap={{ scale: 0.98 }}
                             onClick={() => setTarget(t.id)}
                             className={`flex items-center gap-5 p-5 rounded-[24px] transition-all border-2 ${target === t.id ? 'bg-indigo-600 border-indigo-500 text-white shadow-xl shadow-indigo-600/30' : 'bg-slate-900/50 border-white/5 text-slate-400 hover:border-white/10'}`}
                          >
                             <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${target === t.id ? 'bg-white/20' : 'bg-white/5'}`}>
                                <t.icon size={20} />
                             </div>
                             <span className="font-black text-sm">{t.label}</span>
                          </motion.button>
                       ))}
                    </div>
                 </div>

                 <div className="space-y-8 relative z-10">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-3">
                       <Share2 size={16} className="text-indigo-500" /> منصة النشر
                    </label>
                    <div className="grid grid-cols-5 gap-4">
                       {PLATFORMS.map(p => (
                          <motion.button 
                             key={p.id} 
                             whileHover={{ scale: 1.1, y: -5 }}
                             whileTap={{ scale: 0.9 }}
                             onClick={() => setPlatform(p.id)}
                             title={p.text}
                             className={`w-full aspect-square rounded-2xl flex items-center justify-center text-white transition-all ${p.color} ${platform === p.id ? 'ring-4 ring-white/30 shadow-2xl scale-110' : 'opacity-30 grayscale hover:grayscale-0 hover:opacity-100'}`}
                          >
                             <p.icon size={24} />
                          </motion.button>
                       ))}
                    </div>
                 </div>

                 <button 
                    onClick={generateAd} 
                    disabled={isGenerating} 
                    className="w-full py-6 bg-indigo-600 text-white rounded-[32px] font-black text-xl shadow-2xl shadow-indigo-600/40 hover:bg-indigo-500 transition-all flex items-center justify-center gap-4 relative overflow-hidden group active:scale-95 disabled:opacity-50"
                 >
                    {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles size={24} />}
                    توليد نص إعلاني ذكي
                 </button>
              </motion.div>
           </div>

           {/* Main Preview Area */}
           <div className="lg:col-span-8 space-y-8">
              <AnimatePresence mode="wait">
                {isGenerating ? (
                   <motion.div 
                    key="loading"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="h-full flex flex-col items-center justify-center glass-panel rounded-[60px] border-white/5 border-dashed border-2 py-40 space-y-10"
                   >
                      <div className="relative">
                         <div className="w-32 h-32 border-4 border-indigo-500/20 rounded-full"></div>
                         <div className="absolute inset-0 border-t-4 border-indigo-500 rounded-full animate-spin"></div>
                         <Megaphone size={40} className="absolute inset-0 m-auto text-indigo-500 animate-pulse" />
                      </div>
                      <div className="text-center space-y-3">
                        <p className="text-white font-black text-3xl">جاري صياغة المحتوى التسويقي...</p>
                        <p className="text-slate-500 font-bold">نستخدم تقنيات الإقناع النفسي لجذب جمهورك</p>
                      </div>
                   </motion.div>
                ) : result ? (
                   <motion.div 
                    key="result"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-8"
                   >
                      <div className="glass-panel p-8 rounded-[40px] border-emerald-500/20 bg-emerald-500/5 flex items-center gap-8 shadow-2xl border-r-[12px] border-r-emerald-500 relative overflow-hidden">
                         <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-500/5 blur-[40px] rounded-full"></div>
                         <div className="w-20 h-20 bg-emerald-600/20 rounded-3xl flex items-center justify-center text-emerald-500 shadow-inner relative z-10">
                            <Lightbulb size={40} />
                         </div>
                         <div className="relative z-10">
                            <p className="text-white font-black text-xl">نصيحة لزيادة المبيعات <span className="text-emerald-500">💡</span></p>
                            <p className="text-slate-400 text-lg mt-2 font-bold italic leading-relaxed">"{result.strategyTip}"</p>
                         </div>
                      </div>

                      <div className="glass-panel p-0 rounded-[60px] border-white/5 bg-slate-900/50 relative overflow-hidden group shadow-2xl backdrop-blur-xl">
                         <div className={`p-8 flex items-center justify-between ${PLATFORMS.find(p => p.id === platform)?.color} text-white shadow-lg`}>
                            <div className="flex items-center gap-5">
                               <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shadow-inner">
                                  {React.createElement(PLATFORMS.find(p => p.id === platform)?.icon || Facebook, { size: 32 })}
                               </div>
                               <div>
                                  <p className="font-black text-sm uppercase tracking-[0.2em]">معاينة منشور {platform}</p>
                                  <p className="text-white/60 text-[10px] font-black uppercase tracking-widest">Social Media Preview</p>
                               </div>
                            </div>
                            <motion.button 
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={handleCopy} 
                              className="bg-white/20 hover:bg-white/30 px-6 py-3 rounded-2xl text-xs font-black transition-all flex items-center gap-3 backdrop-blur-md border border-white/10"
                            >
                               <Copy size={16} /> نسخ النص
                            </motion.button>
                         </div>

                         <div className="p-12 md:p-16 space-y-12">
                            <div className="space-y-6">
                               <div className="flex items-center gap-4">
                                  <span className="bg-indigo-600 text-white text-[10px] px-5 py-2 rounded-full font-black uppercase tracking-widest shadow-xl">عنوان جذاب 🪝</span>
                                  <div className="flex-1 h-px bg-white/5"></div>
                               </div>
                               <h3 className="text-3xl md:text-4xl font-black text-white leading-tight italic tracking-tight underline decoration-indigo-500/30 decoration-[12px] underline-offset-[12px]">"{result.hook}"</h3>
                            </div>

                            <div className="space-y-6">
                               <div className="flex items-center gap-4">
                                  <span className="bg-slate-800 text-white text-[10px] px-5 py-2 rounded-full font-black uppercase tracking-widest">المحتوى 📄</span>
                                  <div className="flex-1 h-px bg-white/5"></div>
                               </div>
                               <p className="text-slate-200 text-2xl leading-[1.8] whitespace-pre-wrap font-bold">{result.body}</p>
                            </div>

                            <div className="p-12 bg-slate-950/50 rounded-[48px] border-2 border-indigo-500/30 text-center shadow-inner group-hover:bg-slate-950 transition-colors relative overflow-hidden">
                               <div className="absolute inset-0 bg-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                               <p className="text-[10px] font-black text-indigo-400 mb-6 uppercase tracking-[0.5em] relative z-10">دعوة لاتخاذ إجراء (CTA)</p>
                               <p className="text-3xl font-black text-white py-4 px-10 inline-block bg-indigo-600 rounded-[24px] shadow-2xl shadow-indigo-600/40 relative z-10">{result.cta}</p>
                            </div>

                            {result.hashtags && result.hashtags.length > 0 && (
                               <div className="flex flex-wrap gap-4 justify-center pt-6">
                                  {result.hashtags.map((h: string, idx: number) => (
                                     <span key={idx} className="text-sm text-indigo-400 font-black bg-indigo-950/40 px-5 py-2.5 rounded-2xl border border-indigo-500/10 hover:bg-indigo-600 hover:text-white transition-all cursor-default shadow-sm">#{h.replace('#', '')}</span>
                                  ))}
                               </div>
                            )}
                         </div>

                         <div className="p-10 bg-slate-950/50 border-t border-white/5 flex flex-col md:flex-row gap-6">
                            <motion.button 
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={handleCopy} 
                              className="flex-1 py-6 bg-white text-slate-950 rounded-[32px] font-black text-2xl shadow-2xl hover:bg-slate-100 transition-all flex items-center justify-center gap-4"
                            >
                               نسخ المحتوى للنشر <Copy size={24} />
                            </motion.button>
                            <motion.button 
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => setResult(null)} 
                              className="px-12 py-6 bg-slate-800 text-slate-400 rounded-[32px] font-black text-2xl hover:bg-slate-700 hover:text-white transition-all shadow-xl"
                            >
                               تعديل
                            </motion.button>
                         </div>
                      </div>
                   </motion.div>
                ) : (
                   <motion.div 
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full flex flex-col items-center justify-center py-48 text-slate-700 space-y-12 opacity-30 border-4 border-dashed border-white/5 rounded-[80px]"
                   >
                      <Megaphone size={120} strokeWidth={1} />
                      <div className="text-center space-y-4">
                         <p className="text-4xl font-black tracking-tighter">بانتظار بناء استراتيجيتك القادمة...</p>
                         <p className="text-xl font-bold">اختر الجمهور والمنصة المناسبة لنبدأ العمل الإبداعي.</p>
                      </div>
                   </motion.div>
                )}
              </AnimatePresence>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MarketingHub;

