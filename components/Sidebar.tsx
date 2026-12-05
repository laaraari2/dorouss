
import React, { useState, useEffect } from 'react';
import { AppTab, Language } from '../types';
import { motion } from 'motion/react';
import { 
  Home, 
  BookOpen, 
  FileSignature, 
  FileText, 
  Zap, 
  Maximize, 
  Megaphone, 
  Sparkles, 
  Camera, 
  Library, 
  HelpCircle, 
  CircleDollarSign, 
  CloudUpload,
  GraduationCap,
  LayoutDashboard,
  BookMarked,
  Scan,
  MessageSquare,
  Image as ImageIcon,
  Video as VideoIcon,
  Mic,
  Settings
} from 'lucide-react';

interface SidebarProps {
  activeTab: AppTab | 'INVESTOR';
  setActiveTab: (tab: AppTab | 'INVESTOR') => void;
  isLoggedIn: boolean;
  lang: Language;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isLoggedIn, lang }) => {
  const isRTL = lang === 'ar';
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      const interval = setInterval(() => {
        setIsSyncing(true);
        setTimeout(() => setIsSyncing(false), 2000);
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  const labels: Record<string, string> = isRTL ? {
    dashboard: 'الرئيسية',
    curriculum: 'موسوعة المناهج',
    exam_gen: 'توليد الفروض',
    summary_gen: 'ملخصات الدروس',
    lessons: 'دروس المنهاج 🎬',
    quiz: 'كويز تفاعلي',
    marketing: 'التسويق والمبيعات',
    scanner: 'السكار المزدوج',
    lesson_plan: 'الجذاذات الذهبية',
    correction: 'التصحيح الآلي',
    library: 'المكتبة الرقمية',
    manual: 'دليل الاستخدام',
    invest: 'خطة الاستثمار',
    sync: 'مزامنة السحابة...',
    synced: 'جميع البيانات مؤمنة',
    welcome: 'مرحباً بك',
  } : {
    dashboard: 'Tableau de Bord',
    curriculum: 'Hub Curriculum',
    exam_gen: 'Générateur d’Examens',
    summary_gen: 'Résumés de Leçons',
    lessons: 'Leçons & Vidéos 🎬',
    quiz: 'Quiz Interactif',
    marketing: 'Marketing & Ventes',
    scanner: 'Scanner UI Dual',
    lesson_plan: 'Fiches Pédagogiques',
    correction: 'Correction Auto',
    library: 'Bibliothèque',
    manual: 'Guide d’utilisation',
    invest: 'Plan d’investissement',
    sync: 'Synchronisation...',
    synced: 'Données sécurisées',
    welcome: 'Bienvenue',
  };

  const menuItems = isLoggedIn ? [
    { id: AppTab.DASHBOARD, icon: LayoutDashboard, label: labels.dashboard },
    { id: AppTab.LESSONS, icon: BookOpen, label: labels.lessons },
    { id: AppTab.LESSON_PLANNER, icon: Sparkles, label: labels.lesson_plan },
    { id: AppTab.CURRICULUM_HUB, icon: BookMarked, label: labels.curriculum },
    { id: AppTab.EXAM_GEN, icon: FileSignature, label: labels.exam_gen },
    { id: AppTab.SUMMARY_GEN, icon: FileText, label: labels.summary_gen },
    { id: AppTab.QUIZ, icon: Zap, label: labels.quiz },
    { id: AppTab.SCANNER, icon: Scan, label: labels.scanner },
    { id: AppTab.CORRECTION, icon: Camera, label: labels.correction },
    { id: AppTab.LIBRARY, icon: Library, label: labels.library },
    { id: AppTab.MARKETING, icon: Megaphone, label: labels.marketing },
    { id: AppTab.APP_MANUAL, icon: HelpCircle, label: labels.manual },
    { id: 'INVESTOR', icon: CircleDollarSign, label: labels.invest },
  ] : [
    { id: AppTab.LANDING, icon: Home, label: labels.welcome },
    { id: AppTab.LESSONS, icon: BookOpen, label: labels.lessons },
    { id: AppTab.LESSON_PLANNER, icon: Sparkles, label: labels.lesson_plan },
    { id: AppTab.CURRICULUM_HUB, icon: BookMarked, label: labels.curriculum },
    { id: AppTab.EXAM_GEN, icon: FileSignature, label: labels.exam_gen },
    { id: AppTab.SUMMARY_GEN, icon: FileText, label: labels.summary_gen },
    { id: AppTab.QUIZ, icon: Zap, label: labels.quiz },
    { id: AppTab.CORRECTION, icon: Camera, label: labels.correction },
    { id: AppTab.MARKETING, icon: Megaphone, label: labels.marketing },
    { id: AppTab.APP_MANUAL, icon: HelpCircle, label: labels.manual },
    { id: 'INVESTOR', icon: CircleDollarSign, label: labels.invest },
  ];

  return (
    <div className={`w-20 md:w-72 flex flex-col glass-panel h-full ${isRTL ? 'border-l' : 'border-r'} border-white/5 no-print z-50 transition-all duration-300`}>
      <div className="p-6 md:p-8 flex items-center gap-4">
        <motion.div 
          whileHover={{ rotate: 10, scale: 1.1 }}
          className="w-10 h-10 md:w-14 md:h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center shadow-2xl shadow-indigo-600/40 cursor-pointer"
        >
          <GraduationCap size={28} className="text-white" />
        </motion.div>
        <div className="hidden md:block">
          <h1 className="font-black text-xl tracking-tighter uppercase leading-none bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            {isRTL ? 'أستاذ المغرب' : 'PROF MAROC'}
          </h1>
          <p className="text-[9px] text-indigo-400 font-black tracking-[0.2em] mt-1 uppercase">Mustapha Laaraari</p>
        </div>
      </div>
      
      <nav className="flex-1 mt-6 px-3 md:px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as any)}
            className={`w-full flex items-center gap-4 px-4 py-3.5 md:px-5 md:py-4 rounded-2xl transition-all duration-300 group relative ${
              activeTab === item.id
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30'
                : 'hover:bg-white/5 text-slate-400 hover:text-slate-100'
            }`}
          >
            {activeTab === item.id && (
              <motion.div 
                layoutId="activeTab"
                className="absolute inset-0 bg-indigo-600 rounded-2xl -z-10"
              />
            )}
            <item.icon size={22} className={`shrink-0 group-hover:scale-110 transition-transform ${activeTab === item.id ? 'text-white' : 'text-slate-500'}`} />
            <span className={`hidden md:block font-bold text-sm truncate ${isRTL ? 'text-right' : 'text-left'}`}>
              {item.label}
            </span>
          </button>
        ))}
      </nav>
      
      <div className="p-4 md:p-6 border-t border-white/5">
        <div className="hidden md:block mb-6 p-4 bg-slate-900/50 border border-white/5 rounded-2xl">
           <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{isSyncing ? labels.sync : labels.synced}</span>
              <CloudUpload size={14} className={`${isSyncing ? 'text-indigo-500 animate-bounce' : 'text-emerald-500'}`} />
           </div>
           <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: '33%' }}
                animate={{ width: isSyncing ? '100%' : '33%' }}
                className="h-full bg-indigo-500"
              />
           </div>
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="text-[8px] text-slate-600 font-black uppercase tracking-[0.2em]">Design by</p>
          <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.1em]">LAARAARI MUSTAPHA</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

