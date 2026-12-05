import React, { useState, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { GeminiService } from '../services/geminiService';
import { Language } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileText,
  Download,
  Loader2,
  BookOpen,
  GraduationCap,
  PenTool,
  Wand2,
  ChevronDown,
  Printer,
  Copy,
  CheckCircle2,
  Save,
  Film,
} from 'lucide-react';
import {
  CURRICULUM_SECTIONS,
  CURRENT_ACADEMIC_YEAR,
  getSubjectsForLevel,
  getLessonGroups,
} from '../data/moroccanCurriculum';

interface SummaryGeneratorProps {
  lang: Language;
  initialData?: { level: string; subject: string; lesson: string; isBiof?: boolean } | null;
  onStartVideoLesson?: (level: string, subject: string, lesson: string, isBiof?: boolean) => void;
}

const ALL_LEVELS = CURRICULUM_SECTIONS.flatMap((s) => s.levels);

const SummaryGenerator: React.FC<SummaryGeneratorProps> = ({
  lang,
  initialData,
  onStartVideoLesson,
}) => {
  const isRTL = lang === 'ar';
  const [level, setLevel] = useState('الثالثة إعدادي');
  const [subject, setSubject] = useState('الاجتماعيات');
  const [lessonTitle, setLessonTitle] = useState('التاريخ: الضغط الاستعماري على المغرب ومحاولات الإصلاح');
  const [customMode, setCustomMode] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isInternational, setIsInternational] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const availableSubjects = useMemo(() => getSubjectsForLevel(level), [level]);
  const lessonGroups = useMemo(
    () => getLessonGroups(level, subject, isInternational),
    [level, subject, isInternational]
  );
  const flatLessons = useMemo(() => lessonGroups.flatMap((g) => g.lessons), [lessonGroups]);

  useEffect(() => {
    if (initialData) {
      setLevel(initialData.level);
      setSubject(initialData.subject);
      setLessonTitle(initialData.lesson);
      setIsInternational(Boolean(initialData.isBiof));
      setCustomMode(false);
    }
  }, [initialData]);

  const handleLevelChange = (newLevel: string) => {
    setLevel(newLevel);
    const subs = getSubjectsForLevel(newLevel);
    const nextSubject = subs.find((s) => s.name === subject)?.name || subs[0]?.name || subject;
    setSubject(nextSubject);
    const groups = getLessonGroups(newLevel, nextSubject, isInternational);
    if (groups[0]?.lessons[0]) {
      setLessonTitle(groups[0].lessons[0]);
    }
  };

  const handleSubjectChange = (newSubject: string) => {
    setSubject(newSubject);
    const subMeta = availableSubjects.find((s) => s.name === newSubject);
    const nextBiof = Boolean(subMeta?.defaultBiof) || (subMeta?.canBeBiof ? isInternational : false);
    setIsInternational(nextBiof);
    const groups = getLessonGroups(level, newSubject, nextBiof);
    if (groups[0]?.lessons[0]) {
      setLessonTitle(groups[0].lessons[0]);
    }
  };

  const handleGenerate = async () => {
    if (!lessonTitle) return;
    setIsGenerating(true);
    setSummary(null);
    setIsSaved(false);
    try {
      const res = await GeminiService.generateLessonSummary(level, subject, lessonTitle, isInternational);
      setSummary(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!summary) return;
    const blob = new Blob([summary], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Summary_${lessonTitle}.md`;
    a.click();
  };

  const handleCopy = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleSave = () => {
    if (!summary) return;
    GeminiService.saveToLibrary({
      type: 'SUMMARY',
      title: `ملخص: ${lessonTitle}`,
      level,
      subject,
      content: summary,
      timestamp: Date.now(),
    });
    setIsSaved(true);
  };

  return (
    <div className={`h-full overflow-y-auto p-6 md:p-10 bg-slate-950 custom-scrollbar pb-32 ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-4xl mx-auto space-y-10">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center md:text-right space-y-3 no-print"
        >
          <p className="text-emerald-400 text-xs font-black">
            {isRTL ? `ملخصات المنهاج الوطني ${CURRENT_ACADEMIC_YEAR}` : `Résumés Programme ${CURRENT_ACADEMIC_YEAR}`}
          </p>
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter leading-tight">
            {isRTL ? 'مولد ملخصات الدروس' : 'Générateur de Résumés'} <span className="text-emerald-500">💡</span>
          </h2>
          <p className="text-slate-400 font-bold text-base">
            {isRTL
              ? 'اختر الدرس مباشرة من القائمة الجاهزة لتوليد ملخص منظم جاهز للطباعة أو عرضه كفيديو تفاعلي.'
              : 'Sélectionnez une leçon officielle pour générer un résumé structuré ou la lancer en vidéo interactive.'}
          </p>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-8 md:p-10 rounded-[40px] border-emerald-500/20 bg-emerald-500/5 space-y-8 shadow-2xl relative overflow-hidden no-print"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 pr-2 flex items-center gap-2">
                <GraduationCap size={14} className="text-emerald-500" />
                {isRTL ? 'المستوى الدراسي' : 'Niveau'}
              </label>
              <div className="relative">
                <select
                  value={level}
                  onChange={(e) => handleLevelChange(e.target.value)}
                  className="w-full bg-slate-900/90 border border-white/10 rounded-2xl px-5 py-4 text-white font-black outline-none focus:border-emerald-500 transition-all appearance-none"
                >
                  {ALL_LEVELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                <ChevronDown className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 pr-2 flex items-center gap-2">
                <BookOpen size={14} className="text-emerald-500" />
                {isRTL ? 'المادة' : 'Matière'}
              </label>
              <div className="relative">
                <select
                  value={subject}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full bg-slate-900/90 border border-white/10 rounded-2xl px-5 py-4 text-white font-black outline-none focus:border-emerald-500 transition-all appearance-none"
                >
                  {availableSubjects.map((s) => (
                    <option key={s.name} value={s.name}>
                      {isRTL ? s.name : s.nameFr}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
              </div>
            </div>
          </div>

          <div className="space-y-3 relative z-10">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-400 pr-2 flex items-center gap-2">
                <PenTool size={14} className="text-emerald-500" />
                {isRTL ? `اختر الدرس (${flatLessons.length} متاح)` : `Choisir la leçon (${flatLessons.length})`}
              </label>
              <button
                onClick={() => setCustomMode((m) => !m)}
                className="text-xs font-black text-emerald-400 hover:text-emerald-300"
              >
                {customMode
                  ? isRTL ? '← القائمة الرسمية' : '← Liste officielle'
                  : isRTL ? '+ عنوان مخصص' : '+ Titre personnalisé'}
              </button>
            </div>

            {customMode ? (
              <input
                type="text"
                placeholder={isRTL ? 'اكتب عنوان الدرس...' : 'Titre de la leçon...'}
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                className="w-full bg-slate-900/90 border border-white/10 rounded-2xl px-6 py-4 text-white font-black outline-none focus:border-emerald-500 text-base"
              />
            ) : (
              <div className="relative">
                <select
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="w-full bg-slate-900/90 border border-white/10 rounded-2xl px-5 py-4 text-white font-black outline-none focus:border-emerald-500 transition-all appearance-none"
                >
                  {lessonGroups.map((group) => (
                    <optgroup key={group.semester} label={isInternational ? group.semesterFr : group.semester}>
                      {group.lessons.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
              </div>
            )}
          </div>

          <div className="flex justify-center relative z-10">
            <div className="flex bg-slate-900 border border-white/10 p-1 rounded-2xl">
              <button
                onClick={() => {
                  setIsInternational(false);
                  const g = getLessonGroups(level, subject, false);
                  if (g[0]?.lessons[0]) setLessonTitle(g[0].lessons[0]);
                }}
                className={`px-6 py-2.5 text-xs font-black rounded-xl transition-all ${!isInternational ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
              >
                اللغة العربية
              </button>
              <button
                onClick={() => {
                  setIsInternational(true);
                  const g = getLessonGroups(level, subject, true);
                  if (g[0]?.lessons[0]) setLessonTitle(g[0].lessons[0]);
                }}
                className={`px-6 py-2.5 text-xs font-black rounded-xl transition-all ${isInternational ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
              >
                BIOF (FR)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 relative z-10">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !lessonTitle}
              className="sm:col-span-2 py-4 bg-emerald-600 text-white rounded-2xl font-black text-base shadow-2xl shadow-emerald-600/30 hover:bg-emerald-500 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isGenerating ? <Loader2 className="animate-spin" size={22} /> : <Wand2 size={22} />}
              {isRTL ? 'توليد الملخص الذكي' : 'Générer le résumé'}
            </button>

            {onStartVideoLesson && (
              <button
                onClick={() => onStartVideoLesson(level, subject, lessonTitle, isInternational)}
                disabled={!lessonTitle}
                className="py-4 px-4 bg-violet-600/20 hover:bg-violet-600 text-violet-300 hover:text-white border border-violet-500/30 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2"
              >
                <Film size={18} />
                <span>{isRTL ? 'درس فيديو تفاعلي' : 'Vidéo interactive'}</span>
              </button>
            )}
          </div>
        </motion.div>

        <AnimatePresence>
          {summary && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row justify-between items-center gap-4 px-2 no-print">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-600/20 rounded-xl flex items-center justify-center text-emerald-500">
                    <FileText size={20} />
                  </div>
                  <h3 className="text-xl font-black text-white">{lessonTitle}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5"
                  >
                    {isCopied ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    {isCopied ? (isRTL ? 'تم النسخ' : 'Copié') : isRTL ? 'نسخ' : 'Copier'}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5"
                  >
                    <Printer size={14} />
                    {isRTL ? 'طباعة' : 'Imprimer'}
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaved}
                    className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Save size={14} />
                    {isSaved ? (isRTL ? 'محفوظ' : 'Enregistré') : isRTL ? 'حفظ' : 'Sauvegarder'}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5"
                  >
                    <Download size={14} />
                    MD
                  </button>
                </div>
              </div>

              <div className="glass-panel p-8 md:p-12 rounded-[36px] border-white/10 bg-white/5 shadow-2xl print-paper">
                <div
                  className={`prose prose-invert max-w-none text-slate-200 leading-relaxed markdown-body ${
                    isInternational ? 'text-left' : 'text-right'
                  }`}
                  dir={isInternational ? 'ltr' : 'rtl'}
                >
                  <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>
                    {summary}
                  </ReactMarkdown>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SummaryGenerator;
