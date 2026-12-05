
import React, { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { GeminiService, audioUtils } from '../services/geminiService';
import { ExamContent, Language } from '../types';
import { getFlatLessons } from '../data/moroccanCurriculum';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ExamGeneratorProps {
  lang: Language;
}

const SECTIONS = [
  { id: 'primary', name: 'التعليم الابتدائي', icon: 'fa-child-reaching', color: 'from-blue-600 to-cyan-500' },
  { id: 'middle', name: 'التعليم الإعدادي', icon: 'fa-book-open', color: 'from-indigo-600 to-purple-500' },
  { id: 'secondary', name: 'التعليم الثانوي', icon: 'fa-graduation-cap', color: 'from-amber-600 to-orange-500' }
];

const SUBJECTS_BY_SECTION: Record<string, {name: string, icon: string, color: string, canBeBiof?: boolean}[]> = {
  'primary': [
    { name: 'اللغة العربية', icon: 'fa-book', color: 'bg-emerald-500' },
    { name: 'الرياضيات', icon: 'fa-calculator', color: 'bg-blue-500', canBeBiof: true },
    { name: 'الاجتماعيات', icon: 'fa-earth-africa', color: 'bg-orange-500' },
    { name: 'النشاط العلمي', icon: 'fa-flask', color: 'bg-amber-500', canBeBiof: true },
    { name: 'اللغة الفرنسية', icon: 'fa-language', color: 'bg-rose-500' },
  ],
  'middle': [
    { name: 'الرياضيات', icon: 'fa-calculator', color: 'bg-blue-500', canBeBiof: true },
    { name: 'الاجتماعيات', icon: 'fa-earth-africa', color: 'bg-orange-600' },
    { name: 'الفيزياء والكيمياء', icon: 'fa-atom', color: 'bg-indigo-500', canBeBiof: true },
    { name: 'علوم الحياة والأرض', icon: 'fa-leaf', color: 'bg-emerald-500', canBeBiof: true },
    { name: 'اللغة العربية', icon: 'fa-pen-nib', color: 'bg-orange-500' },
  ],
  'secondary': [
    { name: 'الرياضيات', icon: 'fa-square-root-variable', color: 'bg-blue-600', canBeBiof: true },
    { name: 'الاجتماعيات', icon: 'fa-earth-africa', color: 'bg-orange-600' },
    { name: 'الفيزياء والكيمياء', icon: 'fa-microscope', color: 'bg-indigo-600', canBeBiof: true },
    { name: 'علوم الحياة والأرض', icon: 'fa-dna', color: 'bg-emerald-600', canBeBiof: true },
    { name: 'الفلسفة', icon: 'fa-brain', color: 'bg-purple-600' },
  ]
};

const LEVELS_BY_SECTION: Record<string, string[]> = {
  'primary': ['الأول ابتدائي', 'الثاني ابتدائي', 'الثالث ابتدائي', 'الرابع ابتدائي', 'الخامس ابتدائي', 'السادس ابتدائي'],
  'middle': ['الأولى إعدادي', 'الثانية إعدادي', 'الثالثة إعدادي'],
  'secondary': ['الجذع المشترك', 'أولى باكالوريا', 'ثانية باكالوريا']
};

const ExamGenerator: React.FC<ExamGeneratorProps> = ({ lang }) => {
  const isAppRTL = lang === 'ar';
  
  const [step, setStep] = useState<'SECTION' | 'LEVEL' | 'SUBJECT' | 'TOPICS' | 'SEARCH_RESULTS' | 'EXAM'>('SECTION');
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [level, setLevel] = useState('');
  const [subject, setSubject] = useState('');
  const [isInternational, setIsInternational] = useState(false);
  const [isStandardized, setIsStandardized] = useState(false);
  const [semester, setSemester] = useState('الدورة الأولى');
  const [examNumber, setExamNumber] = useState('1');
  const [schoolName, setSchoolName] = useState('');
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);
  const [topics, setTopics] = useState<string[]>([]);
  const [topicInput, setTopicInput] = useState('');
  
  const [isFetchingCurriculum, setIsFetchingCurriculum] = useState(false);
  const [isSearchingExams, setIsSearchingExams] = useState(false);
  const [suggestedLessons, setSuggestedLessons] = useState<string[]>([]);
  const [searchResults, setSearchResults] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [examData, setExamData] = useState<ExamContent | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'PAPER' | 'CORRECTION'>('PAPER');

  // New Pedagogical Explanation States
  const [audioPlayingIndex, setAudioPlayingIndex] = useState<number | null>(null);
  const [isGeneratingIllustration, setIsGeneratingIllustration] = useState<number | null>(null);
  const [illustrationUrls, setIllustrationUrls] = useState<Record<number, string>>({});
  const [isGeneratingStepByStep, setIsGeneratingStepByStep] = useState<number | null>(null);
  const [stepByStepData, setStepByStepData] = useState<Record<number, string[]>>({});
  const [currentVisibleStep, setCurrentVisibleStep] = useState<Record<number, number>>({});

  const audioCtxRef = useRef<AudioContext | null>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSchoolLogo(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const playExplanationAudio = async (index: number, text: string) => {
    if (audioPlayingIndex !== null) return;
    setAudioPlayingIndex(index);
    try {
      const cleanText = text.replace(/[*#$|]/g, '');
      const base64 = await GeminiService.generateSpeech(cleanText);
      if (base64) {
        if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const ctx = audioCtxRef.current;
        const buffer = await audioUtils.decodeAudioData(audioUtils.decode(base64), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => setAudioPlayingIndex(null);
        source.start();
      } else {
        audioUtils.speakWithBrowserTTS(cleanText, {
          onEnd: () => setAudioPlayingIndex(null),
        });
      }
    } catch (e) {
      console.error(e);
      setAudioPlayingIndex(null);
    }
  };

  const handleGenerateIllustration = async (index: number, questionText: string) => {
    if (isGeneratingIllustration !== null) return;
    setIsGeneratingIllustration(index);
    try {
      const prompt = `Scientific pedagogical diagram or illustration for a Moroccan exam. Subject: ${subject}, Topic: ${questionText}. Style: Clean, educational, pencil sketch on white background. High clarity for students.`;
      const url = await GeminiService.generateImage(prompt, "16:9");
      if (url) {
        setIllustrationUrls(prev => ({ ...prev, [index]: url }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingIllustration(null);
    }
  };

  const handleGenerateStepByStep = async (index: number, correctionText: string) => {
    if (isGeneratingStepByStep !== null) return;
    setIsGeneratingStepByStep(index);
    try {
      const prompt = `Break down the following pedagogical solution into clear, numbered steps (1, 2, 3...) for a student to understand gradually. 
      Use simple language. Language: ${isInternational ? 'French' : 'Arabic'}. Solution: ${correctionText}`;
      const response = await GeminiService.generateText(prompt);
      const text = response.text || "";
      const steps = text.split(/\d+\.\s+/).filter(s => s.trim().length > 5);
      setStepByStepData(prev => ({ ...prev, [index]: steps }));
      setCurrentVisibleStep(prev => ({ ...prev, [index]: 0 }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingStepByStep(null);
    }
  };

  const handleDownloadPDF = async () => {
    if (!paperRef.current) return;
    setIsDownloading(true);
    try {
      const canvas = await html2canvas(paperRef.current, { 
        scale: 2.5, 
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: paperRef.current.scrollWidth,
        windowHeight: paperRef.current.scrollHeight
      });
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = pdfWidth / imgWidth;
      const finalWidth = pdfWidth;
      const finalHeight = imgHeight * ratio;
      pdf.addImage(imgData, 'PNG', 0, 0, finalWidth, finalHeight, undefined, 'FAST');
      pdf.save(`ProfMaroc_Exam_${subject}_${level}.pdf`);
    } catch (e) {
      console.error("PDF Export Error", e);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleFetchCurriculum = () => {
    setFetchError(null);
    const list = getFlatLessons(level, subject, isInternational);
    if (list.length === 0) {
      setFetchError(isAppRTL ? "لم نتمكن من العثور على دروس محددة." : "Aucune leçon trouvée.");
    } else {
      setSuggestedLessons(list);
    }
    setIsFetchingCurriculum(false);
  };

  const handleSearchExams = async () => {
    setIsSearchingExams(true);
    setFetchError(null);
    try {
      const result = await GeminiService.fetchLocalExams(level, subject, isInternational);
      if (result) {
        setSearchResults(result);
        setStep('SEARCH_RESULTS');
      }
    } catch (e) {
      setFetchError("خطأ في جلب الامتحانات");
    } finally {
      setIsSearchingExams(false);
    }
  };

  const handleGenerate = async () => {
    if (topics.length === 0) return;
    setIsGenerating(true);
    setGenError(null);
    setStep('EXAM');
    try {
      const subjectFull = isInternational ? `${subject} (BIOF)` : subject;
      const response = await GeminiService.generateExam(level, subjectFull, topics.join(', '), semester, examNumber, isStandardized);
      if (response && response.exam) {
        setExamData({ 
          ...response.exam, 
          examNumber, 
          semester, 
          schoolName,
          schoolLogo: schoolLogo || undefined 
        });
      } else {
        setGenError(isAppRTL ? "فشل توليد الفرض." : "Échec de génération.");
      }
    } catch (e) { 
      setGenError(isAppRTL ? "خطأ تقني IA." : "Erreur technique IA."); 
    } finally { setIsGenerating(false); }
  };

  const resetSelection = () => {
    setStep('SECTION');
    setSelectedSection('');
    setLevel('');
    setSubject('');
    setTopics([]);
    setSuggestedLessons([]);
    setFetchError(null);
    setExamData(null);
    setIsStandardized(false);
    setIllustrationUrls({});
    setStepByStepData({});
  };

  const addTopic = (t?: string) => {
    const val = t || topicInput.trim();
    if (val && !topics.includes(val)) {
      setTopics([...topics, val]);
      setTopicInput('');
    }
  };

  const renderSelection = () => {
    switch (step) {
      case 'SECTION':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in zoom-in-95">
            {SECTIONS.map((s) => (
              <div key={s.id} onClick={() => {setSelectedSection(s.id); setStep('LEVEL');}} className="group glass-panel p-10 rounded-[45px] border-slate-800 hover:border-indigo-500/50 transition-all cursor-pointer text-center space-y-6 relative overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-br ${s.color} opacity-5 group-hover:opacity-10 transition-opacity`}></div>
                <div className={`w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white text-3xl shadow-2xl group-hover:rotate-6 transition-transform`}>
                  <i className={`fa-solid ${s.icon}`}></i>
                </div>
                <h3 className="text-xl font-black text-white">{s.name}</h3>
              </div>
            ))}
          </div>
        );
      case 'LEVEL':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4">
            {LEVELS_BY_SECTION[selectedSection]?.map((l) => (
              <div key={l} onClick={() => {setLevel(l); setStep('SUBJECT');}} className="glass-panel p-8 rounded-[30px] border-slate-800 hover:border-indigo-500/50 cursor-pointer group flex items-center justify-between transition-all">
                <span className="font-black text-white text-lg">{l}</span>
                <i className="fa-solid fa-chevron-left text-slate-700 group-hover:text-indigo-500"></i>
              </div>
            ))}
          </div>
        );
      case 'SUBJECT':
        return (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-in slide-in-from-right-4">
            {SUBJECTS_BY_SECTION[selectedSection]?.map((sub) => (
              <div
                key={sub.name}
                onClick={() => {
                  setSubject(sub.name);
                  const biofDefault = sub.name === 'اللغة الفرنسية';
                  setIsInternational(biofDefault);
                  setSuggestedLessons(getFlatLessons(level, sub.name, biofDefault));
                  setStep('TOPICS');
                }}
                className="glass-panel p-8 rounded-[40px] border-slate-800 hover:border-white/20 cursor-pointer text-center space-y-4 group"
              >
                <div className={`w-14 h-14 mx-auto rounded-2xl ${sub.color} flex items-center justify-center text-white text-2xl group-hover:scale-110 transition-transform`}>
                  <i className={`fa-solid ${sub.icon}`}></i>
                </div>
                <span className="block font-black text-white text-sm">{sub.name}</span>
              </div>
            ))}
          </div>
        );
      case 'TOPICS':
        return (
          <div className="max-w-3xl mx-auto glass-panel p-10 rounded-[45px] border-indigo-500/20 bg-indigo-600/5 space-y-8 animate-in zoom-in-95">
            <div className="text-center space-y-2">
               <h3 className="text-2xl font-black text-white">{isInternational ? `Leçons (BIOF): ${subject}` : `دروس ${subject}`}</h3>
               <p className="text-slate-500 text-xs font-bold">{level}</p>
            </div>

            {/* Special Standardized Exam Section for 3AC */}
            {level === 'الثالثة إعدادي' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`p-6 rounded-[30px] border-2 transition-all cursor-pointer flex items-center justify-between ${isStandardized ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/20' : 'bg-slate-900 border-slate-800 opacity-60'}`} onClick={() => setIsStandardized(!isStandardized)}>
                   <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${isStandardized ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-500'}`}>
                         <i className="fa-solid fa-award"></i>
                      </div>
                      <div>
                         <p className={`font-black text-sm ${isStandardized ? 'text-amber-500' : 'text-slate-400'}`}>الامتحان المحلي الموحد</p>
                         <p className="text-[9px] text-slate-500 font-bold">التوليد بالذكاء الاصطناعي</p>
                      </div>
                   </div>
                </div>

                <div 
                  className={`p-6 rounded-[30px] border-2 bg-indigo-600/10 border-indigo-500/50 hover:bg-indigo-600 hover:text-white transition-all cursor-pointer flex items-center justify-center gap-4`} 
                  onClick={handleSearchExams}
                >
                   {isSearchingExams ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-magnifying-glass-location"></i>}
                   <div className="text-right">
                      <p className="font-black text-sm">جلب الامتحانات المحلية</p>
                      <p className="text-[9px] font-bold">من الأرشيف الوطني الحقيقي</p>
                   </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-500 uppercase pr-2">اسم المؤسسة</label>
                 <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} placeholder="مثال: ثانوية ابن رشد" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white text-xs" />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-500 uppercase pr-2">شعار المؤسسة</label>
                 <input type="file" onChange={handleLogoUpload} className="w-full text-[10px] text-slate-500 file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-indigo-600 file:text-white" />
               </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
              <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-2xl shadow-inner">
                <button onClick={() => { setIsInternational(false); setSuggestedLessons(getFlatLessons(level, subject, false)); }} className={`px-6 py-2 rounded-xl text-[10px] font-black transition-all ${!isInternational ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>عربي</button>
                <button onClick={() => { setIsInternational(true); setSuggestedLessons(getFlatLessons(level, subject, true)); }} className={`px-6 py-2 rounded-xl text-[10px] font-black transition-all ${isInternational ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>BIOF</button>
              </div>
            </div>

            <div className="flex gap-2">
              <input type="text" value={topicInput} onChange={(e) => setTopicInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTopic()} placeholder="أدخل عنوان الدرس..." className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl px-5 py-4 text-white font-bold outline-none focus:border-indigo-500 transition-all text-center" />
              <button onClick={() => addTopic()} className="w-14 bg-indigo-600 rounded-2xl text-white shadow-lg hover:bg-indigo-500 transition-all"><i className="fa-solid fa-plus text-xl"></i></button>
            </div>

            {topics.length > 0 && (
              <div className="flex flex-wrap gap-2 justify-center p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
                {topics.map((t, idx) => (
                  <span key={idx} className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-black">
                    {t}
                    <button onClick={() => setTopics(topics.filter((x) => x !== t))} className="text-rose-200 hover:text-white">×</button>
                  </span>
                ))}
              </div>
            )}

            <div className="space-y-4">
               <button onClick={handleFetchCurriculum} className="w-full py-4 bg-slate-900 border border-slate-800 text-indigo-400 rounded-2xl text-xs font-black hover:border-indigo-500 hover:bg-indigo-500/5 flex items-center justify-center gap-3">
                 <i className="fa-solid fa-book-open"></i>
                 عرض جميع الدروس المتاحة في المقرر ({getFlatLessons(level, subject, isInternational).length})
               </button>
               {suggestedLessons.length > 0 && (
                 <div className="flex flex-wrap gap-2 justify-center max-h-52 overflow-y-auto custom-scrollbar">
                   {suggestedLessons.map((l, i) => (
                     <button
                       key={i}
                       onClick={() => addTopic(l)}
                       className={`px-3 py-1.5 rounded-lg text-xs font-black border transition-all ${topics.includes(l) ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20 hover:bg-indigo-500 hover:text-white'}`}
                     >
                       {l} {topics.includes(l) ? '✓' : '+'}
                     </button>
                   ))}
                 </div>
               )}
            </div>

            <button onClick={handleGenerate} disabled={topics.length === 0} className="w-full py-5 bg-indigo-600 text-white rounded-[25px] font-black shadow-xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-3">توليد الفرض الاحترافي <i className="fa-solid fa-wand-magic-sparkles"></i></button>
          </div>
        );
      case 'SEARCH_RESULTS':
        return (
          <div className="max-w-4xl mx-auto space-y-8 animate-in zoom-in-95">
             <div className="glass-panel p-8 rounded-[40px] border-indigo-500/30 bg-indigo-500/5">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-2xl font-black text-white">الامتحانات المحلية الموحدة المتاحة 📂</h3>
                   <button onClick={() => setStep('TOPICS')} className="px-4 py-2 bg-slate-800 text-slate-400 rounded-xl text-xs font-black">رجوع</button>
                </div>
                <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed font-medium bg-slate-950/50 p-6 rounded-3xl border border-slate-800 overflow-y-auto max-h-[500px] custom-scrollbar">
                   <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>
                     {searchResults || "جاري جلب النتائج..."}
                   </ReactMarkdown>
                </div>
                <div className="mt-8 p-6 bg-slate-900 border border-slate-800 rounded-3xl text-center space-y-4">
                   <p className="text-indigo-400 font-black">هل تريد توليد تصحيح نموذجي لأحد هذه الامتحانات؟</p>
                   <p className="text-slate-500 text-xs">انسخ محتوى الامتحان وضعه في خانة الدروس لتوليد الحل الذكي.</p>
                </div>
             </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className={`h-full flex flex-col overflow-y-auto bg-slate-950 ${isAppRTL ? 'text-right' : 'text-left'} custom-scrollbar`} dir="rtl">
      <div className="p-6 md:p-10 max-w-7xl mx-auto w-full pb-32">
        {step !== 'EXAM' ? (
          <div className="space-y-10">
            <header className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-center md:text-right">
                <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter">بروف ماروك: صانع الاختبارات 📝</h2>
                <p className="text-slate-500 mt-2 font-bold italic underline decoration-indigo-500/50">تصاميم أكاديمية دقيقة للطباعة</p>
              </div>
              {step !== 'SECTION' && <button onClick={resetSelection} className="px-6 py-2.5 bg-slate-900 text-slate-400 rounded-xl text-[10px] font-black border border-slate-800">إعادة الضبط</button>}
            </header>
            <div className="pt-6">{renderSelection()}</div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 animate-in fade-in duration-700">
            {/* Same Exam View Logic */}
            <div className="w-full lg:w-80 space-y-6 no-print">
               <div className="glass-panel p-6 rounded-3xl space-y-4 border-slate-800 shadow-2xl sticky top-6">
                  <h4 className="font-black text-white text-xs border-b border-slate-800 pb-3 flex items-center justify-between">أدوات العرض والطباعة <i className="fa-solid fa-print text-indigo-500"></i></h4>
                  <div className="flex bg-slate-900 p-1 rounded-xl">
                    <button onClick={() => setViewMode('PAPER')} className={`flex-1 py-2.5 rounded-lg text-[10px] font-black transition-all ${viewMode === 'PAPER' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>الفرض</button>
                    <button onClick={() => setViewMode('CORRECTION')} className={`flex-1 py-2.5 rounded-lg text-[10px] font-black transition-all ${viewMode === 'CORRECTION' ? 'bg-emerald-600 text-white' : 'text-slate-500'}`}>عناصر الإجابة</button>
                  </div>
                  <button onClick={handleDownloadPDF} disabled={isDownloading} className="w-full py-4 bg-indigo-600 text-white rounded-xl text-xs font-black shadow-lg hover:bg-indigo-500 flex items-center justify-center gap-2">
                    {isDownloading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-file-pdf"></i>}
                    تحميل PDF للطباعة
                  </button>
                  <button onClick={() => window.print()} className="w-full py-3 bg-slate-800 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2">
                    <i className="fa-solid fa-print"></i> طباعة مباشرة
                  </button>
                  <button onClick={() => setStep('TOPICS')} className="w-full py-3 bg-slate-900 border border-slate-800 text-slate-500 rounded-xl text-xs font-black">تعديل الإعدادات</button>
               </div>
            </div>

            <div className="flex-1 flex flex-col items-center">
              {isGenerating ? (
                <div className="h-96 flex flex-col items-center justify-center space-y-8 py-20">
                   <div className="w-24 h-24 relative"><div className="absolute inset-0 border-t-4 border-indigo-600 rounded-full animate-spin"></div></div>
                   <p className="font-black text-white text-2xl animate-pulse text-center">جاري هندسة الفرض الأكاديمي...</p>
                </div>
              ) : examData ? (
                <div 
                  ref={paperRef}
                  className="bg-white text-black p-[15mm] md:p-[20mm] shadow-2xl print-paper w-full max-w-[210mm] relative flex flex-col border-[1px] border-slate-200" 
                  dir={isInternational ? "ltr" : "rtl"}
                  style={{ fontFamily: "'Times New Roman', serif", height: 'auto', minHeight: '297mm', overflow: 'visible' }}
                >
                   {/* Header Section */}
                   <div className="border-[3px] border-double border-black p-4 mb-8 flex items-center gap-4">
                      <div className={`w-1/3 text-[10px] font-black leading-tight flex flex-col ${isInternational ? 'items-start' : 'items-center'}`}>
                        {isInternational ? (
                          <>
                            <p>ROYAUME DU MAROC</p>
                            <p>Ministère de l'Éducation Nationale</p>
                            <p className="mt-2 text-[12px] font-bold">{examData.schoolName || 'Institution Scolaire'}</p>
                          </>
                        ) : (
                          <>
                            <p>المملكة المغربية</p>
                            <p>وزارة التربية الوطنية والتعليم الأولي</p>
                            <p className="mt-2 text-[12px] font-bold">{examData.schoolName || 'مؤسسة تعليمية'}</p>
                          </>
                        )}
                      </div>
                      <div className="w-1/3 flex flex-col items-center justify-center text-center px-2">
                        {examData.schoolLogo && <img src={examData.schoolLogo} alt="Logo" className="h-14 mb-2 object-contain" />}
                        <h1 className="text-sm font-black underline uppercase text-center">
                          {isStandardized 
                             ? (isInternational ? "Examen Local Normalisé" : "الامتحان المحلي الموحد")
                             : (viewMode === 'PAPER' 
                                 ? (isInternational ? `Contrôle Continu N°${examData.examNumber}` : `الفرض المحروس رقم ${examData.examNumber}`) 
                                 : (isInternational ? `Corrigé du Contrôle N°${examData.examNumber}` : `عناصر الإجابة للفرض ${examData.examNumber}`))}
                        </h1>
                        <p className="text-[10px] font-bold mt-1 bg-slate-100 px-2 rounded">{examData.semester}</p>
                      </div>
                      <div className={`w-1/3 text-[10px] space-y-1 ${isInternational ? 'text-right' : 'text-left'}`}>
                         <p className="border-b border-black flex justify-between"><span>{isInternational ? 'Matière:' : 'المادة:'}</span><span className="font-black">{subject}</span></p>
                         <p className="border-b border-black flex justify-between"><span>{isInternational ? 'Niveau:' : 'المستوى:'}</span><span className="font-black">{examData.level}</span></p>
                         <p className="border-b border-black flex justify-between"><span>{isInternational ? 'Durée:' : 'المدة:'}</span><span className="font-black">{examData.duration}</span></p>
                      </div>
                   </div>

                   {/* Exercises Section */}
                   <div className="space-y-12 flex-1 pb-10 overflow-visible">
                      {examData.questions.map((q, i) => (
                        <div key={i} className="relative">
                          <div className={`flex items-center gap-3 mb-6 ${isInternational ? 'flex-row' : 'flex-row-reverse'}`}>
                             <div className="bg-black text-white px-4 py-1 text-sm font-black rounded-sm flex items-center gap-2">
                               {isInternational ? `Exercice ${i + 1}:` : `التمرين ${i + 1}:`}
                             </div>
                             <div className="flex-1 h-[2px] bg-black"></div>
                             <div className="border-2 border-black w-14 h-8 flex items-center justify-center font-black text-sm">({q.points} pt)</div>
                          </div>
                          
                          <div className="text-[15px] leading-relaxed text-justify px-2 markdown-exam mb-8">
                             <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>{q.text}</ReactMarkdown>
                          </div>
                          
                          {viewMode === 'CORRECTION' && (
                            <div className="mt-4 mb-10 p-6 border-l-8 border-emerald-600 bg-emerald-50/70 rounded-r-lg shadow-sm no-print-bg">
                               <div className={`flex items-center justify-between gap-2 mb-4 border-b border-emerald-200 pb-2 ${isInternational ? 'flex-row' : 'flex-row-reverse'}`}>
                                 <div className="flex items-center gap-2">
                                    <i className="fa-solid fa-check-double text-emerald-600 text-sm"></i>
                                    <p className="font-black text-emerald-800 text-xs uppercase tracking-wider">
                                        {isInternational ? 'Aide Pédagogique' : 'الدعم البيداغوجي المطور'}
                                    </p>
                                 </div>
                                 <div className="flex gap-2 no-print">
                                    {/* Audio Button */}
                                    <button 
                                      onClick={() => playExplanationAudio(i, q.correction)} 
                                      className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow hover:bg-emerald-500 transition-all"
                                      title="استماع للحل"
                                    >
                                      <i className={`fa-solid ${audioPlayingIndex === i ? 'fa-spinner fa-spin' : 'fa-volume-high'}`}></i>
                                    </button>
                                    
                                    {/* Illustration Button */}
                                    {!illustrationUrls[i] && (
                                      <button className="px-4 py-1 bg-indigo-600 text-white rounded-lg text-[9px] font-black hover:bg-indigo-500 flex items-center gap-2"
                                        onClick={() => handleGenerateIllustration(i, q.text)}
                                        disabled={isGeneratingIllustration !== null}
                                      >
                                        <i className={`fa-solid ${isGeneratingIllustration === i ? 'fa-circle-notch fa-spin' : 'fa-image'}`}></i>
                                        {isAppRTL ? 'توليد وثيقة توضيحية' : 'Générer Illustration'}
                                      </button>
                                    )}

                                    {/* Step-by-Step Button */}
                                    {!stepByStepData[i] && (
                                      <button className="px-4 py-1 bg-amber-500 text-slate-950 rounded-lg text-[9px] font-black hover:bg-amber-400 flex items-center gap-2"
                                        onClick={() => handleGenerateStepByStep(i, q.correction)}
                                        disabled={isGeneratingStepByStep !== null}
                                      >
                                        <i className={`fa-solid ${isGeneratingStepByStep === i ? 'fa-circle-notch fa-spin' : 'fa-list-ol'}`}></i>
                                        {isAppRTL ? 'شرح تدريجي' : 'Pas à Pas'}
                                      </button>
                                    )}
                                 </div>
                               </div>

                               {/* Illustration Display */}
                               {illustrationUrls[i] && (
                                 <div className="mb-6 rounded-xl overflow-hidden shadow-xl border-4 border-slate-200 bg-white p-2 no-print">
                                    <img src={illustrationUrls[i]} alt="Illustration" className="w-full h-auto" />
                                    <p className="text-[9px] text-slate-500 py-1 px-4 font-bold text-center italic">
                                      {isInternational ? 'Illustration conceptuelle générée par Gemini Image AI' : 'وثيقة توضيحية مولدة بالذكاء الاصطناعي'}
                                    </p>
                                 </div>
                               )}

                               {/* Step-by-Step Display */}
                               {stepByStepData[i] && (
                                 <div className="mb-6 p-6 bg-amber-100/50 border-2 border-amber-300 rounded-2xl no-print space-y-4">
                                    <h5 className="font-black text-amber-800 text-[11px] border-b border-amber-200 pb-2 uppercase">
                                        {isInternational ? 'Guide de compréhension graduelle' : 'دليل الفهم التدريجي'}
                                    </h5>
                                    <div className="space-y-3">
                                        {stepByStepData[i].slice(0, (currentVisibleStep[i] || 0) + 1).map((stepText, sIdx) => (
                                            <div key={sIdx} className="flex gap-3 animate-in fade-in slide-in-from-right-2">
                                                <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px] font-black flex-shrink-0">{sIdx + 1}</span>
                                                <p className="text-sm text-amber-900 font-bold">{stepText}</p>
                                            </div>
                                        ))}
                                    </div>
                                    {(currentVisibleStep[i] || 0) < stepByStepData[i].length - 1 && (
                                        <button 
                                            onClick={() => setCurrentVisibleStep(prev => ({ ...prev, [i]: (prev[i] || 0) + 1 }))}
                                            className="w-full py-2 bg-amber-600 text-white rounded-xl text-[10px] font-black hover:bg-amber-500"
                                        >
                                            {isInternational ? 'Étape Suivante' : 'الخطوة التالية'}
                                        </button>
                                    )}
                                 </div>
                               )}

                               <div className="text-[15px] leading-relaxed text-slate-900 font-medium markdown-exam">
                                 <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>{q.correction}</ReactMarkdown>
                               </div>
                            </div>
                          )}
                        </div>
                      ))}
                   </div>

                   <div className={`mt-auto pt-6 border-t-2 border-black flex justify-between items-center opacity-40 text-[9px] font-bold ${isInternational ? 'flex-row' : 'flex-row-reverse'}`}>
                      <p>Page 1 / 1</p>
                      <p>Propulsé par Prof Maroc AI (Prof. LAARAARI MUSTAPHA)</p>
                   </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <style>{`
        /* Force Black Text and Fix Table Visibility */
        .markdown-exam, .markdown-exam * {
          color: black !important;
        }
        
        .markdown-exam p { margin-bottom: 0.75rem; }
        .markdown-exam ul { list-style-type: disc; padding-inline-start: 1.5rem; margin-bottom: 0.75rem; }
        .markdown-exam ol { list-style-type: decimal; padding-inline-start: 1.5rem; margin-bottom: 0.75rem; }
        
        .markdown-exam table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 1.5rem 0; 
          font-size: 13px;
          border: 2px solid black;
          background-color: white !important;
        }
        .markdown-exam th, .markdown-exam td { 
          border: 1px solid black; 
          padding: 8px 12px; 
          text-align: center; 
          vertical-align: middle;
          background-color: transparent !important;
        }
        .markdown-exam th { 
          background-color: #f1f5f9 !important; 
          font-weight: 900; 
          border-bottom: 2px solid black;
        }
        .markdown-exam tr:nth-child(even) { background-color: #f8fafc !important; }
        
        @media print {
          .no-print { display: none !important; }
          .no-print-bg { background: transparent !important; border: none !important; box-shadow: none !important; }
          .markdown-exam table, .markdown-exam th, .markdown-exam td { border-color: black !important; }
          .print-paper { padding: 10mm !important; }
        }
      `}</style>
    </div>
  );
};

export default ExamGenerator;
