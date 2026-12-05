
import React from 'react';
import { UserStats } from '../types';

const AdminDashboard: React.FC = () => {
  const stats: UserStats = {
    totalUsers: 1240,
    activeSubscriptions: 450,
    monthlyRevenue: 89500, // DH
    apiCosts: 1200 // DH (This is why it's profitable!)
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">لوحة التحكم (المدير)</h2>
        <div className="px-4 py-2 bg-green-500/10 text-green-500 rounded-lg border border-green-500/20 text-sm font-bold">
          السيستيم خدام مزيان <i className="fa-solid fa-circle-check ml-2"></i>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'مجموع المستخدمين', value: stats.totalUsers, icon: 'fa-users', color: 'text-blue-500' },
          { label: 'المشتركين الفاعلين', value: stats.activeSubscriptions, icon: 'fa-credit-card', color: 'text-indigo-500' },
          { label: 'الأرباح الشهرية', value: `${stats.monthlyRevenue} DH`, icon: 'fa-sack-dollar', color: 'text-green-500' },
          { label: 'تكاليف الـ API', value: `${stats.apiCosts} DH`, icon: 'fa-server', color: 'text-red-500' },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl space-y-4">
            <div className="flex justify-between items-center">
              <i className={`fa-solid ${stat.icon} text-2xl ${stat.color}`}></i>
              <span className="text-xs text-slate-500">+12% هاد الشهر</span>
            </div>
            <div>
              <p className="text-slate-500 text-sm">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-slate-800">
          <h3 className="font-bold">آخر المشتركين الجدد</h3>
        </div>
        <table className="w-full text-left">
          <thead className="bg-slate-900/50 text-slate-500 text-sm uppercase">
            <tr>
              <th className="p-4">المستخدم</th>
              <th className="p-4">العرض</th>
              <th className="p-4">الحالة</th>
              <th className="p-4">التاريخ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {[
              { name: 'ياسين العلمي', plan: 'Pro', status: 'Paid', date: '2023-10-25' },
              { name: 'سارة بناني', plan: 'Enterprise', status: 'Paid', date: '2023-10-24' },
              { name: 'كريم مروان', plan: 'Starter', status: 'Free', date: '2023-10-24' },
            ].map((u, i) => (
              <tr key={i} className="hover:bg-slate-900/30 transition-colors">
                <td className="p-4 font-medium">{u.name}</td>
                <td className="p-4 text-slate-400">{u.plan}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${u.status === 'Paid' ? 'bg-green-500/10 text-green-500' : 'bg-slate-500/10 text-slate-500'}`}>
                    {u.status}
                  </span>
                </td>
                <td className="p-4 text-slate-500 text-sm">{u.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
