import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { GeminiService, audioUtils } from '../services/geminiService';
import { Language } from '../types';
import {
  CURRICULUM_SECTIONS,
  CurriculumSection,
  CURRENT_ACADEMIC_YEAR,
  getSubjectsForLevel,
  getLessonGroups,
  LessonGroup,
} from '../data/moroccanCurriculum';

interface LessonsExplorerProps {
  lang: Language;
  onSelectLesson: (level: string, subject: string, lesson: string) => void;
  onStartQuiz?: (level: string, subject: string, lesson: string) => void;
  onStartVideoLesson?: (level: string, subject: string, lesson: string, isBiof?: boolean) => void;
}

const FRENCH_SYSTEM_SUBJECTS = ['اللغة الفرنسية', 'اللغة الإنجليزية'];

const LessonsExplorer: React.FC<LessonsExplorerProps> = ({
  lang,
  onSelectLesson,
  onStartQuiz,
  onStartVideoLesson,
}) => {
  const isRTL = lang === 'ar';
  const [currentStage, setCurrentStage] = useState<'SECTIONS' | 'LEVELS' | 'SUBJECTS' | 'LESSONS' | 'WHITEBOARD' | 'SUMMARY'>('SECTIONS');
  const [selectedSection, setSelectedSection] = useState<CurriculumSection | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedLessonTitle, setSelectedLessonTitle] = useState<string>('');
  const [isInternational, setIsInternational] = useState(false);
  const [lessonGroups, setLessonGroups] = useState<LessonGroup[]>([]);
  const [lessonFilter, setLessonFilter] = useState('');

  const [slides, setSlides] = useState<string[]>([]);
  const [summaryContent, setSummaryContent] = useState<string>('');
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isExplaining, setIsExplaining] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    if (selectedLevel && selectedSubject) {
      const groups = getLessonGroups(selectedLevel, selectedSubject, isInternational);
      setLessonGroups(groups);
    }
  }, [selectedLevel, selectedSubject, isInternational]);

  useEffect(() => {
    if (currentStage === 'WHITEBOARD' && slides.length > 0 && !isExplaining) {
      const timer = setTimeout(() => {
        playSlideAudio();
      }, 1000);
      return () => {
        clearTimeout(timer);
        stopAudio();
      };
    }
  }, [currentSlideIndex, slides, currentStage]);

  const parseToSlides = (text: string): string[] => {
    const parts = text.split(/(?=#{1,3}\s|\n\d+\.\s|\n-\s)/g).filter((p) => p.trim().length > 15);
    return parts.length > 0 ? parts : [text];
  };

  const handleLevelClick = (level: string) => {
    setSelectedLevel(level);
    setCurrentStage('SUBJECTS');
  };

  const handleSubjectClick = (subName: string, defaultBiof?: boolean) => {
    setSelectedSubject(subName);
    const shouldBeBiof = Boolean(defaultBiof) || FRENCH_SYSTEM_SUBJECTS.includes(subName) || isInternational;
    setIsInternational(shouldBeBiof);
    setLessonFilter('');
    setLessonGroups(getLessonGroups(selectedLevel, subName, shouldBeBiof));
    setCurrentStage('LESSONS');
  };

  const handleOpenWhiteboard = async (lesson: string) => {
    setSelectedLessonTitle(lesson);
    setCurrentStage('WHITEBOARD');
    setCurrentSlideIndex(0);
    setSlides([]);
    stopAudio();

    const cachedLesson = GeminiService.getCachedLesson(selectedLevel, selectedSubject, lesson);
    if (cachedLesson) {
      setSlides(parseToSlides(cachedLesson.content));
      setIsExplaining(false);
      return;
    }

    setIsExplaining(true);
    try {
      const biof = isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject);
      const res = await GeminiService.generateLessonExplanation(selectedLevel, selectedSubject, lesson, biof);
      if (res) {
        setSlides(parseToSlides(res));
        GeminiService.saveLessonToCache(selectedLevel, selectedSubject, lesson, res, null);
      }
    } finally {
      setIsExplaining(false);
    }
  };

  const handleOpenSummary = async (lesson: string) => {
    setSelectedLessonTitle(lesson);
    setCurrentStage('SUMMARY');
    setSummaryContent('');
    setIsExplaining(true);
    try {
      const biof = isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject);
      const res = await GeminiService.generateLessonSummary(selectedLevel, selectedSubject, lesson, biof);
      if (res) setSummaryContent(res);
    } finally {
      setIsExplaining(false);
    }
  };

  const playSlideAudio = async () => {
    if (!slides[currentSlideIndex] || isSpeaking) return;
    setIsSpeaking(true);
    try {
      const cleanText = slides[currentSlideIndex]
        .replace(/[*#$|]/g, '')
        .replace(/\[.*?\]/g, '')
        .substring(0, 800);

      const base64 = await GeminiService.generateSpeech(cleanText);
      if (base64) {
        if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const ctx = audioCtxRef.current;
        const buffer = await audioUtils.decodeAudioData(audioUtils.decode(base64), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => setIsSpeaking(false);
        source.start();
        audioSourceRef.current = source;
      } else {
        audioUtils.speakWithBrowserTTS(cleanText, {
          onEnd: () => setIsSpeaking(false),
        });
      }
    } catch {
      setIsSpeaking(false);
    }
  };

  const stopAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch {
        // ignore
      }
      audioSourceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const nextSlide = () => {
    if (currentSlideIndex < slides.length - 1) {
      stopAudio();
      setCurrentSlideIndex((prev) => prev + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlideIndex > 0) {
      stopAudio();
      setCurrentSlideIndex((prev) => prev - 1);
    }
  };

  const goBackStage = () => {
    stopAudio();
    if (currentStage === 'WHITEBOARD' || currentStage === 'SUMMARY') {
      setCurrentStage('LESSONS');
    } else if (currentStage === 'LESSONS') {
      setCurrentStage('SUBJECTS');
    } else if (currentStage === 'SUBJECTS') {
      setCurrentStage('LEVELS');
    } else if (currentStage === 'LEVELS') {
      setCurrentStage('SECTIONS');
      setSelectedSection(null);
    }
  };

  const getWhiteboardDir = () => (isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'ltr' : 'rtl';
  const getTextAlignment = () => (isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'text-left' : 'text-right';
  const getSlideCounterLabel = () => (isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'Diapositive' : 'شريحة';

  const subjectsForCurrentLevel = selectedLevel
    ? getSubjectsForLevel(selectedLevel)
    : selectedSection
      ? getSubjectsForLevel(selectedSection.levels[0])
      : [];

  return (
    <div className="h-full bg-slate-950 text-right overflow-hidden" dir={isRTL ? 'rtl' : 'ltr'}>
      {currentStage !== 'WHITEBOARD' && currentStage !== 'SUMMARY' && (
        <div className="h-full overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-10 pb-32">
            <header className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className={`text-center ${isRTL ? 'md:text-right' : 'md:text-left'}`}>
                <h2 className="text-3xl md:text-4xl font-black text-white tracking-tighter">
                  {isRTL ? 'دروس المنهاج الوطني التفاعلية 🎬' : 'Leçons & Vidéos Interactives 🎬'}
                </h2>
                <p className="text-slate-400 font-bold mt-2">
                  {isRTL
                    ? `جميع الدروس الرسمية جاهزة فوراً بدون انتظار (${CURRENT_ACADEMIC_YEAR}): فيديو تفاعلي، ملخص، جذاذة، وكويز.`
                    : `Tous les cours officiels prêts instantanément (${CURRENT_ACADEMIC_YEAR}) : Vidéo interactive, résumé, fiche et quiz.`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
                  <button
                    onClick={() => setIsInternational(false)}
                    className={`px-4 py-2 text-[11px] font-black rounded-lg transition-all ${!isInternational ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}
                  >
                    عربي
                  </button>
                  <button
                    onClick={() => setIsInternational(true)}
                    className={`px-4 py-2 text-[11px] font-black rounded-lg transition-all ${isInternational ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}
                  >
                    BIOF
                  </button>
                </div>
                {currentStage !== 'SECTIONS' && (
                  <button
                    onClick={goBackStage}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black transition-colors"
                  >
                    {isRTL ? 'رجوع' : 'Retour'}
                  </button>
                )}
              </div>
            </header>

            {currentStage === 'SECTIONS' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in zoom-in-95">
                {CURRICULUM_SECTIONS.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setSelectedSection(s);
                      setCurrentStage('LEVELS');
                    }}
                    className="group glass-panel p-10 rounded-[40px] border-slate-800 hover:border-indigo-500/50 cursor-pointer text-center space-y-6 relative overflow-hidden transition-all hover:scale-[1.02]"
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${s.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                    <div className={`w-20 h-20 mx-auto rounded-[28px] bg-gradient-to-br ${s.color} flex items-center justify-center text-white text-3xl shadow-2xl`}>
                      <i className={`fa-solid ${s.icon}`}></i>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">{isRTL ? s.name : s.nameFr}</h3>
                      <p className="text-xs text-slate-400 font-bold mt-2">
                        {s.levels.length} {isRTL ? 'مستويات دراسية' : 'niveaux'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentStage === 'LEVELS' && selectedSection && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4">
                {selectedSection.levels.map((l) => (
                  <div
                    key={l}
                    onClick={() => handleLevelClick(l)}
                    className="glass-panel p-8 rounded-[30px] border-slate-800 hover:border-indigo-500/50 cursor-pointer group flex items-center justify-between transition-all"
                  >
                    <span className="font-black text-white text-lg">{l}</span>
                    <i className={`fa-solid ${isRTL ? 'fa-chevron-left' : 'fa-chevron-right'} text-slate-600 group-hover:text-indigo-500`}></i>
                  </div>
                ))}
              </div>
            )}

            {currentStage === 'SUBJECTS' && selectedSection && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-in slide-in-from-right-4">
                {subjectsForCurrentLevel.map((sub) => {
                  const lessonsCount = getLessonGroups(selectedLevel, sub.name, isInternational || Boolean(sub.defaultBiof)).reduce((acc, g) => acc + g.lessons.length, 0);
                  return (
                    <div
                      key={sub.name}
                      onClick={() => handleSubjectClick(sub.name, sub.defaultBiof)}
                      className="glass-panel p-8 rounded-[36px] border-slate-800 hover:border-indigo-500/40 cursor-pointer text-center space-y-4 group relative overflow-hidden transition-all"
                    >
                      <div className={`w-14 h-14 mx-auto rounded-2xl ${sub.color} flex items-center justify-center text-white text-2xl group-hover:scale-110 transition-transform`}>
                        <i className={`fa-solid ${sub.icon}`}></i>
                      </div>
                      <div>
                        <span className="block font-black text-white text-sm">
                          {isRTL ? sub.name : sub.nameFr}
                        </span>
                        <span className="block text-[11px] text-emerald-400 font-bold mt-1">
                          {lessonsCount} {isRTL ? 'درس جاهز' : 'leçons prêtes'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {currentStage === 'LESSONS' && (
              <div className="space-y-8 animate-in slide-in-from-left-6">
                <div className="glass-panel p-6 md:p-8 rounded-[32px] border-slate-800 bg-slate-900/50 flex flex-col md:flex-row justify-between items-center gap-4 shadow-2xl">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-indigo-600/20 text-indigo-400 rounded-2xl flex items-center justify-center text-xl border border-indigo-500/10">
                      <i className="fa-solid fa-list-check"></i>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">
                        {selectedSubject} - {selectedLevel}
                      </h3>
                      <p className="text-slate-400 text-xs font-bold mt-1">
                        {isInternational ? 'Parcours International (BIOF)' : `المنهاج الوطني ${CURRENT_ACADEMIC_YEAR}`}
                      </p>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={lessonFilter}
                    onChange={(e) => setLessonFilter(e.target.value)}
                    placeholder={isRTL ? 'تصفية الدروس...' : 'Filtrer les leçons...'}
                    className="w-full md:w-72 bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-sm text-white font-bold outline-none focus:border-indigo-500"
                  />
                </div>

                {lessonGroups.map((group, gIdx) => {
                  const visibleLessons = group.lessons.filter((l) =>
                    !lessonFilter.trim() || l.toLowerCase().includes(lessonFilter.toLowerCase())
                  );
                  if (visibleLessons.length === 0) return null;

                  return (
                    <div key={gIdx} className="space-y-4">
                      <div className="flex items-center gap-3 px-2">
                        <h4 className="text-base font-black text-indigo-400">
                          {isInternational ? group.semesterFr : group.semester}
                        </h4>
                        <span className="text-xs text-slate-500 font-bold">
                          ({visibleLessons.length})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {visibleLessons.map((lesson, i) => {
                          const isSaved = GeminiService.isLessonSaved(selectedLevel, selectedSubject, lesson);
                          const biofActive = isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject);

                          return (
                            <div
                              key={i}
                              className="glass-panel p-6 rounded-[32px] border-slate-800 flex flex-col justify-between bg-slate-900/50 hover:bg-slate-900/80 hover:border-indigo-500/30 transition-all h-full"
                            >
                              <div className="flex justify-between items-start gap-3">
                                <p className="font-black leading-snug text-slate-100 text-sm flex-1">
                                  {lesson}
                                </p>
                                {isSaved && (
                                  <i className="fa-solid fa-circle-check text-emerald-500 text-sm shrink-0"></i>
                                )}
                              </div>

                              <div className="mt-6 space-y-2">
                                <button
                                  onClick={() =>
                                    onStartVideoLesson
                                      ? onStartVideoLesson(selectedLevel, selectedSubject, lesson, biofActive)
                                      : handleOpenWhiteboard(lesson)
                                  }
                                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-2xl text-xs font-black shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
                                >
                                  <i className="fa-solid fa-clapperboard"></i>
                                  {isRTL ? 'درس تفاعلي (فيديو)' : 'Leçon Vidéo Interactive'}
                                </button>

                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    onClick={() => handleOpenSummary(lesson)}
                                    className="py-2.5 bg-emerald-600/15 text-emerald-400 border border-emerald-500/20 rounded-xl text-[11px] font-black hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center gap-1.5"
                                  >
                                    <i className="fa-solid fa-file-lines"></i>
                                    {isRTL ? 'ملخص' : 'Résumé'}
                                  </button>
                                  <button
                                    onClick={() => handleOpenWhiteboard(lesson)}
                                    className="py-2.5 bg-slate-800 text-slate-200 rounded-xl text-[11px] font-black hover:bg-slate-700 transition-all flex items-center justify-center gap-1.5"
                                  >
                                    <i className="fa-solid fa-person-chalkboard"></i>
                                    {isRTL ? 'شرائح' : 'Slides'}
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    onClick={() => onSelectLesson(selectedLevel, selectedSubject, lesson)}
                                    className="py-2.5 bg-amber-500/15 text-amber-400 border border-amber-500/20 rounded-xl text-[11px] font-black hover:bg-amber-500 hover:text-slate-950 transition-all flex items-center justify-center gap-1.5"
                                  >
                                    <i className="fa-solid fa-file-invoice"></i>
                                    {isRTL ? 'جذاذة' : 'Fiche'}
                                  </button>
                                  <button
                                    onClick={() => onStartQuiz && onStartQuiz(selectedLevel, selectedSubject, lesson)}
                                    className="py-2.5 bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 rounded-xl text-[11px] font-black hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-1.5"
                                  >
                                    <i className="fa-solid fa-bolt"></i>
                                    {isRTL ? 'كويز' : 'Quiz'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {currentStage === 'WHITEBOARD' && (
        <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col animate-in fade-in duration-500" dir={getWhiteboardDir()}>
          <div className="h-16 bg-slate-900/95 border-b border-white/10 flex items-center justify-between px-8 backdrop-blur-2xl">
            <div className="flex items-center gap-6">
              <button onClick={goBackStage} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white hover:bg-rose-600 transition-all border border-white/5">
                <i className="fa-solid fa-xmark"></i>
              </button>
              <div className="hidden md:block">
                <h3 className={`text-white font-black text-xs ${getTextAlignment()}`}>{selectedLessonTitle}</h3>
                <div className={`flex items-center gap-2 mt-0.5 ${(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'flex-row' : 'flex-row-reverse'}`}>
                  <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">
                    {getSlideCounterLabel()} {currentSlideIndex + 1} / {slides.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-white/5">
                <button
                  onClick={playSlideAudio}
                  disabled={isSpeaking}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-white transition-all ${isSpeaking ? 'bg-slate-700 opacity-50' : 'bg-emerald-600 hover:bg-emerald-500 shadow-lg'}`}
                >
                  <i className="fa-solid fa-play text-[10px]"></i>
                </button>
                <button
                  onClick={stopAudio}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-white transition-all ${(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'ml-1' : 'mr-1'} ${!isSpeaking ? 'bg-slate-700 opacity-50' : 'bg-rose-600 hover:bg-rose-500 shadow-lg'}`}
                >
                  <i className="fa-solid fa-stop text-[10px]"></i>
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-900/40 relative overflow-hidden">
            {isExplaining ? (
              <div className="flex flex-col items-center space-y-6">
                <div className="w-16 h-16 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                <p className="text-white font-black text-lg">
                  {(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'Préparation en cours...' : 'جاري تحضير الشرائح...'}
                </p>
              </div>
            ) : slides.length > 0 ? (
              <div className="w-full max-w-5xl aspect-[16/9] bg-white rounded-[40px] shadow-[0_50px_100px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col md:flex-row border-[6px] border-white relative group">
                <div className={`w-full md:w-1/4 bg-slate-50 flex flex-col p-8 relative overflow-hidden ${(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'border-r' : 'border-l'} border-slate-100`}>
                  <div className="flex-1 rounded-[25px] bg-slate-200 border border-slate-200 flex items-center justify-center overflow-hidden">
                    <div className="flex flex-col items-center gap-4 text-slate-400">
                      <i className="fa-solid fa-chalkboard text-4xl"></i>
                    </div>
                  </div>
                  <div className={`mt-6 space-y-1 ${getTextAlignment()}`}>
                    <p className="text-[10px] font-black text-indigo-600 uppercase">PROF MAROC AI</p>
                    <p className="text-xs font-bold text-slate-500">{selectedSubject}</p>
                  </div>
                </div>

                <div className="flex-1 p-12 lg:p-16 flex flex-col justify-center relative bg-white overflow-y-auto custom-scrollbar-white" dir={getWhiteboardDir()}>
                  <div className={`prose prose-xl max-w-none text-slate-900 font-medium leading-relaxed whiteboard-content ${getTextAlignment()}`}>
                    <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>
                      {slides[currentSlideIndex]}
                    </ReactMarkdown>
                  </div>
                </div>

                <button
                  onClick={(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? prevSlide : nextSlide}
                  disabled={(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? currentSlideIndex === 0 : currentSlideIndex === slides.length - 1}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-slate-900/80 text-white opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center shadow-xl hover:scale-110 disabled:hidden"
                >
                  <i className={`fa-solid ${(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'fa-chevron-left' : 'fa-chevron-right'}`}></i>
                </button>
                <button
                  onClick={(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? nextSlide : prevSlide}
                  disabled={(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? currentSlideIndex === slides.length - 1 : currentSlideIndex === 0}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-slate-900/80 text-white opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center shadow-xl hover:scale-110 disabled:hidden"
                >
                  <i className={`fa-solid ${(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
                </button>
              </div>
            ) : null}
          </div>

          <div className="h-2 bg-slate-900">
            <div
              className="h-full bg-indigo-600 transition-all duration-700"
              style={{ width: `${slides.length ? ((currentSlideIndex + 1) / slides.length) * 100 : 0}%` }}
            ></div>
          </div>
        </div>
      )}

      {currentStage === 'SUMMARY' && (
        <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col animate-in fade-in duration-500" dir={getWhiteboardDir()}>
          <div className="h-16 bg-slate-900/95 border-b border-white/10 flex items-center justify-between px-8 backdrop-blur-2xl">
            <div className="flex items-center gap-4">
              <button onClick={goBackStage} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white hover:bg-rose-600 transition-all border border-white/5">
                <i className="fa-solid fa-xmark"></i>
              </button>
              <div>
                <h3 className="text-white font-black text-sm">{selectedLessonTitle}</h3>
                <span className="text-[11px] text-emerald-400 font-bold">{selectedLevel} · {selectedSubject}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {onStartVideoLesson && (
                <button
                  onClick={() => onStartVideoLesson(selectedLevel, selectedSubject, selectedLessonTitle, isInternational)}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-black"
                >
                  {isRTL ? 'مشاهدة كفيديو تفاعلي 🎬' : 'Voir en vidéo 🎬'}
                </button>
              )}
              <button
                onClick={() => {
                  const blob = new Blob([summaryContent], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `Resume_${selectedLessonTitle}.md`;
                  a.click();
                }}
                disabled={!summaryContent}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black shadow-lg disabled:opacity-40"
              >
                {isRTL ? 'تحميل الملخص' : 'Télécharger'}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 md:p-12 bg-slate-900/40 relative">
            <div className="max-w-4xl mx-auto glass-panel p-8 md:p-12 rounded-[40px] border-slate-800 bg-white/5 shadow-2xl">
              {isExplaining ? (
                <div className="flex flex-col items-center py-20">
                  <div className="w-12 h-12 border-4 border-emerald-500/10 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
                  <p className="text-white font-black">{isRTL ? 'جاري تلخيص الدرس بذكاء...' : 'Génération du résumé...'}</p>
                </div>
              ) : (
                <div className={`prose prose-invert max-w-none text-slate-200 leading-relaxed ${getTextAlignment()}`}>
                  <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>
                    {summaryContent}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LessonsExplorer;
