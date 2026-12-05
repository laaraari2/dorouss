
import React, { useState } from 'react';

const InvestorRoadmap: React.FC = () => {
  const [projectedUsers, setProjectedUsers] = useState(1000);
  const [price, setPrice] = useState(149);
  
  const monthlyRevenue = projectedUsers * price;
  const annualRevenue = monthlyRevenue * 12;

  return (
    <div className="p-8 space-y-10 overflow-y-auto custom-scrollbar h-full bg-slate-950 text-right" dir="rtl">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-4xl font-black text-white mb-2">خطة الاستثمار: أستاذ المغرب</h2>
            <p className="text-indigo-400 font-bold">المبتكر والمطور: لعرعري مصطفى (LAARAARI MUSTAPHA)</p>
          </div>
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-600/40 rotate-6">
            <i className="fa-solid fa-chart-line-up text-3xl text-white"></i>
          </div>
        </div>

        {/* Revenue Simulator */}
        <div className="glass-panel p-10 rounded-[40px] border-indigo-500/20 bg-indigo-500/5 mb-12">
          <h3 className="text-2xl font-black text-white mb-8">محاكي الأرباح التفاعلي (Profit Simulator)</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div>
                <div className="flex justify-between mb-4">
                  <label className="text-slate-400 font-bold">عدد المشتركين:</label>
                  <span className="text-indigo-400 font-black">{projectedUsers.toLocaleString()}</span>
                </div>
                <input 
                  type="range" min="100" max="50000" step="100"
                  value={projectedUsers} onChange={(e) => setProjectedUsers(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-4">
                  <label className="text-slate-400 font-bold">ثمن الاشتراك الشهري (DH):</label>
                  <span className="text-emerald-400 font-black">{price} DH</span>
                </div>
                <input 
                  type="range" min="49" max="499" step="10"
                  value={price} onChange={(e) => setPrice(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>

            <div className="bg-slate-900/80 p-8 rounded-3xl border border-slate-700 text-center">
               <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">الدخل السنوي المتوقع (ARR)</p>
               <p className="text-5xl font-black text-white tabular-nums">{annualRevenue.toLocaleString()} <span className="text-xl text-indigo-500">DH</span></p>
               <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-slate-500">هامش الربح</p>
                    <p className="text-lg font-black text-emerald-500">92%</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">تكلفة الاستحواذ</p>
                    <p className="text-lg font-black text-rose-500">Low</p>
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Roadmap Steps */}
        <div className="space-y-8">
          <h3 className="text-2xl font-black text-white">خارطة الطريق التقنية (Tech Roadmap)</h3>
          <div className="relative border-r-2 border-slate-800 pr-8 space-y-12 py-4">
            <div className="relative">
              <div className="absolute -right-[41px] top-0 w-5 h-5 rounded-full bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.6)]"></div>
              <h4 className="text-xl font-bold text-white">المرحلة 1: النموذج الأولي الذكي (حاليّاً)</h4>
              <p className="text-slate-400 mt-2 leading-relaxed">بناء محرك الذكاء الاصطناعي القادر على فهم المناهج المغربية وتوليد الفروض وتصحيحها آلياً.</p>
            </div>
            <div className="relative opacity-50">
              <div className="absolute -right-[41px] top-0 w-5 h-5 rounded-full bg-slate-800 border-4 border-slate-900"></div>
              <h4 className="text-xl font-bold text-slate-300">المرحلة 2: منصة B2B للمدارس</h4>
              <p className="text-slate-500 mt-2 leading-relaxed">تطوير لوحة تحكم خاصة لمديري المدارس لتتبع أداء الأساتذة وتوحيد جودة الامتحانات عبر المؤسسة.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestorRoadmap;
