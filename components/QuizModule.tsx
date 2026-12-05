
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService, audioUtils } from '../services/geminiService';
import { Language, QuizContent } from '../types';
import { CURRICULUM_SECTIONS, getSubjectsForLevel, getFlatLessons } from '../data/moroccanCurriculum';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Volume2, 
  VolumeX, 
  Plus, 
  XCircle, 
  Search, 
  Globe, 
  Trophy, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  XCircle as XCircleIcon, 
  Loader2, 
  Play, 
  Headphones, 
  Clapperboard, 
  Sparkles,
  GraduationCap,
  BookOpen,
  ListChecks
} from 'lucide-react';

interface QuizModuleProps {
  lang: Language;
  initialData?: { level: string; subject: string; lesson: string } | null;
}

const QuizModule: React.FC<QuizModuleProps> = ({ lang, initialData }) => {
  const isRTL = lang === 'ar';
  
  const [step, setStep] = useState<'FORM' | 'PLAY'>('FORM');
  const [level, setLevel] = useState('الثالثة إعدادي');
  const [subject, setSubject] = useState('الرياضيات');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [topicInput, setTopicInput] = useState('');
  const [numQuestions, setNumQuestions] = useState(10);
  const [isInternational, setIsInternational] = useState(false);
  const [quiz, setQuiz] = useState<QuizContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Audio Settings
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);
  const [isReadingQuestion, setIsReadingQuestion] = useState(false);
  const [isReadingExplanation, setIsReadingExplanation] = useState(false);

  // Curriculum fetching states
  const [isFetchingCurriculum, setIsFetchingCurriculum] = useState(false);
  const [suggestedLessons, setSuggestedLessons] = useState<string[]>([]);

  // Game state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);

  // Audio state refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Video Explanation state
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState('');

  useEffect(() => {
    if (initialData) {
      setLevel(initialData.level);
      setSubject(initialData.subject);
      if (initialData.lesson && !selectedTopics.includes(initialData.lesson)) {
        setSelectedTopics([initialData.lesson]);
      }
    }
  }, [initialData]);

  // Auto-play question audio when moving to a new question
  useEffect(() => {
    if (step === 'PLAY' && !gameFinished && autoPlayAudio && quiz && !showExplanation) {
      const timer = setTimeout(() => {
        playQuestionAudio();
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [currentQuestionIndex, step, gameFinished, showExplanation]);

  const stopAllAudio = () => {
    if (currentSourceRef.current) {
      try { currentSourceRef.current.stop(); } catch(e) {}
      currentSourceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsReadingQuestion(false);
    setIsReadingExplanation(false);
  };

  const playText = async (text: string, onStart: () => void, onEnd: () => void) => {
    stopAllAudio();
    onStart();
    try {
      const base64 = await GeminiService.generateSpeech(text);
      if (base64) {
        if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const ctx = audioCtxRef.current;
        const buffer = await audioUtils.decodeAudioData(audioUtils.decode(base64), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = onEnd;
        source.start();
        currentSourceRef.current = source;
      } else {
        audioUtils.speakWithBrowserTTS(text, { onEnd });
      }
    } catch (e) {
      console.error(e);
      onEnd();
    }
  };

  const playQuestionAudio = () => {
    if (!quiz) return;
    const q = quiz.questions[currentQuestionIndex];
    const textToRead = isInternational 
      ? `Question: ${q.question}. Options are: ${q.options.join(', ')}`
      : `السؤال: ${q.question}. الخيارات هي: ${q.options.join(', ')}`;
    playText(textToRead, () => setIsReadingQuestion(true), () => setIsReadingQuestion(false));
  };

  const playExplanationAudio = () => {
    if (!quiz) return;
    const q = quiz.questions[currentQuestionIndex];
    const textToRead = isInternational 
      ? `Explanation: ${q.explanation}`
      : `الشرح: ${q.explanation}`;
    playText(textToRead, () => setIsReadingExplanation(true), () => setIsReadingExplanation(false));
  };

  const playFeedbackAudio = (isCorrect: boolean) => {
    const feedbackText = isCorrect 
      ? (isInternational ? "Correct answer! Well done." : "إجابة صحيحة! أحسنت العمل.")
      : (isInternational ? "Incorrect, but keep learning." : "إجابة خاطئة، لكن استمر في التعلم.");
    playText(feedbackText, () => {}, () => {});
  };

  const handleFetchCurriculum = () => {
    setError(null);
    const list = getFlatLessons(level, subject, isInternational);
    setSuggestedLessons(list);
    setIsFetchingCurriculum(false);
  };

  const toggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter(t => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const addManualTopic = () => {
    const val = topicInput.trim();
    if (val && !selectedTopics.includes(val)) {
      setSelectedTopics([...selectedTopics, val]);
      setTopicInput('');
    }
  };

  const handleGenerate = async () => {
    if (selectedTopics.length === 0) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await GeminiService.generateQuiz(level, subject, selectedTopics, isInternational, numQuestions);
      if (data && data.questions && data.questions.length > 0) {
        setQuiz(data);
        setStep('PLAY');
        resetGame();
      } else {
        setError(isRTL ? "عذراً، المحرك مشغول حالياً. يرجى المحاولة بعد قليل." : "Le moteur est occupé. Veuillez réessayer dans quelques instants.");
      }
    } catch (e: any) {
      setError(isRTL ? "حدث خطأ في الاتصال. تأكد من جودة الإنترنت." : "Erreur de connexion. Vérifiez votre réseau.");
    } finally {
      setIsLoading(false);
    }
  };

  const resetGame = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setShowExplanation(false);
    setGameFinished(false);
    setVideoUrl(null);
    stopAllAudio();
  };

  const handleOptionClick = (index: number) => {
    if (selectedOption !== null) return;
    const isCorrect = index === quiz!.questions[currentQuestionIndex].correctIndex;
    setSelectedOption(index);
    if (isCorrect) setScore(prev => prev + 1);
    
    setShowExplanation(true);
    playFeedbackAudio(isCorrect);
  };

  const nextQuestion = () => {
    stopAllAudio();
    if (currentQuestionIndex < quiz!.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
      setVideoUrl(null);
    } else {
      setGameFinished(true);
    }
  };

  const handleGenerateVideoExplanation = async () => {
    if (!quiz || isGeneratingVideo) return;
    setIsGeneratingVideo(true);
    setVideoStatus(isRTL ? 'استخدم زر "درس تفاعلي (فيديو)" داخل صفحة دروس المنهاج لعرض فيديو تعليمي تفاعلي فوري.' : 'Utilisez "Leçon Vidéo Interactive" dans le module Leçons pour une vidéo instantanée.');
    setIsGeneratingVideo(false);
  };

  const getDir = () => {
    if (step === 'PLAY' && isInternational) return 'ltr';
    return isRTL ? 'rtl' : 'ltr';
  };

  return (
    <div className={`h-full overflow-y-auto p-6 md:p-10 bg-slate-950 custom-scrollbar pb-32 ${isRTL ? 'text-right' : 'text-left'}`} dir={getDir()}>
      <div className="max-w-4xl mx-auto space-y-12">
        
        <AnimatePresence mode="wait">
          {step === 'FORM' ? (
            <motion.div 
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-12"
            >
              <header className="flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="text-center md:text-right space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-600/10 border border-indigo-500/20 rounded-full text-indigo-400 text-[10px] font-black uppercase tracking-widest">
                    <Zap size={12} />
                    Interactive Learning
                  </div>
                  <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-tight">مولد الكويز التفاعلي <span className="text-indigo-500">⚡</span></h2>
                  <p className="text-slate-500 font-bold text-lg">حول عدة دروس إلى لعبة تعليمية ناطقة وممتعة باستخدام الذكاء الاصطناعي.</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur-md border border-white/5 p-4 rounded-3xl flex items-center gap-5 shadow-xl">
                   <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">القراءة التلقائية</div>
                   <button 
                    onClick={() => setAutoPlayAudio(!autoPlayAudio)}
                    className={`w-14 h-7 rounded-full transition-all relative ${autoPlayAudio ? 'bg-indigo-600' : 'bg-slate-700'}`}
                   >
                     <motion.div 
                      animate={{ x: autoPlayAudio ? (isRTL ? -28 : 28) : 0 }}
                      className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-lg"
                     />
                   </button>
                </div>
              </header>

              <div className="glass-panel p-10 md:p-12 rounded-[50px] border-indigo-500/20 bg-indigo-600/5 space-y-10 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-[60px] rounded-full"></div>
                
                <div className="flex justify-center mb-6">
                  <div className="flex bg-slate-900 border border-white/5 p-1.5 rounded-2xl shadow-inner relative">
                    <button onClick={() => { setIsInternational(false); setSuggestedLessons(getFlatLessons(level, subject, false)); }} className={`px-8 py-3 rounded-xl text-xs font-black transition-all z-10 ${!isInternational ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>مسار عادي 🇲🇦</button>
                    <button onClick={() => { setIsInternational(true); setSuggestedLessons(getFlatLessons(level, subject, true)); }} className={`px-8 py-3 rounded-xl text-xs font-black transition-all z-10 ${isInternational ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>BIOF 🌐</button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] pr-4 flex items-center gap-2">
                      <GraduationCap size={14} className="text-indigo-500" /> المستوى الدراسي
                    </label>
                    <select
                      value={level}
                      onChange={(e) => {
                        const newLvl = e.target.value;
                        setLevel(newLvl);
                        const subs = getSubjectsForLevel(newLvl);
                        const nextSub = subs.find(s => s.name === subject)?.name || subs[0]?.name || subject;
                        setSubject(nextSub);
                        setSuggestedLessons(getFlatLessons(newLvl, nextSub, isInternational));
                      }}
                      className="w-full bg-slate-900/80 border border-white/5 rounded-2xl px-6 py-4 text-white font-black outline-none focus:border-indigo-500 transition-all shadow-inner"
                    >
                      {CURRICULUM_SECTIONS.flatMap(s => s.levels).map(l => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] pr-4 flex items-center gap-2">
                      <BookOpen size={14} className="text-indigo-500" /> المادة
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => {
                        const newSub = e.target.value;
                        setSubject(newSub);
                        setSuggestedLessons(getFlatLessons(level, newSub, isInternational));
                      }}
                      className="w-full bg-slate-900/80 border border-white/5 rounded-2xl px-6 py-4 text-white font-black outline-none focus:border-indigo-500 transition-all shadow-inner"
                    >
                      {getSubjectsForLevel(level).map(s => (
                        <option key={s.name} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] pr-4 flex items-center gap-2">
                      <ListChecks size={14} className="text-indigo-500" /> عناوين الدروس
                    </label>
                    <div className="flex gap-4">
                      <input 
                        type="text" 
                        placeholder={isInternational ? "Ex: Théorème de Thalès..." : "مثال: مبرهنة طاليس..."} 
                        value={topicInput} 
                        onChange={(e) => setTopicInput(e.target.value)} 
                        onKeyDown={(e) => e.key === 'Enter' && addManualTopic()}
                        className="flex-1 bg-slate-900/80 border border-white/5 rounded-[28px] px-8 py-5 text-white font-black outline-none focus:border-indigo-500 text-xl shadow-inner placeholder:text-slate-700" 
                      />
                      <button onClick={addManualTopic} className="w-20 bg-indigo-600 text-white rounded-[28px] shadow-2xl shadow-indigo-600/40 hover:bg-indigo-500 transition-all active:scale-95 flex items-center justify-center">
                         <Plus size={32} />
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {selectedTopics.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="flex flex-wrap gap-3 p-6 bg-slate-900/30 rounded-[32px] border border-white/5 shadow-inner"
                      >
                        {selectedTopics.map((t, idx) => (
                          <motion.div 
                            key={idx} 
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex items-center gap-3 bg-indigo-600/10 text-indigo-300 border border-indigo-500/20 px-5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest"
                          >
                            {t}
                            <button onClick={() => toggleTopic(t)} className="text-rose-500 hover:text-rose-400 transition-colors">
                               <XCircle size={16} />
                            </button>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button onClick={handleFetchCurriculum} disabled={isFetchingCurriculum} className="w-full py-5 bg-slate-900 border border-white/5 rounded-[28px] text-[11px] font-black text-indigo-400 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all flex items-center justify-center gap-4 shadow-xl">
                    {isFetchingCurriculum ? <Loader2 className="animate-spin" size={20} /> : <Globe size={20} />}
                    استيراد الدروس من المنهاج الرسمي 🌐
                  </button>
                  
                  <AnimatePresence>
                    {suggestedLessons.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="flex flex-wrap gap-3 justify-center max-h-60 overflow-y-auto custom-scrollbar p-4 bg-slate-950/50 rounded-[32px] border border-white/5"
                      >
                        {suggestedLessons.map((l, i) => (
                          <motion.button 
                            key={i} 
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.02 }}
                            onClick={() => toggleTopic(l)} 
                            className={`px-5 py-2.5 rounded-2xl text-[11px] font-black border transition-all ${selectedTopics.includes(l) ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-slate-800 border-white/5 text-slate-400 hover:border-indigo-500/50 hover:text-white'}`}
                          >
                            {l} {selectedTopics.includes(l) ? '✓' : '+'}
                          </motion.button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="space-y-8 bg-slate-900/80 p-10 rounded-[48px] border border-white/5 shadow-inner">
                  <div className="flex justify-between items-center">
                     <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em]">عدد الأسئلة</label>
                     <span className="bg-indigo-600 text-white px-6 py-2 rounded-2xl font-black text-2xl shadow-xl">{numQuestions}</span>
                  </div>
                  <input 
                    type="range" min="5" max="30" step="1" 
                    value={numQuestions} onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                    className="w-full h-4 bg-slate-800 rounded-full appearance-none cursor-pointer accent-indigo-500 shadow-inner"
                  />
                </div>

                <button 
                  onClick={handleGenerate} 
                  disabled={isLoading || selectedTopics.length === 0} 
                  className="w-full py-7 bg-indigo-600 text-white rounded-[32px] font-black text-2xl shadow-2xl shadow-indigo-600/40 hover:bg-indigo-500 transition-all flex items-center justify-center gap-5 disabled:opacity-50 active:scale-95 group"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={32} /> : <Zap size={32} className="group-hover:animate-pulse" />}
                  توليد الكويز الناطق بالذكاء الاصطناعي
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="play"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-10"
            >
              {!gameFinished ? (
                <div className="space-y-10">
                  <div className={`flex flex-col md:flex-row justify-between items-center bg-slate-900/50 backdrop-blur-xl p-8 rounded-[40px] border border-white/5 shadow-2xl gap-6 ${isInternational ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                     <div className={`flex items-center gap-6 ${isInternational ? 'text-left' : 'text-right'}`}>
                       <div className="w-16 h-16 bg-indigo-600/20 rounded-3xl flex items-center justify-center text-indigo-500 shadow-inner">
                          <Sparkles size={32} />
                       </div>
                       <div>
                         <p className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.3em] flex items-center gap-3">
                           {isInternational ? `Question ${currentQuestionIndex + 1} / ${quiz?.questions.length}` : `السؤال ${currentQuestionIndex + 1} من ${quiz?.questions.length}`}
                           <button onClick={playQuestionAudio} className={`w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center hover:bg-indigo-600 transition-all shadow-lg ${isReadingQuestion ? 'text-white animate-pulse' : 'text-slate-500'}`}>
                              {isReadingQuestion ? <Volume2 size={20} /> : <Play size={20} />}
                           </button>
                         </p>
                         <h3 className="text-2xl font-black text-white mt-1">{quiz?.title}</h3>
                       </div>
                     </div>
                     <div className="bg-indigo-600 px-8 py-4 rounded-[24px] text-white font-black text-2xl shadow-2xl shadow-indigo-600/30 border border-white/10">
                       {score} <span className="text-sm opacity-60 uppercase tracking-widest">{isInternational ? 'Pts' : 'نقاط'}</span>
                     </div>
                  </div>

                  <div className="glass-panel p-12 md:p-16 rounded-[60px] border-white/5 shadow-2xl space-y-12 relative overflow-hidden backdrop-blur-2xl">
                    <div className="absolute top-0 left-0 w-full h-2 bg-slate-800/50">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${((currentQuestionIndex) / (quiz?.questions.length || 1)) * 100}%` }}
                        className="h-full bg-gradient-to-r from-indigo-600 to-violet-500 shadow-[0_0_20px_rgba(79,70,229,0.5)]"
                       />
                    </div>

                    <h2 className={`text-3xl md:text-4xl font-black text-white leading-tight ${isInternational ? 'text-left' : 'text-center'}`}>
                      {quiz?.questions[currentQuestionIndex].question}
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {quiz?.questions[currentQuestionIndex].options.map((option, idx) => (
                        <motion.button
                          key={idx}
                          whileHover={{ scale: selectedOption === null ? 1.02 : 1 }}
                          whileTap={{ scale: selectedOption === null ? 0.98 : 1 }}
                          onClick={() => handleOptionClick(idx)}
                          disabled={selectedOption !== null}
                          className={`p-8 rounded-[32px] font-black transition-all border-2 flex items-center justify-between shadow-xl ${isInternational ? 'text-left' : 'text-right'} ${
                            selectedOption === null 
                              ? 'bg-slate-900/50 border-white/5 hover:border-indigo-500 hover:bg-indigo-500/10 text-slate-300' 
                              : idx === quiz?.questions[currentQuestionIndex].correctIndex
                                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500 shadow-emerald-500/20'
                                : selectedOption === idx
                                  ? 'bg-rose-500/10 border-rose-500 text-rose-500 shadow-rose-500/20'
                                  : 'bg-slate-900/30 border-white/5 opacity-40'
                          }`}
                        >
                          <span className="text-xl">{option}</span>
                          {selectedOption !== null && idx === quiz?.questions[currentQuestionIndex].correctIndex && <CheckCircle2 className="text-emerald-500" size={28} />}
                          {selectedOption === idx && idx !== quiz?.questions[currentQuestionIndex].correctIndex && <XCircleIcon className="text-rose-500" size={28} />}
                        </motion.button>
                      ))}
                    </div>

                    <AnimatePresence>
                      {showExplanation && (
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-10 bg-slate-950/50 border border-white/5 rounded-[48px] space-y-10 shadow-inner relative overflow-hidden"
                        >
                           <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-[40px] rounded-full"></div>
                           
                           <div className="space-y-6 relative z-10">
                              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                 <p className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.4em]">
                                   {isInternational ? 'Pedagogical Explanation' : 'التفسير البيداغوجي المفسر'}
                                 </p>
                                 <button 
                                   onClick={playExplanationAudio}
                                   className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg ${isReadingExplanation ? 'bg-indigo-600 text-white animate-bounce' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                                 >
                                   {isReadingExplanation ? <Volume2 size={24} /> : <Headphones size={24} />}
                                 </button>
                              </div>
                              <p className="text-slate-300 leading-relaxed text-lg italic border-r-4 border-indigo-500 pr-6 py-2 font-medium">{quiz?.questions[currentQuestionIndex].explanation}</p>
                           </div>

                           <div className="flex flex-col md:flex-row gap-6 relative z-10">
                              {!videoUrl && !isGeneratingVideo ? (
                                 <motion.button 
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleGenerateVideoExplanation}
                                    className="flex-1 py-5 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-[28px] font-black text-sm hover:bg-amber-500 hover:text-slate-950 transition-all flex items-center justify-center gap-4 shadow-xl"
                                 >
                                   <Clapperboard size={20} /> {isInternational ? 'View Video Explanation' : 'مشاهدة شرح فيديو ذكي'}
                                 </motion.button>
                              ) : isGeneratingVideo ? (
                                 <div className="flex-1 p-6 border-2 border-dashed border-amber-500/20 rounded-[28px] text-center space-y-3 bg-amber-500/5">
                                    <Loader2 className="animate-spin text-amber-500 mx-auto" size={24} />
                                    <p className="text-[11px] text-amber-500 font-black uppercase tracking-widest">{videoStatus}</p>
                                 </div>
                              ) : videoUrl && (
                                 <motion.div 
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="flex-1 space-y-4"
                                 >
                                    <video src={videoUrl} controls className="w-full aspect-video rounded-[32px] border-4 border-white/5 shadow-2xl" />
                                 </motion.div>
                              )}
                              <motion.button 
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={nextQuestion} 
                                className="flex-1 py-5 bg-white text-slate-950 rounded-[28px] font-black text-xl shadow-2xl hover:bg-slate-100 transition-all flex items-center justify-center gap-4"
                              >
                                 {currentQuestionIndex === quiz!.questions.length - 1 ? (isInternational ? 'Finish Quiz' : 'إنهاء الكويز') : (isInternational ? 'Next Question' : 'السؤال التالي')}
                                 {isInternational ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
                              </motion.button>
                           </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-panel p-20 rounded-[80px] border-white/5 text-center space-y-12 shadow-2xl relative overflow-hidden backdrop-blur-3xl"
                >
                   <div className="absolute inset-0 bg-indigo-600/5 opacity-20"></div>
                   <motion.div 
                    animate={{ rotate: [0, 10, -10, 0], y: [0, -20, 0] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                    className="w-32 h-32 bg-amber-500 text-slate-950 rounded-[40px] flex items-center justify-center mx-auto text-6xl shadow-2xl shadow-amber-500/40 relative z-10"
                   >
                     <Trophy size={64} />
                   </motion.div>
                   <div className="space-y-4 relative z-10">
                     <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter">{isInternational ? 'Brilliant!' : 'أداء رائع!'}</h2>
                     <p className="text-slate-400 text-xl font-bold">{isInternational ? 'You mastered the curriculum.' : 'لقد أتقنت دروس المنهاج بجدارة واستحقاق.'}</p>
                   </div>
                   <div className="text-8xl md:text-9xl font-black text-white relative z-10 tracking-tighter">
                     {score} <span className="text-4xl text-slate-700">/ {quiz?.questions.length}</span>
                   </div>
                   <div className="flex flex-col md:flex-row gap-6 relative z-10">
                     <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={resetGame} 
                      className="flex-1 py-6 bg-indigo-600 text-white rounded-[32px] font-black text-2xl shadow-2xl shadow-indigo-600/40 hover:bg-indigo-500 transition-all"
                     >
                        {isInternational ? 'Retake Quiz' : 'إعادة التحدي'}
                     </motion.button>
                     <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setStep('FORM')} 
                      className="flex-1 py-6 bg-slate-800 text-slate-400 rounded-[32px] font-black text-2xl border border-white/5 hover:bg-slate-700 hover:text-white transition-all shadow-xl"
                     >
                        {isInternational ? 'Choose New Topics' : 'تغيير الدروس'}
                     </motion.button>
                   </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default QuizModule;

