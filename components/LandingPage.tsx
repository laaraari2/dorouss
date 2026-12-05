
import React from 'react';
import { PricingPlan, Language, AppTab } from '../types';
import { motion } from 'motion/react';
import { Sparkles, Zap, GraduationCap, Calculator, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: (tab?: AppTab) => void;
  lang: Language;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, lang }) => {
  const isRTL = lang === 'ar';

  const labels = isRTL ? {
    badge: 'بواسطة المطور: لعرعري مصطفى (LAARAARI MUSTAPHA)',
    hero_title_1: 'وفّر وقتك الثمين وابتكر',
    hero_title_2: 'فروضاً مثالية',
    hero_title_3: 'في ثوانٍ',
    hero_sub: 'المنصة الأولى والوحيدة في المغرب التي تفهم "المنهاج الوطني" بدقة. نساعدك في إعداد الفروض، الامتحانات، والكويزات التفاعلية بجودة احترافية.',
    start_btn: 'ابدأ الآن مجاناً',
    quiz_btn: 'جرب الكويز التفاعلي ⚡',
    plan_btn: 'الجذاذات التربوية 📋',
    feat_1_title: 'دقة المناهج',
    feat_1_desc: 'خوارزميات مدربة على كافة المستويات من الابتدائي إلى الباكالوريا.',
    feat_2_title: 'دعم LaTeX',
    feat_2_desc: 'توليد معادلات رياضية وفيزيائية معقدة بدقة الطباعة العالمية.',
    feat_3_title: 'توفير الجهد',
    feat_3_desc: 'ما كان يستغرق ساعات، أصبح الآن يتطلب ضغطة زر واحدة فقط.',
    footer_rights: '© 2026-2027 منصة أستاذ المغرب - جميع الحقوق محفوظة',
    footer_dev: 'تطوير وإشراف: لعرعري مصطفى | LAARAARI MUSTAPHA'
  } : {
    badge: 'Développé par : LAARAARI MUSTAPHA',
    hero_title_1: 'Gagnez du temps et créez des',
    hero_title_2: 'examens parfaits',
    hero_title_3: 'en quelques secondes',
    hero_sub: 'La première plateforme au Maroc qui comprend précisément le curriculum national. Nous vous aidons à préparer des examens, corrections et quiz interactifs.',
    start_btn: 'Commencer gratuitement',
    quiz_btn: 'Essayer le Quiz ⚡',
    plan_btn: 'Fiches Pédagogiques 📋',
    feat_1_title: 'Curriculum précis',
    feat_1_desc: 'Algorithmes entraînés sur tous les niveaux, du primaire au Baccalauréat.',
    feat_2_title: 'Support LaTeX',
    feat_2_desc: 'Génération d’équations complexes avec une précision d’impression mondiale.',
    feat_3_title: 'Économie d’effort',
    feat_3_desc: 'Ce qui prenait des heures ne nécessite plus qu’un seul clic.',
    footer_rights: '© 2026-2027 Plateforme PROF MAROC - Tous droits réservés',
    footer_dev: 'Développement : LAARAARI MUSTAPHA'
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className={`flex-1 overflow-y-auto custom-scrollbar bg-slate-950 pb-20 ${isRTL ? 'text-right' : 'text-left'}`}>
      <section className="relative pt-32 pb-20 px-8 overflow-hidden">
        {/* Background Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-600/30 blur-[120px] rounded-full"></div>
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-emerald-600/10 blur-[100px] rounded-full"></div>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-6xl mx-auto text-center space-y-10 relative z-10"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600/10 border border-indigo-500/20 rounded-full text-indigo-400 text-xs font-black uppercase tracking-widest mb-4">
             <Sparkles size={14} />
             {labels.badge}
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-5xl md:text-8xl font-black tracking-tight leading-[1.1] bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
            {labels.hero_title_1} <br /> 
            <span className="text-indigo-500 relative inline-block">
              {labels.hero_title_2}
              <svg className="absolute -bottom-2 left-0 w-full h-3 text-indigo-500/30" viewBox="0 0 100 12" preserveAspectRatio="none">
                <path d="M0,10 Q50,0 100,10" stroke="currentColor" strokeWidth="4" fill="none" />
              </svg>
            </span> <br />
            {labels.hero_title_3}
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium">
            {labels.hero_sub}
          </motion.p>
          
          <motion.div variants={itemVariants} className={`flex flex-col sm:flex-row justify-center gap-4 pt-10 ${isRTL ? '' : 'flex-row-reverse'}`}>
            <button 
              onClick={() => onGetStarted(AppTab.LESSON_PLANNER)} 
              className="group px-8 py-4 bg-amber-500 text-slate-950 rounded-2xl font-black text-lg hover:bg-amber-400 transition-all shadow-2xl shadow-amber-500/30 active:scale-95 flex items-center justify-center gap-3"
            >
              <Sparkles size={20} className="group-hover:animate-spin" />
              {labels.plan_btn}
            </button>
            <button 
              onClick={() => onGetStarted(AppTab.EXAM_GEN)} 
              className="group px-8 py-4 bg-indigo-600 rounded-2xl font-black text-lg hover:bg-indigo-500 transition-all shadow-2xl shadow-indigo-600/40 active:scale-95 flex items-center justify-center gap-3 text-white"
            >
              {labels.start_btn} 
              <Zap size={20} className="group-hover:animate-pulse" />
            </button>
            <button 
              onClick={() => onGetStarted(AppTab.QUIZ)}
              className="px-8 py-4 bg-slate-900 text-white border border-slate-800 rounded-2xl font-black text-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-3 shadow-xl"
            >
              {labels.quiz_btn}
            </button>
          </motion.div>
        </motion.div>
      </section>

      <section className="py-24 px-8 relative">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
           {[
             { title: labels.feat_1_title, desc: labels.feat_1_desc, icon: GraduationCap, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
             { title: labels.feat_2_title, desc: labels.feat_2_desc, icon: Calculator, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
             { title: labels.feat_3_title, desc: labels.feat_3_desc, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
           ].map((feat, i) => (
             <motion.div 
               key={i}
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ delay: i * 0.1 }}
               className={`glass-panel p-10 rounded-[40px] space-y-6 hover:border-indigo-500/50 transition-all group relative overflow-hidden ${isRTL ? '' : 'text-left'}`}
             >
                <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} w-24 h-24 ${feat.bg} blur-3xl rounded-full -translate-y-12 translate-x-12 opacity-50`}></div>
                
                <div className={`w-16 h-16 rounded-2xl ${feat.bg} flex items-center justify-center ${feat.color} text-3xl group-hover:scale-110 transition-transform relative z-10`}>
                   <feat.icon size={32} />
                </div>
                <h3 className="text-2xl font-black relative z-10">{feat.title}</h3>
                <p className="text-slate-400 text-base leading-relaxed font-medium relative z-10">{feat.desc}</p>
                
                <div className={`pt-4 flex items-center gap-2 text-xs font-black uppercase tracking-widest ${feat.color} opacity-0 group-hover:opacity-100 transition-opacity`}>
                  {isRTL ? 'اكتشف المزيد' : 'En savoir plus'}
                  <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
                </div>
             </motion.div>
           ))}
        </div>
      </section>

      <section className="py-24 px-8 bg-slate-900/30 border-y border-white/5">
        <div className="max-w-4xl mx-auto text-center space-y-12">
          <h2 className="text-4xl md:text-5xl font-black tracking-tight">
            {isRTL ? 'لماذا يختارنا آلاف الأساتذة؟' : 'Pourquoi des milliers de profs nous choisissent ?'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
            {[
              isRTL ? 'تغطية شاملة لجميع المستويات (ابتدائي، إعدادي، ثانوي)' : 'Couverture complète tous niveaux',
              isRTL ? 'دعم كامل للغة العربية والفرنسية (BIOF)' : 'Support complet Arabe et Français (BIOF)',
              isRTL ? 'تصدير الفروض بصيغة PDF جاهزة للطباعة' : 'Export PDF prêt à l\'impression',
              isRTL ? 'تحديثات مستمرة تواكب مستجدات المنهاج' : 'Mises à jour constantes du curriculum',
            ].map((text, i) => (
              <div key={i} className={`flex items-center gap-4 p-6 bg-slate-950/50 rounded-2xl border border-white/5 ${isRTL ? 'flex-row' : 'flex-row-reverse text-left'}`}>
                <CheckCircle2 className="text-emerald-500 shrink-0" size={24} />
                <span className="font-bold text-slate-200">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-20 px-8 border-t border-slate-800/50 text-center relative overflow-hidden">
         <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-64 bg-indigo-600/5 blur-[100px] rounded-full pointer-events-none"></div>
         
         <div className="max-w-6xl mx-auto relative z-10">
           <div className="w-16 h-16 rounded-2xl bg-indigo-600 mx-auto mb-8 flex items-center justify-center shadow-2xl shadow-indigo-600/40">
             <GraduationCap size={32} className="text-white" />
           </div>
           
           <p className="text-slate-400 text-sm font-medium">
             {labels.footer_rights}
           </p>
           <p className="text-indigo-400 text-xs font-black mt-4 uppercase tracking-[0.2em]">
             {labels.footer_dev}
           </p>
         </div>
      </footer>
    </div>
  );
};

export default LandingPage;

