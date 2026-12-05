
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { Language } from '../types';

interface AppManualProps {
  lang: Language;
}

const AppManual: React.FC<AppManualProps> = ({ lang }) => {
  const [chatInput, setChatInput] = useState('');
  const [botResponse, setBotResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Video Generation States
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState('');
  const [hasPaidKey, setHasPaidKey] = useState<boolean | null>(true);

  useEffect(() => {
    setHasPaidKey(true);
  }, []);

  const handleOpenKeySelector = async () => {
    setHasPaidKey(true);
  };

  const askBot = async () => {
    if (!chatInput) return;
    setIsLoading(true);
    const system = "أنت 'دليل أستاذ المغرب' الذكي. وظيفتك شرح مميزات التطبيق الذي طوره 'لعرعري مصطفى'. التطبيق يضم جميع دروس المنهاج المغربي جاهزة فوراً، ويوفر توليد فروض، ملخصات، دروس تفاعلية كالفيديو، وجذاذات، وتصحيح أوراق التلاميذ بالكاميرا. أجب باختصار واحترافية باللغة العربية.";
    try {
      const res = await GeminiService.generateText(chatInput, [], system);
      setBotResponse(res.text || null);
    } catch (e) {
      setBotResponse("عذراً، واجهت مشكلة في الاتصال بالمحرك الذكي.");
    } finally {
      setIsLoading(false);
    }
  };

  const generateTutorialVideo = async () => {
    setIsGeneratingVideo(true);
    setVideoStatus('لإنشاء درس تفاعلي كالفيديو لأي درس في المنهاج، توجه مباشرة إلى "دروس المنهاج 🎬" واضغط على "درس تفاعلي (فيديو)".');
    setIsGeneratingVideo(false);
  };
  void hasPaidKey;
  void handleOpenKeySelector;

  return (
    <div className="h-full p-8 overflow-y-auto bg-slate-950 text-right custom-scrollbar" dir="rtl">
      <div className="max-w-5xl mx-auto space-y-12">
        <header className="text-center space-y-4">
          <div className="w-24 h-24 bg-gradient-to-tr from-indigo-600 to-indigo-400 rounded-[35px] flex items-center justify-center mx-auto shadow-2xl rotate-6 transition-transform hover:rotate-0">
            <i className="fa-solid fa-robot text-4xl text-white"></i>
          </div>
          <h2 className="text-4xl font-black text-white">مركز المساعدة والابتكار التقني</h2>
          <p className="text-indigo-400 font-bold uppercase tracking-widest text-sm">بوابة الأستاذ لعرعري مصطفى الرقمية</p>
        </header>

        {/* Paid Key Required Banner */}
        {(!hasPaidKey && !videoUrl) && (
          <div className="bg-amber-500/10 border border-amber-500/30 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex gap-4 items-center">
              <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-500 flex-shrink-0">
                <i className="fa-solid fa-credit-card"></i>
              </div>
              <div>
                <h4 className="text-white font-bold">توليد الفيديو يتطلب مفتاحاً مدفوعاً</h4>
                <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                  بسبب تكلفة المعالجة العالية لنموذج Veo, يجب عليك اختيار مفتاح API مرتبط بمشروع مدفوع (Paid Project) من Google AI Studio.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
               <a 
                 href="https://ai.google.dev/gemini-api/docs/billing" 
                 target="_blank" 
                 className="px-6 py-2 bg-slate-800 text-white rounded-xl text-[10px] font-black hover:bg-slate-700 transition-all"
               >
                 طريقة تفعيل الفوترة <i className="fa-solid fa-external-link mr-1"></i>
               </a>
               <button 
                 onClick={handleOpenKeySelector}
                 className="px-6 py-2 bg-amber-600 text-white rounded-xl text-[10px] font-black hover:bg-amber-500 transition-all"
               >
                 اختيار المفتاح الآن
               </button>
            </div>
          </div>
        )}

        {/* Video Tutorial Section */}
        <section className="glass-panel p-8 rounded-[40px] border-indigo-500/20 bg-indigo-600/5 space-y-8">
           <div className="flex justify-between items-center">
             <h3 className="text-2xl font-black text-white flex items-center gap-3">
               <i className="fa-solid fa-play-circle text-indigo-500"></i>
               العرض التوضيحي السينمائي (Veo)
             </h3>
             {!videoUrl && !isGeneratingVideo && (
               <button 
                 onClick={generateTutorialVideo}
                 className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black hover:bg-indigo-500 transition-all shadow-xl"
               >
                 <i className="fa-solid fa-wand-magic-sparkles ml-2"></i> إنتاج فيديو الشرح
               </button>
             )}
           </div>

           <div className="aspect-video bg-slate-900 rounded-[30px] border border-slate-800 overflow-hidden relative flex items-center justify-center">
             {videoUrl ? (
               <video src={videoUrl} controls className="w-full h-full object-cover shadow-2xl" />
             ) : isGeneratingVideo ? (
               <div className="text-center space-y-6 px-10">
                 <div className="w-20 h-20 relative mx-auto">
                    <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                    <div className="absolute inset-0 border-t-4 border-indigo-500 rounded-full animate-spin"></div>
                    <i className="fa-solid fa-film text-indigo-500 absolute inset-0 flex items-center justify-center text-2xl"></i>
                 </div>
                 <div className="space-y-2">
                   <p className="text-white font-black animate-pulse">{videoStatus}</p>
                   <p className="text-slate-500 text-[10px] max-w-sm mx-auto">
                     إذا لم تكن تملك مشروعاً مدفوعاً، يمكنك مراجعة <a href="https://ai.google.dev/gemini-api/docs/billing" className="text-indigo-400 underline">دليل الفوترة من جوجل</a>.
                   </p>
                 </div>
               </div>
             ) : (
               <div className="text-center space-y-4 opacity-40">
                 <i className="fa-solid fa-clapperboard text-6xl text-slate-700"></i>
                 <p className="text-slate-500 font-bold">اضغط على الزر لتوليد فيديو شرح تفاعلي فريد</p>
               </div>
             )}
           </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="glass-panel p-8 rounded-[40px] border-slate-800 space-y-6">
               <h3 className="text-2xl font-black text-white flex items-center gap-3">
                 <i className="fa-solid fa-question-circle text-indigo-500"></i>
                 الأسئلة التقنية الشائعة
               </h3>
               <div className="space-y-4">
                  <div className="p-5 bg-slate-900/50 rounded-3xl border border-slate-800 group hover:border-indigo-500/30 transition-all">
                     <p className="text-indigo-400 font-black text-sm mb-2">لماذا يطلب التطبيق مفتاحاً مدفوعاً لإنتاج الفيديو؟</p>
                     <p className="text-slate-400 text-xs leading-relaxed">إنتاج الفيديوهات (Veo) خدمة متقدمة جداً من جوجل وتتطلب حسابات مرتبطة بمشاريع سحابية (GCP Projects) مفعّلة فيها الفوترة لضمان جودة الخدمة.</p>
                  </div>
                  <div className="p-5 bg-slate-900/50 rounded-3xl border border-slate-800 group hover:border-indigo-500/30 transition-all">
                     <p className="text-indigo-400 font-black text-sm mb-2">أين تُحفظ جذاذاتي وفروضي؟</p>
                     <p className="text-slate-400 text-xs leading-relaxed">تُحفظ جميع أعمالك في "المكتبة الرقمية" الموجودة في القائمة الجانبية. يمكنك الوصول إليها من أي متصفح قمت باستخدامه.</p>
                  </div>
               </div>
            </section>
          </div>

          <div className="space-y-6">
             <div className="glass-panel p-6 rounded-[40px] border-indigo-500/30 bg-indigo-600/5 h-fit sticky top-8 shadow-2xl">
                <h4 className="text-lg font-black text-white mb-4">اسأل الروبوت المساعد 🤖</h4>
                <div className="space-y-4">
                  <div className="bg-slate-900 p-4 rounded-2xl min-h-[120px] text-xs text-slate-400 leading-relaxed italic border border-slate-800">
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-100"></div>
                        <p>جاري التفكير...</p>
                      </div>
                    ) : botResponse || "مرحباً يا أستاذ! اسألني عن أي ميزة في التطبيق وكيفية تفعيلها."}
                  </div>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="كيف أفعل الفوترة؟"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && askBot()}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-indigo-500"
                    />
                    <button onClick={askBot} className="absolute left-2 top-1.5 w-8 h-8 bg-indigo-600 rounded-lg text-white flex items-center justify-center hover:bg-indigo-500 transition-all">
                      <i className="fa-solid fa-paper-plane text-[10px]"></i>
                    </button>
                  </div>
                </div>
             </div>

             <div className="glass-panel p-6 rounded-[30px] border-slate-800">
                <p className="text-[10px] font-black text-slate-600 uppercase mb-4 tracking-tighter">روابط مساعدة</p>
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="w-full py-3 bg-emerald-600/10 text-emerald-500 rounded-xl text-[10px] font-black hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center gap-2 text-center mb-3">
                  <i className="fa-solid fa-credit-card"></i> دليل تفعيل الفوترة الرسمي
                </a>
                <button className="w-full py-3 bg-slate-900 border border-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                  <i className="fa-solid fa-file-pdf text-rose-500"></i> دليل المستخدم السريع
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppManual;
