import React, { useState, useRef, useEffect, useMemo } from 'react';
import { GeminiService, audioUtils } from '../services/geminiService';
import { Language } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Sparkles,
  Save,
  Loader2,
  CheckCircle2,
  ChevronDown,
  BookText,
  Mic,
  Printer,
  Copy,
  FileCheck,
  Film,
  FileText,
} from 'lucide-react';
import {
  CURRICULUM_SECTIONS,
  CURRENT_ACADEMIC_YEAR,
  getSubjectsForLevel,
  getLessonGroups,
} from '../data/moroccanCurriculum';

interface LessonPlannerProps {
  lang: Language;
  initialData?: { level: string; subject: string; lesson: string } | null;
  onStartVideoLesson?: (level: string, subject: string, lesson: string, isBiof?: boolean) => void;
  onStartSummary?: (level: string, subject: string, lesson: string) => void;
}

const ALL_LEVELS = CURRICULUM_SECTIONS.flatMap((s) => s.levels);

const LessonPlanner: React.FC<LessonPlannerProps> = ({
  lang,
  initialData,
  onStartVideoLesson,
  onStartSummary,
}) => {
  const isRTL = lang === 'ar';
  const [level, setLevel] = useState('الثالثة إعدادي');
  const [subject, setSubject] = useState('علوم الحياة والأرض');
  const [isBiof, setIsBiof] = useState(false);
  const [topic, setTopic] = useState('الهضم والامتصاص المعوي');
  const [customTopicMode, setCustomTopicMode] = useState(false);

  const [teacherName, setTeacherName] = useState('مصطفى العرعاري');
  const [schoolName, setSchoolName] = useState('إعدادية ابن خلدون');
  const [academicYear, setAcademicYear] = useState(CURRENT_ACADEMIC_YEAR);
  const [duration, setDuration] = useState('55 دقيقة');
  const [unit, setUnit] = useState('الدورة الأولى');

  const [plan, setPlan] = useState<any | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const availableSubjects = useMemo(() => getSubjectsForLevel(level), [level]);
  const lessonGroups = useMemo(
    () => getLessonGroups(level, subject, isBiof),
    [level, subject, isBiof]
  );
  const flatLessons = useMemo(() => lessonGroups.flatMap((g) => g.lessons), [lessonGroups]);

  useEffect(() => {
    if (initialData) {
      setLevel(initialData.level);
      setSubject(initialData.subject);
      setTopic(initialData.lesson);
      setCustomTopicMode(false);
    }
  }, [initialData]);

  // Keep subject & topic synced when level or subject changes manually
  const handleLevelChange = (newLevel: string) => {
    setLevel(newLevel);
    const subs = getSubjectsForLevel(newLevel);
    const nextSubject = subs.find((s) => s.name === subject)?.name || subs[0]?.name || subject;
    setSubject(nextSubject);
    const groups = getLessonGroups(newLevel, nextSubject, isBiof);
    if (groups[0]?.lessons[0]) {
      setTopic(groups[0].lessons[0]);
      setUnit(groups[0].semester);
    }
  };

  const handleSubjectChange = (newSubject: string) => {
    setSubject(newSubject);
    const subMeta = availableSubjects.find((s) => s.name === newSubject);
    const nextBiof = Boolean(subMeta?.defaultBiof) || (subMeta?.canBeBiof ? isBiof : false);
    setIsBiof(nextBiof);
    const groups = getLessonGroups(level, newSubject, nextBiof);
    if (groups[0]?.lessons[0]) {
      setTopic(groups[0].lessons[0]);
      setUnit(groups[0].semester);
    }
  };

  const handleBiofToggle = (val: boolean) => {
    setIsBiof(val);
    const groups = getLessonGroups(level, subject, val);
    if (groups[0]?.lessons[0]) {
      setTopic(groups[0].lessons[0]);
    }
  };

  const generatePlan = async () => {
    if (!topic) return;
    setIsGenerating(true);
    setIsSaved(false);
    const result = await GeminiService.generateLessonPlan(level, subject, topic, isBiof);
    setPlan(result);
    setIsGenerating(false);
  };

  const playLessonAudio = async () => {
    if (!plan || isSpeaking) return;
    setIsSpeaking(true);
    const summary = `درس اليوم حول ${plan.title}. الأهداف الأساسية هي: ${plan.objectives?.join(', ')}. سنبدأ بـ ${plan.steps?.[0]?.activity}`;
    const base64 = await GeminiService.generateSpeech(summary);
    if (base64) {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioCtxRef.current;
      const buffer = await audioUtils.decodeAudioData(audioUtils.decode(base64), ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => setIsSpeaking(false);
      source.start();
    } else {
      audioUtils.speakWithBrowserTTS(summary, {
        isFrench: isBiof,
        onEnd: () => setIsSpeaking(false),
      });
    }
  };

  const handleSave = () => {
    if (plan) {
      GeminiService.saveToLibrary({
        type: 'PLAN',
        title: `جذاذة ذهبية: ${plan.title || topic}`,
        level,
        subject,
        content: plan,
        timestamp: Date.now(),
      });
      setIsSaved(true);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    if (!plan) return;
    const textContent = `
========================================
جذاذة تربوية: ${plan.title}
الأستاذ: ${teacherName} | المؤسسة: ${schoolName}
المادة: ${subject} | المستوى: ${level}
المجال/الوحدة: ${unit} | الغلاف الزمني: ${duration} | السنة: ${academicYear}
========================================

[ الأهداف البيداغوجية ]:
${plan.objectives?.map((o: string, i: number) => `${i + 1}. ${o}`).join('\n')}

[ الديداكتيك والوسائل ]:
${plan.materials?.map((m: string) => `- ${m}`).join('\n')}

[ سير الدرس والتنشيط ]:
${plan.steps?.map((s: any) => `* ${s.phase} (${s.duration}):\n  ${s.activity}`).join('\n\n')}
========================================
Prof Maroc AI (${academicYear}) - جذاذة معتمدة وفق المناهج الوطنية
`;
    navigator.clipboard.writeText(textContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 3000);
  };

  return (
    <div className={`h-full overflow-y-auto p-4 md:p-10 bg-slate-950 custom-scrollbar ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-5xl mx-auto space-y-10">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-8 md:p-10 rounded-[40px] border-amber-500/20 bg-amber-500/5 shadow-2xl relative overflow-hidden no-print"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
            <div className="space-y-2">
              <p className="text-amber-400 text-xs font-black">
                {isRTL ? `المنهاج الوطني المغربي ${CURRENT_ACADEMIC_YEAR} 🇲🇦` : `Programme National Marocain ${CURRENT_ACADEMIC_YEAR} 🇲🇦`}
              </p>
              <h2 className="text-3xl md:text-4xl font-black text-white flex items-center gap-3">
                <BookText size={32} className="text-amber-500" />
                {isRTL ? 'مولد الجذاذات التربوية الذهبية 📋' : 'Générateur de Fiches Or 📋'}
              </h2>
              <p className="text-slate-400 font-medium text-sm md:text-base">
                {isRTL
                  ? 'اختر المستوى والمادة لتظهر لك جميع الدروس المتاحة فوراً بدون انتظار.'
                  : 'Choisissez le niveau et la matière : toutes les leçons officielles apparaissent instantanément.'}
              </p>
            </div>

            <div className="flex bg-slate-900 border border-white/10 p-1 rounded-2xl shrink-0">
              <button
                onClick={() => handleBiofToggle(false)}
                className={`px-4 py-2 text-xs font-black rounded-xl transition-all ${!isBiof ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}
              >
                عربي
              </button>
              <button
                onClick={() => handleBiofToggle(true)}
                className={`px-4 py-2 text-xs font-black rounded-xl transition-all ${isBiof ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}
              >
                BIOF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 relative z-10">
            <div className="space-y-2">
              <label className="text-xs font-black text-amber-400/80 pr-2">
                {isRTL ? 'المستوى الدراسي' : 'Niveau Scolaire'}
              </label>
              <div className="relative">
                <select
                  value={level}
                  onChange={(e) => handleLevelChange(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold appearance-none focus:border-amber-500 transition-all"
                >
                  {ALL_LEVELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-amber-400/80 pr-2">
                {isRTL ? 'المادة الدراسية' : 'Matière'}
              </label>
              <div className="relative">
                <select
                  value={subject}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold appearance-none focus:border-amber-500 transition-all"
                >
                  {availableSubjects.map((s) => (
                    <option key={s.name} value={s.name}>
                      {isRTL ? s.name : s.nameFr}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
              </div>
            </div>
          </div>

          {/* Instant Lessons Selector from Data */}
          <div className="mt-6 space-y-3 relative z-10">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-amber-400/80 pr-2">
                {isRTL ? `الدروس المتاحة (${flatLessons.length})` : `Leçons disponibles (${flatLessons.length})`}
              </label>
              <button
                onClick={() => setCustomTopicMode((m) => !m)}
                className="text-xs font-black text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                {customTopicMode
                  ? isRTL ? '← الرجوع لقائمة الدروس' : '← Liste officielle'
                  : isRTL ? '+ كتابة عنوان درس مخصص' : '+ Titre personnalisé'}
              </button>
            </div>

            {customTopicMode ? (
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={isRTL ? 'أدخل عنوان الدرس المخصص...' : 'Titre personnalisé...'}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold focus:border-amber-500 transition-all"
              />
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <select
                    value={topic}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTopic(val);
                      const grp = lessonGroups.find((g) => g.lessons.includes(val));
                      if (grp) setUnit(isBiof ? grp.semesterFr : grp.semester);
                    }}
                    className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold appearance-none focus:border-amber-500 transition-all"
                  >
                    {lessonGroups.map((group) => (
                      <optgroup
                        key={group.semester}
                        label={isBiof ? group.semesterFr : group.semester}
                      >
                        {group.lessons.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
                </div>

                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto custom-scrollbar">
                  {flatLessons.map((l, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setTopic(l);
                        const grp = lessonGroups.find((g) => g.lessons.includes(l));
                        if (grp) setUnit(isBiof ? grp.semesterFr : grp.semester);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        topic === l
                          ? 'bg-amber-500 border-amber-400 text-slate-950 font-black'
                          : 'bg-slate-900/80 border-white/10 text-slate-300 hover:border-amber-500/40'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Teacher Metadata Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/5 relative z-10">
            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-400">{isRTL ? 'اسم الأستاذ' : 'Professeur'}</label>
              <input
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-bold focus:border-amber-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-400">{isRTL ? 'المؤسسة' : 'Établissement'}</label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-bold focus:border-amber-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-400">{isRTL ? 'الدورة / الوحدة' : 'Semestre / Unité'}</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-bold focus:border-amber-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-400">{isRTL ? 'الغلاف الزمني' : 'Durée'}</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-bold focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-8 relative z-10">
            <button
              onClick={generatePlan}
              disabled={isGenerating || !topic}
              className="md:col-span-2 py-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 rounded-2xl font-black text-slate-950 shadow-2xl shadow-amber-500/20 transition-all disabled:opacity-50 active:scale-95 flex items-center justify-center gap-3 text-base"
            >
              {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
              {isRTL ? 'توليد الجذاذة التربوية الذهبية ✨' : 'Générer Fiche Pédagogique Or ✨'}
            </button>

            <div className="grid grid-cols-2 gap-2">
              {onStartVideoLesson && (
                <button
                  onClick={() => onStartVideoLesson(level, subject, topic, isBiof)}
                  disabled={!topic}
                  className="py-4 px-3 bg-violet-600/20 hover:bg-violet-600 text-violet-300 hover:text-white border border-violet-500/30 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  <Film size={16} />
                  <span>{isRTL ? 'فيديو تفاعلي' : 'Vidéo'}</span>
                </button>
              )}
              {onStartSummary && (
                <button
                  onClick={() => onStartSummary(level, subject, topic)}
                  disabled={!topic}
                  className="py-4 px-3 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  <FileText size={16} />
                  <span>{isRTL ? 'ملخص الدرس' : 'Résumé'}</span>
                </button>
              )}
            </div>
          </div>
        </motion.header>

        <AnimatePresence>
          {plan && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8 pb-20"
            >
              <div className="flex flex-col md:flex-row justify-between items-center no-print gap-4 px-4">
                <h3 className="text-2xl font-black text-white italic flex items-center gap-3">
                  <FileCheck className="text-amber-400" />
                  {isRTL ? 'الجذاذة التربوية الرسمية' : 'Fiche Pédagogique Officielle'}
                </h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={playLessonAudio}
                    className={`px-5 py-3 rounded-2xl text-xs font-black transition-all flex items-center gap-2 ${
                      isSpeaking
                        ? 'bg-rose-600 text-white shadow-xl shadow-rose-600/20'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/20'
                    }`}
                  >
                    {isSpeaking ? <Loader2 className="animate-spin" size={16} /> : <Mic size={16} />}
                    {isSpeaking ? (isRTL ? 'جاري القراءة...' : 'Lecture...') : isRTL ? 'تلاوة صوتية AI' : 'Écouter AI'}
                  </button>

                  <button
                    onClick={handleCopy}
                    className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-2xl text-xs font-black transition-all flex items-center gap-2"
                  >
                    {isCopied ? <CheckCircle2 size={16} className="text-emerald-400" /> : <Copy size={16} />}
                    {isCopied ? (isRTL ? 'تم النسخ!' : 'Copié!') : isRTL ? 'نسخ النص' : 'Copier'}
                  </button>

                  <button
                    onClick={handlePrint}
                    className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-black transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30"
                  >
                    <Printer size={16} />
                    {isRTL ? 'طباعة / حفظ PDF' : 'Imprimer / PDF'}
                  </button>

                  <button
                    onClick={handleSave}
                    disabled={isSaved}
                    className={`px-5 py-3 rounded-2xl text-xs font-black transition-all flex items-center gap-2 ${
                      isSaved ? 'bg-emerald-600/80 text-white' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    }`}
                  >
                    {isSaved ? <CheckCircle2 size={16} /> : <Save size={16} />}
                    {isSaved ? (isRTL ? 'تم الحفظ بالمكتبة' : 'Enregistré') : isRTL ? 'حفظ بالمكتبة' : 'Sauvegarder'}
                  </button>
                </div>
              </div>

              <div className="bg-white text-black p-8 md:p-12 rounded-[32px] shadow-2xl print-paper max-w-[210mm] mx-auto border-t-[10px] border-amber-500 relative overflow-hidden font-arabic">
                <div className="border-[3px] border-black p-6 mb-8 relative z-10">
                  <div className="flex justify-between items-center text-center">
                    <div className={`space-y-1 w-1/3 text-[11px] font-bold ${isRTL ? 'text-right' : 'text-left'}`}>
                      <p className="font-black text-xs">{isRTL ? 'المملكة المغربية' : 'ROYAUME DU MAROC'}</p>
                      <p>{isRTL ? 'وزارة التربية الوطنية والتعليم الأولي والرياضة' : "Ministère de l'Éducation Nationale"}</p>
                      <p className="text-[10px] text-slate-600">{isRTL ? `المؤسسة: ${schoolName}` : `Établissement: ${schoolName}`}</p>
                    </div>
                    <div className="w-1/3 flex flex-col items-center">
                      <h1 className="text-2xl md:text-3xl font-black border-b-4 border-black pb-2 mb-2 text-black">
                        {isRTL ? 'جذاذة تربوية رسمية' : 'FICHE PÉDAGOGIQUE'}
                      </h1>
                      <div className="bg-amber-400 px-5 py-1 rounded-full text-xs font-black text-black">
                        {isRTL ? `السنة الدراسية: ${academicYear}` : `Année: ${academicYear}`}
                      </div>
                    </div>
                    <div className={`text-xs w-1/3 font-bold space-y-1 ${isRTL ? 'text-left' : 'text-right'}`}>
                      <p>{isRTL ? 'الأستاذ:' : 'Professeur:'} <span className="font-black">{teacherName}</span></p>
                      <p>{isRTL ? 'المادة:' : 'Matière:'} <span className="font-black">{subject}</span></p>
                      <p>{isRTL ? 'المستوى:' : 'Niveau:'} <span className="font-black">{level}</span></p>
                      <p>{isRTL ? 'الغلاف الزمني:' : 'Durée:'} <span className="font-black">{duration}</span></p>
                    </div>
                  </div>
                </div>

                <div className="text-center mb-8 bg-slate-100 p-4 rounded-2xl border-2 border-black">
                  <h2 className="text-xl md:text-2xl font-black text-black">
                    {isRTL ? `عنوان الدرس: ${plan.title}` : `Titre: ${plan.title}`}
                  </h2>
                  <p className="text-xs font-bold text-slate-700 mt-1">
                    {isRTL ? `الوحدة / المجال: ${unit}` : `Unité: ${unit}`}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="p-5 border-2 border-black rounded-2xl bg-slate-50">
                    <h4 className="font-black text-base mb-3 border-b-2 border-black pb-1 flex items-center gap-2">
                      <CheckCircle2 size={18} className="text-amber-600" />
                      {isRTL ? 'الأهداف التعلمية المستهدفة:' : "Objectifs d'apprentissage:"}
                    </h4>
                    <ul className="list-disc pr-6 text-xs space-y-1.5 font-bold">
                      {plan.objectives?.map((obj: any, i: number) => <li key={i}>{obj}</li>)}
                    </ul>
                  </div>
                  <div className="p-5 border-2 border-black rounded-2xl bg-slate-50">
                    <h4 className="font-black text-base mb-3 border-b-2 border-black pb-1 flex items-center gap-2">
                      <BookOpen size={18} className="text-amber-600" />
                      {isRTL ? 'الوسائل والوسائط الديداكتيكية:' : 'Supports et matériels:'}
                    </h4>
                    <ul className="list-disc pr-6 text-xs space-y-1.5 font-bold">
                      {plan.materials?.map((mat: any, i: number) => <li key={i}>{mat}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-black mb-8">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-200 border-b-2 border-black font-black text-center">
                      <tr>
                        <th className="p-3 border-l-2 border-black w-1/4">{isRTL ? 'مراحل الدرس' : 'Phases'}</th>
                        <th className="p-3 border-l-2 border-black">{isRTL ? 'الأنشطة التعليمية التعلمية (الديداكتيك)' : "Activités d'enseignement"}</th>
                        <th className="p-3 w-20">{isRTL ? 'المدة' : 'Durée'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-black">
                      {plan.steps?.map((step: any, i: number) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                          <td className="p-4 font-black border-l-2 border-black bg-slate-100/80">{step.phase}</td>
                          <td className="p-4 border-l-2 border-black font-medium leading-relaxed">{step.activity}</td>
                          <td className="p-4 text-center font-black">{step.duration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-4 border-t-2 border-black flex justify-between items-center text-[10px] font-black text-slate-600">
                  <p>{isRTL ? `توقيع الأستاذ: ${teacherName}` : `Signature: ${teacherName}`}</p>
                  <p>{isRTL ? 'مصادقة السيد المفتش التربوي / الإدارة' : "Approbation de l'Inspection"}</p>
                  <p>Prof Maroc AI {CURRENT_ACADEMIC_YEAR}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LessonPlanner;
