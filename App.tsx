import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import ImageGen from './components/ImageGen';
import VideoGen from './components/VideoGen';
import LiveCore from './components/LiveCore';
import LandingPage from './components/LandingPage';
import AdminDashboard from './components/AdminDashboard';
import ExamGenerator from './components/ExamGenerator';
import TeacherDashboard from './components/TeacherDashboard';
import ModelHub from './components/ModelHub';
import InvestorRoadmap from './components/InvestorRoadmap';
import CorrectionModule from './components/CorrectionModule';
import LessonPlanner from './components/LessonPlanner';
import LessonsExplorer from './components/LessonsExplorer';
import ParentConnect from './components/ParentConnect';
import ResourceLibrary from './components/ResourceLibrary';
import AppManual from './components/AppManual';
import MarketingHub from './components/MarketingHub';
import DualScanner from './components/DualScanner';
import QuizModule from './components/QuizModule';
import SummaryGenerator from './components/SummaryGenerator';
import CurriculumHub from './components/CurriculumHub';
import InteractiveLessonPlayer from './components/InteractiveLessonPlayer';
import { AppTab, AIModel, Language } from './types';
import { CURRENT_ACADEMIC_YEAR } from './data/moroccanCurriculum';
import { motion } from 'motion/react';
import {
  User,
  LogOut,
  ShieldCheck,
  Globe,
  GraduationCap,
} from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab | 'INVESTOR'>(AppTab.LANDING);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedModel, setSelectedModel] = useState<AIModel | undefined>();
  const [lang, setLang] = useState<Language>('ar');

  const [initialLesson, setInitialLesson] = useState<{ level: string; subject: string; lesson: string } | null>(null);
  const [initialSummary, setInitialSummary] = useState<{ level: string; subject: string; lesson: string; isBiof?: boolean } | null>(null);
  const [initialQuiz, setInitialQuiz] = useState<{ level: string; subject: string; lesson: string } | null>(null);
  const [videoLesson, setVideoLesson] = useState<{ level: string; subject: string; lesson: string; isBiof?: boolean } | null>(null);

  useEffect(() => {
    const savedLogin = localStorage.getItem('isLoggedIn');
    if (savedLogin === 'true') setIsLoggedIn(true);
    const savedLang = localStorage.getItem('appLang') as Language;
    if (savedLang) setLang(savedLang);
  }, []);

  const toggleLang = () => {
    const newLang = lang === 'ar' ? 'fr' : 'ar';
    setLang(newLang);
    localStorage.setItem('appLang', newLang);
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
    localStorage.setItem('isLoggedIn', 'true');
    setActiveTab(AppTab.DASHBOARD);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('isLoggedIn');
    setActiveTab(AppTab.LANDING);
  };

  const handleSelectLessonFromExplorer = (level: string, subject: string, lesson: string) => {
    setInitialLesson({ level, subject, lesson });
    setActiveTab(AppTab.LESSON_PLANNER);
  };

  const handleStartQuizFromExplorer = (level: string, subject: string, lesson: string) => {
    setInitialQuiz({ level, subject, lesson });
    setActiveTab(AppTab.QUIZ);
  };

  const handleStartVideoLesson = (level: string, subject: string, lesson: string, isBiof?: boolean) => {
    setVideoLesson({ level, subject, lesson, isBiof });
  };

  const handleCurriculumAction = (tab: AppTab, data: any) => {
    if (tab === AppTab.LESSON_PLANNER) setInitialLesson(data);
    if (tab === AppTab.SUMMARY_GEN) setInitialSummary(data);
    if (tab === AppTab.QUIZ) setInitialQuiz(data);
    setActiveTab(tab);
  };

  const getTabTitle = () => {
    if (activeTab === 'INVESTOR') return lang === 'ar' ? 'خطة الاستثمار' : "Plan d'Investissement";
    switch (activeTab) {
      case AppTab.LANDING: return lang === 'ar' ? 'الرئيسية والترحيب' : 'Accueil & Inscription';
      case AppTab.DASHBOARD: return lang === 'ar' ? 'لوحة قيادة المدرس' : 'Tableau de Bord Professeur';
      case AppTab.LESSONS: return lang === 'ar' ? 'دروس المنهاج التفاعلية 🎬' : 'Leçons Interactives 🎬';
      case AppTab.LESSON_PLANNER: return lang === 'ar' ? 'الجذاذات الذهبية 📋' : 'Fiches Pédagogiques Or 📋';
      case AppTab.EXAM_GEN: return lang === 'ar' ? 'توليد الفروض والامتحانات' : "Générateur d'Examens";
      case AppTab.SUMMARY_GEN: return lang === 'ar' ? 'ملخصات الدروس والوثائق' : 'Résumés de Leçons';
      case AppTab.CURRICULUM_HUB: return lang === 'ar' ? 'موسوعة المناهج الوطنية' : 'Curriculum National';
      case AppTab.QUIZ: return lang === 'ar' ? 'الكويزات والتقويم التفاعلي' : 'Quiz & Évaluations';
      case AppTab.CORRECTION: return lang === 'ar' ? 'التصحيح البصري بالذكاء الاصطناعي' : 'Correction Automatique';
      case AppTab.LIBRARY: return lang === 'ar' ? 'المكتبة والوثائق المحفوظة' : 'Bibliothèque Numérique';
      case AppTab.APP_MANUAL: return lang === 'ar' ? 'دليل الاستخدام والتوجيه' : "Guide d'Utilisation";
      case AppTab.MARKETING: return lang === 'ar' ? 'التسويق والشراكات' : 'Marketing & Partenariats';
      case AppTab.SCANNER: return lang === 'ar' ? 'الماسح الضوئي المزدوج' : 'Scanner UI Dual';
      default: return lang === 'ar' ? 'منصة أستاذ المغرب' : 'Prof Maroc AI';
    }
  };

  const renderContent = () => {
    const content = (() => {
      if (activeTab === 'INVESTOR') return <InvestorRoadmap />;
      switch (activeTab) {
        case AppTab.LANDING:
          return <LandingPage onGetStarted={(tab) => setActiveTab(tab || AppTab.LESSONS)} lang={lang} />;
        case AppTab.DASHBOARD:
          return <TeacherDashboard lang={lang} onNavigate={(tab) => setActiveTab(tab)} />;
        case AppTab.MARKETING:
          return <MarketingHub lang={lang} />;
        case AppTab.SCANNER:
          return <DualScanner />;
        case AppTab.MODEL_HUB:
          return (
            <ModelHub
              onSelectModel={(m) => {
                setSelectedModel(m);
                setActiveTab(AppTab.CHAT);
              }}
              activeModelId={selectedModel?.id}
              lang={lang}
            />
          );
        case AppTab.EXAM_GEN:
          return <ExamGenerator lang={lang} />;
        case AppTab.SUMMARY_GEN:
          return (
            <SummaryGenerator
              lang={lang}
              initialData={initialSummary}
              onStartVideoLesson={handleStartVideoLesson}
            />
          );
        case AppTab.CURRICULUM_HUB:
          return (
            <CurriculumHub
              lang={lang}
              onAction={handleCurriculumAction}
              onStartVideoLesson={handleStartVideoLesson}
            />
          );
        case AppTab.QUIZ:
          return <QuizModule lang={lang} initialData={initialQuiz} />;
        case AppTab.CORRECTION:
          return <CorrectionModule lang={lang} />;
        case AppTab.LESSONS:
          return (
            <LessonsExplorer
              lang={lang}
              onSelectLesson={handleSelectLessonFromExplorer}
              onStartQuiz={handleStartQuizFromExplorer}
              onStartVideoLesson={handleStartVideoLesson}
            />
          );
        case AppTab.LESSON_PLANNER:
          return (
            <LessonPlanner
              lang={lang}
              initialData={initialLesson}
              onStartVideoLesson={handleStartVideoLesson}
              onStartSummary={(level, subject, lesson) => {
                setInitialSummary({ level, subject, lesson });
                setActiveTab(AppTab.SUMMARY_GEN);
              }}
            />
          );
        case AppTab.PARENT_CONNECT:
          return <ParentConnect lang={lang} />;
        case AppTab.LIBRARY:
          return <ResourceLibrary lang={lang} />;
        case AppTab.APP_MANUAL:
          return <AppManual lang={lang} />;
        case AppTab.CHAT:
          return <ChatInterface activeModel={selectedModel} />;
        case AppTab.IMAGE:
          return <ImageGen />;
        case AppTab.VIDEO:
          return <VideoGen />;
        case AppTab.LIVE:
          return <LiveCore />;
        case AppTab.ADMIN:
          return <AdminDashboard />;
        default:
          return <LandingPage onGetStarted={(tab) => setActiveTab(tab || AppTab.LESSONS)} lang={lang} />;
      }
    })();

    return (
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, x: lang === 'ar' ? 20 : -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: lang === 'ar' ? -20 : 20 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="h-full w-full"
      >
        {content}
      </motion.div>
    );
  };

  return (
    <div
      className={`flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 ${lang === 'ar' ? 'font-arabic' : ''}`}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isLoggedIn={isLoggedIn} lang={lang} />
      <main className="flex-1 flex flex-col relative bg-slate-950 overflow-hidden">
        <header className="h-20 border-b border-slate-800/80 flex items-center justify-between px-6 md:px-10 bg-slate-900/60 backdrop-blur-2xl z-40 no-print">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-emerald-400 text-xs font-black">
              <span>
                {lang === 'ar'
                  ? `المنهاج الوطني ${CURRENT_ACADEMIC_YEAR}`
                  : `Curriculum ${CURRENT_ACADEMIC_YEAR}`}
              </span>
            </div>
            <span className="hidden sm:inline text-slate-700">|</span>
            <h2 className="text-base md:text-lg font-black text-white truncate max-w-xs md:max-w-md">
              {getTabTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleLang}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-black uppercase text-slate-200 transition-colors flex items-center gap-1.5"
            >
              <Globe size={14} className="text-indigo-400" />
              {lang === 'ar' ? 'FR' : 'العربية'}
            </button>

            {!isLoggedIn ? (
              <button
                onClick={handleLogin}
                className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 active:scale-95"
              >
                <User size={15} />
                <span>{lang === 'ar' ? 'دخول الأساتذة' : 'Espace Professeur'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-3 pl-2">
                <div className="hidden md:flex flex-col text-right">
                  <span className="text-xs font-black text-white flex items-center gap-1">
                    Prof. EL ALAMI <ShieldCheck size={14} className="text-emerald-400 inline" />
                  </span>
                  <span className="text-[10px] text-amber-400 font-bold">باقة التميز 💎</span>
                </div>
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-amber-500 flex items-center justify-center text-white shadow-md">
                  <GraduationCap size={20} />
                </div>
                <button
                  onClick={handleLogout}
                  title={lang === 'ar' ? 'تسجيل الخروج' : 'Déconnexion'}
                  className="p-2 text-slate-400 hover:text-rose-400 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/50 rounded-xl transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </div>
            )}
          </div>
        </header>
        <div className="flex-1 overflow-hidden relative">{renderContent()}</div>
      </main>

      {videoLesson && (
        <InteractiveLessonPlayer
          level={videoLesson.level}
          subject={videoLesson.subject}
          lessonTitle={videoLesson.lesson}
          isInternational={videoLesson.isBiof}
          lang={lang}
          onClose={() => setVideoLesson(null)}
          onOpenSummary={() => {
            setInitialSummary({
              level: videoLesson.level,
              subject: videoLesson.subject,
              lesson: videoLesson.lesson,
              isBiof: videoLesson.isBiof,
            });
            setVideoLesson(null);
            setActiveTab(AppTab.SUMMARY_GEN);
          }}
          onOpenPlanner={() => {
            setInitialLesson({
              level: videoLesson.level,
              subject: videoLesson.subject,
              lesson: videoLesson.lesson,
            });
            setVideoLesson(null);
            setActiveTab(AppTab.LESSON_PLANNER);
          }}
        />
      )}
    </div>
  );
};

export default App;
