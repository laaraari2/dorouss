
import React from 'react';
import { TeacherStats, Language, AppTab } from '../types';
import { motion } from 'motion/react';
import { 
  Crown, 
  FilePlus, 
  FileText, 
  Zap, 
  Sparkles, 
  Clock, 
  GraduationCap, 
  CheckCircle2, 
  Archive, 
  PlusCircle,
  Calculator,
  Atom,
  TrendingUp,
  ArrowRight
} from 'lucide-react';

interface DashboardProps {
  lang: Language;
  onNavigate?: (tab: AppTab) => void;
}

const TeacherDashboard: React.FC<DashboardProps> = ({ lang, onNavigate }) => {
  const isRTL = lang === 'ar';
  
  const stats: TeacherStats = {
    examsCreated: 42,
    studentsHelped: 1250,
    timeSaved: isRTL ? '120 ساعة' : '120 Heures',
    plan: 'Pro'
  };

  const labels = isRTL ? {
    welcome: 'أهلاً بك، أستاذ(ة) العلمي! 👋',
    sub: 'حسابك نشط ضمن باقة "أستاذ المغرب الذهبية".',
    membership: 'عضوية ذهبية (SaaS)',
    expires: 'تجديد الاشتراك بعد 210 يوم',
    quick_exam: 'فرض جديد',
    quick_quiz: 'كويز سريع',
    quick_summary: 'ملخص درس',
    quick_plan: 'جذاذة ذهبية',
    stat_exams: 'فروض منجزة',
    stat_exams_sub: '+5 هذا الأسبوع',
    stat_time: 'وقت موفر',
    stat_time_sub: 'بفضل لعرعري AI',
    stat_students: 'تلاميذ مستفيدون',
    stat_students_sub: 'عبر كافة المستويات',
    recent: 'آخر الإنجازات الرقمية',
    archive: 'الأرشيف السحابي',
    ready: 'هل أنت مستعد لتوفير الوقت؟',
    ready_sub: 'استخدم الذكاء الاصطناعي لتقليل ضغط العمل البيداغوجي اليومي.',
    start_btn: 'ابدأ الإنتاج الآن'
  } : {
    welcome: 'Bienvenue, Prof. EL ALAMI ! 👋',
    sub: 'Votre compte est actif en mode "PROF MAROC GOLD".',
    membership: 'ABONNEMENT GOLD',
    expires: 'Renouvellement dans 210 jours',
    quick_exam: 'Nouvel Examen',
    quick_quiz: 'Quiz Rapide',
    quick_summary: 'Résumé Leçon',
    quick_plan: 'Fiche Or',
    stat_exams: 'Examens créés',
    stat_exams_sub: '+5 cette semaine',
    stat_time: 'Temps gagné',
    stat_time_sub: 'Grâce à LAARAARI AI',
    stat_students: 'Élèves aidés',
    stat_students_sub: 'Tous niveaux confondus',
    recent: 'Réalisations récentes',
    archive: 'Archives Cloud',
    ready: 'Prêt à optimiser ?',
    ready_sub: 'Utilisez l\'IA pour réduire votre charge de travail quotidienne.',
    start_btn: 'Démarrer la création'
  };

  const quickActions = [
    { id: AppTab.EXAM_GEN, label: labels.quick_exam, icon: FilePlus, color: 'bg-indigo-600', shadow: 'shadow-indigo-600/20' },
    { id: AppTab.SUMMARY_GEN, label: labels.quick_summary, icon: FileText, color: 'bg-emerald-600', shadow: 'shadow-emerald-600/20' },
    { id: AppTab.QUIZ, label: labels.quick_quiz, icon: Zap, color: 'bg-amber-500', shadow: 'shadow-amber-500/20' },
    { id: AppTab.LESSON_PLANNER, label: labels.quick_plan, icon: Sparkles, color: 'bg-indigo-400', shadow: 'shadow-indigo-400/20' },
  ];

  return (
    <div className={`p-6 md:p-10 space-y-10 custom-scrollbar overflow-y-auto h-full ${isRTL ? 'text-right' : 'text-left'}`}>
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
      >
        <div>
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight">{labels.welcome}</h2>
          <p className="text-slate-400 mt-2 font-medium text-lg">{labels.sub}</p>
        </div>
        <div className="flex items-center gap-4 bg-slate-900/50 p-3 rounded-2xl border border-white/5 backdrop-blur-md">
          <div className="w-12 h-12 rounded-xl bg-indigo-600/20 flex items-center justify-center text-indigo-400 shadow-inner">
            <Crown size={24} />
          </div>
          <div className={isRTL ? 'pr-2' : 'pl-2'}>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{labels.membership}</p>
            <p className="text-sm font-bold text-white">{labels.expires}</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {quickActions.map((action, i) => (
          <motion.button 
            key={i} 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onNavigate && onNavigate(action.id)}
            className={`flex items-center gap-4 p-5 glass-panel rounded-3xl hover:border-indigo-500/50 transition-all group relative overflow-hidden ${isRTL ? '' : 'flex-row-reverse text-right'}`}
          >
            <div className={`absolute inset-0 ${action.color} opacity-0 group-hover:opacity-5 transition-opacity`}></div>
            <div className={`w-12 h-12 rounded-2xl ${action.color} flex items-center justify-center text-white shadow-lg ${action.shadow} group-hover:scale-110 transition-transform relative z-10`}>
              <action.icon size={24} />
            </div>
            <span className="font-black text-sm text-slate-200 relative z-10">{action.label}</span>
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: labels.stat_exams, value: stats.examsCreated, sub: labels.stat_exams_sub, icon: FileText, color: 'text-indigo-500', bg: 'bg-indigo-500/5' },
          { label: labels.stat_time, value: stats.timeSaved, sub: labels.stat_time_sub, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/5' },
          { label: labels.stat_students, value: stats.studentsHelped, sub: labels.stat_students_sub, icon: GraduationCap, color: 'text-emerald-500', bg: 'bg-emerald-500/5' },
        ].map((stat, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className={`glass-panel p-8 rounded-[40px] relative overflow-hidden group border-white/5 ${stat.bg}`}
          >
            <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} w-2 h-full bg-current opacity-20`}></div>
            <div className={`flex justify-between items-start ${isRTL ? '' : 'flex-row-reverse'}`}>
              <div className="space-y-2">
                <p className="text-slate-500 font-black text-xs uppercase tracking-widest">{stat.label}</p>
                <p className="text-5xl font-black text-white tracking-tighter font-mono">{stat.value}</p>
              </div>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-slate-900 border border-white/5 shadow-2xl ${stat.color}`}>
                <stat.icon size={28} />
              </div>
            </div>
            <div className={`mt-8 flex items-center gap-2 text-xs font-bold text-slate-500 ${isRTL ? '' : 'flex-row-reverse'}`}>
               <CheckCircle2 size={14} className="text-emerald-500" />
               {stat.sub}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 glass-panel rounded-[40px] overflow-hidden border-white/5"
        >
          <div className={`p-8 border-b border-white/5 flex justify-between items-center bg-white/5 ${isRTL ? '' : 'flex-row-reverse'}`}>
            <div className="flex items-center gap-3">
              <TrendingUp size={20} className="text-indigo-500" />
              <h3 className="font-black text-xl">{labels.recent}</h3>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-[10px] font-black uppercase text-indigo-400 transition-colors">
              <Archive size={14} />
              {labels.archive}
            </button>
          </div>
          <div className="p-6 space-y-3">
            {[
              { name: isRTL ? 'الفرض 1 - المتتاليات' : 'Contrôle 1 - Suites', level: '2 BAC', date: isRTL ? 'منذ يومين' : 'Il y a 2j', icon: Calculator, color: 'text-indigo-400' },
              { name: isRTL ? 'امتحان تجريبي - الفيزياء' : 'Exam Blanc - Physique', level: '2 BAC', date: isRTL ? 'منذ 4 أيام' : 'Il y a 4j', icon: Atom, color: 'text-emerald-400' },
              { name: isRTL ? 'جذاذة مبرهنة فيتاغورس' : 'Fiche Thalès', level: '3 AC', date: isRTL ? 'منذ أسبوع' : 'Il y a 1sem', icon: Sparkles, color: 'text-amber-400' },
            ].map((item, i) => (
              <div key={i} className={`flex items-center justify-between p-5 hover:bg-white/5 rounded-3xl transition-all cursor-pointer border border-transparent hover:border-white/5 group ${isRTL ? '' : 'flex-row-reverse'}`}>
                <div className={`flex items-center gap-5 ${isRTL ? '' : 'flex-row-reverse text-right'}`}>
                  <div className={`w-12 h-12 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform`}>
                    <item.icon size={24} />
                  </div>
                  <div>
                    <p className="font-black text-base text-slate-100">{item.name}</p>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mt-1">{item.level}</p>
                  </div>
                </div>
                <p className="text-xs font-bold text-slate-600 font-mono">{item.date}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel rounded-[40px] p-10 flex flex-col items-center justify-center text-center space-y-8 relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-indigo-600 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity"></div>
          <div className="w-24 h-24 rounded-[32px] bg-indigo-600/20 flex items-center justify-center text-indigo-500 shadow-2xl shadow-indigo-600/20 rotate-12 group-hover:rotate-0 transition-all duration-500">
             <PlusCircle size={48} />
          </div>
          <div className="space-y-3">
            <h3 className="text-3xl font-black text-white leading-tight">{labels.ready}</h3>
            <p className="text-slate-400 text-base max-w-xs leading-relaxed font-medium">{labels.ready_sub}</p>
          </div>
          <button 
            onClick={() => onNavigate && onNavigate(AppTab.EXAM_GEN)} 
            className="w-full py-5 bg-indigo-600 text-white rounded-[24px] font-black text-lg shadow-2xl shadow-indigo-600/40 hover:bg-indigo-500 transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            {labels.start_btn}
            <ArrowRight size={20} className={isRTL ? 'rotate-180' : ''} />
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default TeacherDashboard;

