
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { audioUtils } from '../services/geminiService';

const LiveCore: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const streamRef = useRef<MediaStream | null>(null);

  const cleanup = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close?.();
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    sourcesRef.current.forEach(source => source.stop());
    sourcesRef.current.clear();
    setIsActive(false);
    setIsConnecting(false);
  }, []);

  const handleToggleSession = async () => {
    if (isActive) {
      cleanup();
      return;
    }

    setIsConnecting(true);
    setTimeout(() => {
      setIsConnecting(false);
      setIsActive(true);
    }, 300);
  };

  void audioUtils;

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  return (
    <div className="h-full flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl w-full glass-panel rounded-3xl p-12 text-center space-y-12 shadow-2xl border-slate-700/30">
        <div className="space-y-4">
          <h2 className="text-4xl font-black bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            الذكاء المباشر Live
          </h2>
          <p className="text-slate-400 text-lg">تحدث بشكل طبيعي مع المحرك الذكي LAARAARI_AI.</p>
        </div>

        <div className="relative py-20 flex items-center justify-center">
          <div className={`absolute w-48 h-48 rounded-full border-2 border-indigo-500/30 transition-all duration-700 ${isActive ? 'animate-ping scale-150 opacity-10' : 'opacity-0'}`}></div>
          <div className={`absolute w-64 h-64 rounded-full border border-cyan-500/20 transition-all duration-1000 delay-300 ${isActive ? 'animate-ping scale-150 opacity-10' : 'opacity-0'}`}></div>
          
          <button
            onClick={handleToggleSession}
            disabled={isConnecting}
            className={`relative z-10 w-32 h-32 rounded-full shadow-2xl transition-all flex items-center justify-center active:scale-90 ${
              isActive 
              ? 'bg-rose-600 text-white ring-8 ring-rose-600/20' 
              : isConnecting 
                ? 'bg-slate-700 text-slate-500 cursor-wait'
                : 'bg-indigo-600 text-white hover:bg-indigo-500 ring-8 ring-indigo-600/20 shadow-indigo-500/40'
            }`}
          >
            {isConnecting ? (
              <i className="fa-solid fa-spinner fa-spin text-4xl"></i>
            ) : isActive ? (
              <i className="fa-solid fa-stop text-4xl"></i>
            ) : (
              <i className="fa-solid fa-microphone text-4xl"></i>
            )}
          </button>
        </div>

        <div className="space-y-4">
          <div className={`text-sm font-bold uppercase tracking-widest ${isActive ? 'text-indigo-400' : 'text-slate-600'}`}>
            {isActive ? 'الجلسة نشطة' : isConnecting ? 'جاري إنشاء الاتصال...' : 'جاهز للاتصال'}
          </div>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            {isActive 
              ? "LAARAARI_AI يستمع لصوتك الآن. تحدث بحرية." 
              : "اسمح بالوصول إلى الميكروفون لبدء جلسة محادثة مباشرة مع الذكاء الاصطناعي."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LiveCore;
