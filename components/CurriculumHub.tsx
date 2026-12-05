import React, { useState, useMemo } from 'react';
import { Language, AppTab } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  BookOpen,
  GraduationCap,
  Baby,
  FilePlus,
  FileText,
  Zap,
  ClipboardList,
  Library,
  Film,
} from 'lucide-react';
import {
  CURRICULUM_SECTIONS,
  CURRENT_ACADEMIC_YEAR,
  getSubjectsForLevel,
  getLessonGroups,
  getTotalCurriculumLessonsCount,
  CycleId,
} from '../data/moroccanCurriculum';

interface CurriculumHubProps {
  lang: Language;
  onAction: (tab: AppTab, data: any) => void;
  onStartVideoLesson?: (level: string, subject: string, lesson: string, isBiof?: boolean) => void;
}

const SECTION_ICONS: Record<CycleId, any> = {
  primary: Baby,
  middle: BookOpen,
  secondary: GraduationCap,
};

const CurriculumHub: React.FC<CurriculumHubProps> = ({ lang, onAction, onStartVideoLesson }) => {
  const isRTL = lang === 'ar';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState<CycleId>('middle');
  const [selectedLevel, setSelectedLevel] = useState<string>('الثالثة إعدادي');
  const [isBiof, setIsBiof] = useState<boolean>(false);

  const currentSection = useMemo(
    () => CURRICULUM_SECTIONS.find((s) => s.id === selectedSectionId) || CURRICULUM_SECTIONS[1],
    [selectedSectionId]
  );

  const totalLessons = useMemo(() => getTotalCurriculumLessonsCount(), []);

  const filteredContent = useMemo(() => {
    const subjects = getSubjectsForLevel(selectedLevel);
    return subjects
      .map((sub) => {
        const groups = getLessonGroups(selectedLevel, sub.name, isBiof || Boolean(sub.defaultBiof));
        const allLessons = groups.flatMap((g) => g.lessons);
        const matchingLessons = !searchTerm
          ? allLessons
          : allLessons.filter(
              (l) =>
                l.toLowerCase().includes(searchTerm.toLowerCase()) ||
                sub.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        return {
          ...sub,
          groups,
          lessons: matchingLessons,
        };
      })
      .filter((sub) => sub.lessons.length > 0);
  }, [selectedLevel, searchTerm, isBiof]);

  return (
    <div className={`h-full bg-slate-950 flex flex-col overflow-hidden ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 md:p-10 border-b border-white/5 bg-slate-900/20 backdrop-blur-xl"
      >
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-indigo-400 text-xs font-black">
                <Library size={14} />
                <span>{isRTL ? `المنهاج الوطني ${CURRENT_ACADEMIC_YEAR}` : `Curriculum National ${CURRENT_ACADEMIC_YEAR}`}</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter leading-tight">
                {isRTL ? 'موسوعة المنهاج الوطني' : 'Encyclopédie du Curriculum'} <span className="text-indigo-500">📚</span>
              </h2>
              <p className="text-slate-400 font-bold text-base">
                {isRTL
                  ? 'جميع الدروس مخزنة محلياً للوصول الفوري: ملخصات، دروس فيديو تفاعلية، جذاذات، وفروض.'
                  : 'Toutes les leçons stockées localement pour un accès instantané : résumés, vidéos interactives, fiches et examens.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
              <div className="flex bg-slate-900 border border-white/10 p-1 rounded-2xl shrink-0">
                <button
                  onClick={() => setIsBiof(false)}
                  className={`px-4 py-2 text-xs font-black rounded-xl transition-all ${!isBiof ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                >
                  عربي
                </button>
                <button
                  onClick={() => setIsBiof(true)}
                  className={`px-4 py-2 text-xs font-black rounded-xl transition-all ${isBiof ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                >
                  BIOF
                </button>
              </div>
              <div className="relative w-full sm:w-80">
                <input
                  type="text"
                  placeholder={isRTL ? 'ابحث عن درس (مثال: سورة الحشر، طاليس)...' : 'Rechercher une leçon...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-900/80 border border-white/10 rounded-2xl py-3.5 pr-12 pl-6 text-white font-bold outline-none focus:border-indigo-500 transition-all text-sm"
                />
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {CURRICULUM_SECTIONS.map((s) => {
              const IconComp = SECTION_ICONS[s.id];
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setSelectedSectionId(s.id);
                    setSelectedLevel(s.levels[0]);
                  }}
                  className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-sm transition-all border ${
                    selectedSectionId === s.id
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-xl shadow-indigo-600/30'
                      : 'bg-slate-900 border-white/5 text-slate-400 hover:border-white/15 hover:text-white'
                  }`}
                >
                  <IconComp size={18} />
                  <span>{isRTL ? s.name : s.nameFr}</span>
                </button>
              );
            })}
          </div>
        </div>
      </motion.header>

      <nav className="bg-slate-900/40 border-b border-white/5 py-4 px-6 md:px-10 overflow-x-auto no-scrollbar backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex gap-3">
          {currentSection.levels.map((l) => (
            <button
              key={l}
              onClick={() => setSelectedLevel(l)}
              className={`px-5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border ${
                selectedLevel === l
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  : 'text-slate-400 border-transparent hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar pb-28">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredContent.map((sub, idx) => (
              <motion.div
                key={`${selectedSectionId}-${selectedLevel}-${sub.name}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ delay: idx * 0.04 }}
                className="glass-panel p-7 md:p-8 rounded-[36px] border-white/10 hover:border-indigo-500/30 transition-all shadow-2xl"
              >
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl ${sub.color} text-white flex items-center justify-center text-xl shadow-lg`}>
                      <i className={`fa-solid ${sub.icon}`}></i>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">{isRTL ? sub.name : sub.nameFr}</h3>
                      <p className="text-xs font-bold text-slate-400 mt-0.5">
                        {selectedLevel} · {sub.lessons.length} {isRTL ? 'درس' : 'leçons'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => onAction(AppTab.EXAM_GEN, { level: selectedLevel, subject: sub.name })}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 border border-white/10 text-slate-300 flex items-center gap-1.5 hover:bg-indigo-600 hover:text-white transition-all text-xs font-black"
                    title={isRTL ? 'إنشاء فرض' : 'Créer un examen'}
                  >
                    <FilePlus size={15} />
                    <span>{isRTL ? 'فرض' : 'Examen'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {sub.lessons.map((lesson, lIdx) => {
                    const biofActive = isBiof || Boolean(sub.defaultBiof);
                    return (
                      <div
                        key={lIdx}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-900/60 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all gap-3"
                      >
                        <span className="font-bold text-slate-200 text-xs md:text-sm leading-relaxed flex-1">
                          {lesson}
                        </span>
                        <div className="flex flex-wrap gap-1.5 shrink-0">
                          {onStartVideoLesson && (
                            <button
                              onClick={() => onStartVideoLesson(selectedLevel, sub.name, lesson, biofActive)}
                              className="px-3 py-1.5 bg-violet-600/20 text-violet-300 rounded-lg text-[11px] font-black hover:bg-violet-600 hover:text-white transition-all flex items-center gap-1"
                            >
                              <Film size={12} /> {isRTL ? 'فيديو' : 'Vidéo'}
                            </button>
                          )}
                          <button
                            onClick={() => onAction(AppTab.SUMMARY_GEN, { level: selectedLevel, subject: sub.name, lesson, isBiof: biofActive })}
                            className="px-3 py-1.5 bg-emerald-600/15 text-emerald-400 rounded-lg text-[11px] font-black hover:bg-emerald-600 hover:text-white transition-all flex items-center gap-1"
                          >
                            <FileText size={12} /> {isRTL ? 'تلخيص' : 'Résumé'}
                          </button>
                          <button
                            onClick={() => onAction(AppTab.LESSON_PLANNER, { level: selectedLevel, subject: sub.name, lesson })}
                            className="px-3 py-1.5 bg-amber-500/15 text-amber-400 rounded-lg text-[11px] font-black hover:bg-amber-500 hover:text-slate-950 transition-all flex items-center gap-1"
                          >
                            <ClipboardList size={12} /> {isRTL ? 'جذاذة' : 'Fiche'}
                          </button>
                          <button
                            onClick={() => onAction(AppTab.QUIZ, { level: selectedLevel, subject: sub.name, lesson })}
                            className="px-3 py-1.5 bg-indigo-600/15 text-indigo-300 rounded-lg text-[11px] font-black hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-1"
                          >
                            <Zap size={12} /> {isRTL ? 'كويز' : 'Quiz'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredContent.length === 0 && (
            <div className="col-span-full py-24 text-center space-y-4 border-2 border-dashed border-white/10 rounded-[40px]">
              <BookOpen size={64} className="mx-auto text-slate-700" />
              <p className="text-xl font-black text-slate-400">
                {isRTL ? 'لا توجد نتائج مطابقة لبحثك في هذا المستوى.' : 'Aucun résultat trouvé.'}
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="p-4 bg-indigo-600/5 border-t border-white/5 text-center backdrop-blur-md">
        <p className="text-xs font-black text-slate-400">
          {isRTL
            ? `إجمالي الدروس المتوفرة فورياً في قاعدة البيانات: ${totalLessons} درس رسمي | الموسم الدراسي ${CURRENT_ACADEMIC_YEAR}`
            : `Total des leçons disponibles instantanément : ${totalLessons} | Année scolaire ${CURRENT_ACADEMIC_YEAR}`}
        </p>
      </footer>
    </div>
  );
};

export default CurriculumHub;
