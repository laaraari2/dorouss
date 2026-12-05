
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { Language } from '../types';
import { QRCodeSVG } from 'qrcode.react';

interface ResourceLibraryProps {
  lang: Language;
}

const ResourceLibrary: React.FC<ResourceLibraryProps> = ({ lang }) => {
  const [filter, setFilter] = useState<'ALL' | 'EXAMS' | 'PLANS'>('ALL');
  const [resources, setResources] = useState<any[]>([]);
  const [selectedQR, setSelectedQR] = useState<any>(null);

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = () => {
    const saved = GeminiService.getLibraryItems();
    const mocks = [
      { id: 'm1', type: 'PLAN', title: 'جذاذة درس مبرهنة فيتاغورس', level: 'الثالثة إعدادي', date: '28/10/2023', subject: 'الرياضيات' },
      { id: 'm2', type: 'EXAM', title: 'فرض محروس رقم 1 - الدورة الأولى', level: 'الثانية باك', date: '25/10/2023', subject: 'الفيزياء' },
    ];
    setResources([...saved, ...mocks]);
  };

  const filtered = resources.filter(r => 
    filter === 'ALL' || (filter === 'EXAMS' && r.type === 'EXAM') || (filter === 'PLANS' && r.type === 'PLAN')
  );

  return (
    <div className="h-full p-8 overflow-y-auto bg-slate-950 text-right custom-scrollbar" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-10">
        <header className="flex justify-between items-end">
          <div className="space-y-2">
            <h2 className="text-4xl font-black text-white">المكتبة الرقمية (Qrok Library)</h2>
            <p className="text-slate-500 font-bold">أرشيفك البيداغوجي، متاح للمشاركة عبر الأكواد السريعة.</p>
          </div>
          <div className="flex gap-2 bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800">
            {['ALL', 'PLANS', 'EXAMS'].map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f as any)} 
                className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all ${filter === f ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}
              >
                {f === 'ALL' ? 'الأرشيف' : f === 'PLANS' ? 'الجذاذات' : 'الفروض'}
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in">
          {filtered.map(res => (
            <div key={res.id} className="glass-panel p-6 rounded-[35px] border-slate-800 hover:border-indigo-500/50 transition-all group relative overflow-hidden flex flex-col h-full">
              <div className="flex justify-between items-start mb-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${res.type === 'PLAN' ? 'bg-indigo-600/10 text-indigo-500' : 'bg-emerald-600/10 text-emerald-500'}`}>
                    <i className={`fa-solid ${res.type === 'PLAN' ? 'fa-book-open-reader' : 'fa-file-signature'} text-2xl`}></i>
                </div>
                <button onClick={() => setSelectedQR(res)} className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-slate-500 hover:text-white transition-colors">
                  <i className="fa-solid fa-qrcode"></i>
                </button>
              </div>

              <h3 className="text-xl font-black text-white mb-4">{res.title}</h3>
              
              <div className="mt-auto pt-6 border-t border-slate-800/50 flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-full text-[10px] text-slate-400 font-black">{res.level}</span>
                  <span className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-full text-[10px] text-slate-400 font-black">{res.subject}</span>
              </div>
            </div>
          ))}
        </div>

        {selectedQR && (
          <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-6">
            <div className="glass-panel p-10 rounded-[45px] border-indigo-500/30 text-center space-y-8 animate-in zoom-in-95">
              <h3 className="text-2xl font-black text-white">كود المشاركة السريع (Qrok)</h3>
              <div className="bg-white p-6 rounded-[30px] inline-block shadow-2xl">
                <QRCodeSVG value={`https://prof-maroc.ai/share/${selectedQR.id}`} size={200} includeMargin />
              </div>
              <div className="space-y-2">
                <p className="text-slate-400 font-bold">{selectedQR.title}</p>
                <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">امسح الكود لمعاينة المورد</p>
              </div>
              <button onClick={() => setSelectedQR(null)} className="w-full py-4 bg-slate-800 text-white rounded-2xl font-black">إغلاق</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourceLibrary;
