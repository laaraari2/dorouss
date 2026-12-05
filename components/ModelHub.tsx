
import React, { useState } from 'react';
import { AIModel } from '../types';

interface ModelHubProps {
  onSelectModel: (model: AIModel) => void;
  activeModelId?: string;
  lang: 'ar' | 'fr';
}

const PRESET_MODELS: AIModel[] = [
  {
    id: 'math-expert',
    name: 'خبير الرياضيات',
    description: 'متخصص في شرح المفاهيم وحل المسائل الصعبة.',
    icon: 'fa-calculator',
    color: 'bg-blue-600',
    systemInstruction: 'أنت أستاذ رياضيات مغربي. تجيب بوضوح وتستخدم LaTeX.'
  },
  {
    id: 'pedagogy-expert',
    name: 'مستشار تربوي',
    description: 'خبير في علوم التربية وعلم النفس المدرسي.',
    icon: 'fa-user-graduate',
    color: 'bg-purple-600',
    systemInstruction: 'أنت مستشار تربوي خبير في النظام المغربي.'
  }
];

const ModelHub: React.FC<ModelHubProps> = ({ onSelectModel, activeModelId }) => {
  return (
    <div className="p-8 space-y-12 overflow-y-auto custom-scrollbar h-full bg-slate-950 text-right pb-20" dir="rtl">
      <header className="space-y-2">
        <h2 className="text-4xl font-black text-white">مركز الخبرات التربوية 🧠</h2>
        <p className="text-slate-400 font-bold">اختر التخصص الذي تحتاجه في مهامك التعليمية اليوم.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PRESET_MODELS.map(model => (
          <div 
            key={model.id}
            onClick={() => onSelectModel(model)}
            className={`group glass-panel p-8 rounded-[35px] cursor-pointer transition-all border-2 ${
              activeModelId === model.id ? 'border-indigo-500 bg-indigo-500/10' : 'border-transparent hover:border-slate-800'
            }`}
          >
            <div className={`w-14 h-14 rounded-2xl ${model.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
              <i className={`fa-solid ${model.icon} text-2xl text-white`}></i>
            </div>
            <h4 className="font-black text-xl mb-3 text-white">{model.name}</h4>
            <p className="text-sm text-slate-500 leading-relaxed font-bold">{model.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ModelHub;
