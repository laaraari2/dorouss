
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';
import { Language } from '../types';

interface ParentConnectProps {
  lang: Language;
}

const ParentConnect: React.FC<ParentConnectProps> = ({ lang }) => {
  const [studentName, setStudentName] = useState('');
  const [subject, setSubject] = useState('الرياضيات');
  const [performance, setPerformance] = useState('');
  const [report, setReport] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!studentName || !performance) return;
    setIsLoading(true);
    const res = await GeminiService.generateParentReport(studentName, subject, performance);
    setReport(res);
    setIsLoading(false);
  };

  const copyToClipboard = () => {
    if (report) {
      navigator.clipboard.writeText(report);
      alert('تم نسخ التقرير! يمكنك الآن لصقه في واتساب.');
    }
  };

  return (
    <div className="h-full p-8 overflow-y-auto bg-slate-950 text-right custom-scrollbar" dir="rtl">
      <div className="max-w-2xl mx-auto space-y-10">
        <header className="text-center">
          <div className="w-20 h-20 bg-emerald-600/20 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/30">
            <i className="fa-brands fa-whatsapp text-4xl text-emerald-500"></i>
          </div>
          <h2 className="text-3xl font-black text-white">تواصل ذكي مع الأولياء</h2>
          <p className="text-slate-500 mt-2">حوّل النتائج إلى تقارير مشجعة ومهنية للأسر.</p>
        </header>

        <div className="glass-panel p-8 rounded-3xl border-slate-800 space-y-6">
          <div className="space-y-4">
            <input type="text" placeholder="اسم التلميذ(ة)" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white" />
            <input type="text" placeholder="المادة" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white" />
            <textarea placeholder="وصف للأداء (مثال: لديه صعوبة في النشر والتبسيط لكنه يشارك بفعالية)" value={performance} onChange={(e) => setPerformance(e.target.value)} className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white resize-none" />
          </div>
          <button onClick={handleGenerate} disabled={isLoading} className="w-full py-4 bg-emerald-600 rounded-2xl font-black hover:bg-emerald-500 transition-all">
            {isLoading ? <i className="fa-solid fa-spinner fa-spin mr-2"></i> : <i className="fa-solid fa-paper-plane mr-2"></i>}
            توليد رسالة التقرير
          </button>
        </div>

        {report && (
          <div className="glass-panel p-8 rounded-3xl border-emerald-500/30 bg-emerald-500/5 space-y-6 animate-in zoom-in-95">
             <div className="prose prose-invert max-w-none text-slate-200 text-sm leading-loose whitespace-pre-wrap font-bold italic">
               {report}
             </div>
             <button onClick={copyToClipboard} className="w-full py-3 bg-white text-slate-950 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">
               نسخ الرسالة لواتساب <i className="fa-solid fa-copy ml-2"></i>
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentConnect;
