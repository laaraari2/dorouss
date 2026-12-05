import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  X,
  CheckCircle2,
  XCircle,
  Sparkles,
  FileText,
  ClipboardList,
  Bookmark,
  Loader2,
  RotateCcw,
  Film,
  HelpCircle,
  Gauge,
} from 'lucide-react';
import { GeminiService, audioUtils } from '../services/geminiService';
import { InteractiveLesson, InteractiveScene, Language } from '../types';

interface InteractiveLessonPlayerProps {
  level: string;
  subject: string;
  lessonTitle: string;
  isInternational?: boolean;
  lang: Language;
  onClose: () => void;
  onOpenSummary?: () => void;
  onOpenPlanner?: () => void;
}

const SCENE_THEMES: Record<string, { gradient: string; accent: string; border: string }> = {
  INTRO: {
    gradient: 'from-indigo-950 via-slate-900 to-cyan-950',
    accent: 'text-cyan-400',
    border: 'border-cyan-500/30',
  },
  CONCEPT: {
    gradient: 'from-slate-950 via-indigo-950 to-slate-900',
    accent: 'text-indigo-400',
    border: 'border-indigo-500/30',
  },
  FORMULA: {
    gradient: 'from-amber-950/80 via-slate-950 to-slate-900',
    accent: 'text-amber-400',
    border: 'border-amber-500/30',
  },
  EXAMPLE: {
    gradient: 'from-emerald-950/80 via-slate-950 to-slate-900',
    accent: 'text-emerald-400',
    border: 'border-emerald-500/30',
  },
  CHECKPOINT: {
    gradient: 'from-violet-950 via-slate-950 to-indigo-950',
    accent: 'text-violet-300',
    border: 'border-violet-500/40',
  },
  SUMMARY: {
    gradient: 'from-teal-950/90 via-slate-950 to-emerald-950/80',
    accent: 'text-teal-300',
    border: 'border-teal-500/30',
  },
};

const InteractiveLessonPlayer: React.FC<InteractiveLessonPlayerProps> = ({
  level,
  subject,
  lessonTitle,
  isInternational = false,
  lang,
  onClose,
  onOpenSummary,
  onOpenPlanner,
}) => {
  const isFrenchContent =
    isInternational ||
    ['اللغة الفرنسية', 'اللغة الإنجليزية', 'français', 'english'].some((k) =>
      subject.toLowerCase().includes(k)
    );
  const contentDir = isFrenchContent ? 'ltr' : 'rtl';
  const uiDir = lang === 'ar' ? 'rtl' : 'ltr';

  const [lessonData, setLessonData] = useState<InteractiveLesson | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [sceneProgress, setSceneProgress] = useState(0); // 0 to 100
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Interactive checkpoint state
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [checkpointResolved, setCheckpointResolved] = useState<Record<number, boolean>>({});

  const playerWrapperRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const speechCancelRef = useRef<(() => void) | null>(null);
  const audioCacheRef = useRef<Record<number, string>>({});
  const timerRef = useRef<number | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const stopAudio = useCallback(() => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.onended = null;
        audioSourceRef.current.stop();
      } catch {
        // ignore already stopped
      }
      audioSourceRef.current = null;
    }
    if (speechCancelRef.current) {
      speechCancelRef.current();
      speechCancelRef.current = null;
    }
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Load or generate storyboard
  const loadStoryboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const cacheKey = `interactive_video_v1_${level}_${subject}_${lessonTitle}_${isInternational}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed?.scenes?.length) {
          setLessonData(parsed);
          setIsLoading(false);
          setIsPlaying(true);
          return;
        }
      } catch {
        // regenerate
      }
    }

    const generated = await GeminiService.generateInteractiveLesson(
      level,
      subject,
      lessonTitle,
      isInternational
    );
    if (generated && generated.scenes && generated.scenes.length > 0) {
      setLessonData(generated);
      localStorage.setItem(cacheKey, JSON.stringify(generated));
      setIsPlaying(true);
    } else {
      setError(
        lang === 'ar'
          ? 'تعذر إنشاء الدرس التفاعلي حالياً. حاول مرة أخرى.'
          : 'Impossible de générer la leçon interactive pour le moment.'
      );
    }
    setIsLoading(false);
  }, [level, subject, lessonTitle, isInternational, lang]);

  useEffect(() => {
    loadStoryboard();
    return () => {
      stopAudio();
      stopTimer();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [loadStoryboard, stopAudio, stopTimer]);

  const scenes: InteractiveScene[] = lessonData?.scenes || [];
  const currentScene = scenes[currentSceneIdx];

  const goToScene = useCallback(
    (idx: number, autoPlay = true) => {
      stopAudio();
      stopTimer();
      setCurrentSceneIdx(idx);
      setSceneProgress(0);
      setSelectedAnswer(null);
      setIsPlaying(autoPlay);
    },
    [stopAudio, stopTimer]
  );

  const handleNextScene = useCallback(() => {
    if (currentSceneIdx < scenes.length - 1) {
      goToScene(currentSceneIdx + 1, true);
    } else {
      stopAudio();
      stopTimer();
      setSceneProgress(100);
      setIsPlaying(false);
    }
  }, [currentSceneIdx, scenes.length, goToScene, stopAudio, stopTimer]);

  const handlePrevScene = useCallback(() => {
    if (currentSceneIdx > 0) {
      goToScene(currentSceneIdx - 1, true);
    }
  }, [currentSceneIdx, goToScene]);

  // Synchronize playback (TTS + visual timeline)
  useEffect(() => {
    if (!currentScene || !isPlaying) {
      stopAudio();
      stopTimer();
      return;
    }

    // Pause automatically at unresolved checkpoint questions
    if (currentScene.checkpointQuestion && !checkpointResolved[currentSceneIdx]) {
      setSceneProgress(50);
      return;
    }

    let cancelled = false;
    const baseDurationMs = ((currentScene.durationSeconds || 14) * 1000) / playbackSpeed;

    const startVisualProgress = (durationMs: number, autoAdvanceOnEnd: boolean) => {
      stopTimer();
      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        if (!isPlayingRef.current) return;
        const elapsed = Date.now() - startedAt;
        const pct = Math.min(100, (elapsed / durationMs) * 100);
        setSceneProgress(pct);
        if (pct >= 100) {
          stopTimer();
          if (autoAdvanceOnEnd && !cancelled) {
            handleNextScene();
          }
        }
      }, 100);
    };

    const runScene = async () => {
      if (isMuted || !currentScene.narration) {
        startVisualProgress(baseDurationMs, true);
        return;
      }

      setIsAudioLoading(true);
      try {
        let base64 = audioCacheRef.current[currentSceneIdx];
        if (!base64) {
          const fetched = await GeminiService.generateSpeech(currentScene.narration);
          if (fetched) {
            base64 = fetched;
            audioCacheRef.current[currentSceneIdx] = fetched;
          }
        }

        if (cancelled || !isPlayingRef.current) {
          setIsAudioLoading(false);
          return;
        }

        if (base64) {
          if (!audioCtxRef.current) {
            audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
          }
          const ctx = audioCtxRef.current;
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }
          const buffer = await audioUtils.decodeAudioData(audioUtils.decode(base64), ctx, 24000, 1);
          if (cancelled || !isPlayingRef.current) {
            setIsAudioLoading(false);
            return;
          }

          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.playbackRate.value = playbackSpeed;
          source.connect(ctx.destination);
          audioSourceRef.current = source;

          const audioDurationMs = (buffer.duration * 1000) / playbackSpeed;
          setIsAudioLoading(false);
          startVisualProgress(Math.max(audioDurationMs, 4000), false);

          source.onended = () => {
            if (!cancelled && isPlayingRef.current) {
              stopTimer();
              setSceneProgress(100);
              setTimeout(() => {
                if (!cancelled && isPlayingRef.current) {
                  handleNextScene();
                }
              }, 600);
            }
          };
          source.start();
        } else {
          setIsAudioLoading(false);
          speechCancelRef.current = audioUtils.speakWithBrowserTTS(currentScene.narration, {
            isFrench: isFrenchContent,
            rate: playbackSpeed,
          });
          startVisualProgress(baseDurationMs, true);
        }
      } catch {
        setIsAudioLoading(false);
        speechCancelRef.current = audioUtils.speakWithBrowserTTS(currentScene.narration, {
          isFrench: isFrenchContent,
          rate: playbackSpeed,
        });
        startVisualProgress(baseDurationMs, true);
      }
    };

    runScene();

    return () => {
      cancelled = true;
      stopAudio();
      stopTimer();
    };
  }, [
    currentSceneIdx,
    currentScene,
    isPlaying,
    isMuted,
    playbackSpeed,
    checkpointResolved,
    stopAudio,
    stopTimer,
    handleNextScene,
  ]);

  const handleToggleFullscreen = () => {
    if (!playerWrapperRef.current) return;
    if (!document.fullscreenElement) {
      playerWrapperRef.current.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleAnswerCheckpoint = (optIdx: number) => {
    if (!currentScene?.checkpointQuestion) return;
    setSelectedAnswer(optIdx);
    setCheckpointResolved((prev) => ({ ...prev, [currentSceneIdx]: true }));
  };

  const handleSaveToLibrary = () => {
    if (!lessonData) return;
    GeminiService.saveToLibrary({
      type: 'SUMMARY',
      title: `درس تفاعلي فيديو: ${lessonData.title || lessonTitle}`,
      level,
      subject,
      content: lessonData,
      timestamp: Date.now(),
    });
    setIsSaved(true);
  };

  const cycleSpeed = () => {
    setPlaybackSpeed((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  };

  const theme = SCENE_THEMES[currentScene?.visualType || 'CONCEPT'] || SCENE_THEMES.CONCEPT;

  return (
    <div
      ref={playerWrapperRef}
      className="fixed inset-0 z-[220] bg-slate-950/95 backdrop-blur-2xl flex flex-col overflow-hidden"
      dir={uiDir}
    >
      {/* Top Studio Bar */}
      <header className="h-16 px-4 md:px-8 border-b border-white/10 bg-slate-900/90 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              stopAudio();
              stopTimer();
              onClose();
            }}
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-rose-600 text-white flex items-center justify-center transition-colors shrink-0"
            title={lang === 'ar' ? 'إغلاق' : 'Fermer'}
          >
            <X size={20} />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-bold text-indigo-400">
              <Film size={13} />
              <span className="truncate">
                {level} · {subject}
              </span>
            </div>
            <h2 className="text-sm md:text-base font-black text-white truncate">
              {lessonData?.title || lessonTitle}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onOpenSummary && (
            <button
              onClick={() => {
                stopAudio();
                onOpenSummary();
              }}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/15 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 text-xs font-black transition-all"
            >
              <FileText size={14} />
              <span>{lang === 'ar' ? 'ملخص الدرس' : 'Résumé'}</span>
            </button>
          )}
          {onOpenPlanner && (
            <button
              onClick={() => {
                stopAudio();
                onOpenPlanner();
              }}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-400 hover:text-slate-950 border border-amber-500/20 text-xs font-black transition-all"
            >
              <ClipboardList size={14} />
              <span>{lang === 'ar' ? 'جذاذة' : 'Fiche'}</span>
            </button>
          )}
          <button
            onClick={handleSaveToLibrary}
            disabled={!lessonData || isSaved}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all ${
              isSaved
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40'
            }`}
          >
            <Bookmark size={14} />
            <span className="hidden md:inline">
              {isSaved ? (lang === 'ar' ? 'محفوظ' : 'Enregistré') : lang === 'ar' ? 'حفظ' : 'Sauvegarder'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content Body */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Video Cinema Viewport */}
        <div className="flex-1 flex flex-col justify-between p-4 md:p-6 overflow-y-auto">
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                <Film className="absolute inset-0 m-auto text-indigo-400" size={28} />
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="text-xl font-black text-white">
                  {lang === 'ar'
                    ? 'جاري إخراج الدرس التفاعلي كفيديو تعليمي...'
                    : 'Production de la leçon interactive en cours...'}
                </h3>
                <p className="text-sm text-slate-400 font-medium">
                  {lang === 'ar'
                    ? 'يتم إعداد المشاهد المتحركة، الصيغ العلمية، والتعليق الصوتي التربوي.'
                    : 'Préparation des scènes animées, formules et narration pédagogique.'}
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-5">
              <XCircle size={48} className="text-rose-500" />
              <p className="text-white font-bold text-lg">{error}</p>
              <button
                onClick={loadStoryboard}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-sm flex items-center gap-2"
              >
                <RotateCcw size={16} />
                {lang === 'ar' ? 'إعادة المحاولة' : 'Réessayer'}
              </button>
            </div>
          ) : currentScene ? (
            <div className="flex-1 flex flex-col max-w-5xl w-full mx-auto justify-center space-y-4">
              {/* 16:9 Animated Screen */}
              <div
                dir={contentDir}
                className={`relative w-full min-h-[380px] md:aspect-video rounded-3xl overflow-hidden border ${theme.border} bg-gradient-to-br ${theme.gradient} shadow-[0_30px_80px_rgba(0,0,0,0.65)] flex flex-col justify-between p-6 md:p-10`}
              >
                {/* Animated ambient shapes */}
                <motion.div
                  animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.25, 0.15] }}
                  transition={{ duration: 8, repeat: Infinity }}
                  className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl"
                />
                <motion.div
                  animate={{ scale: [1.1, 1, 1.1], opacity: [0.12, 0.22, 0.12] }}
                  transition={{ duration: 10, repeat: Infinity }}
                  className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-cyan-500/20 blur-3xl"
                />

                {/* Top Scene HUD */}
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 text-xs font-black">
                    <span className={`${theme.accent} uppercase tracking-wider`}>
                      {currentScene.badge}
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-400">
                      {currentSceneIdx + 1} / {scenes.length}
                    </span>
                  </div>
                  {isAudioLoading && (
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-300">
                      <Loader2 size={13} className="animate-spin" />
                      {isFrenchContent ? 'Audio...' : 'تحضير الصوت...'}
                    </span>
                  )}
                </div>

                {/* Main Animated Stage Content */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSceneIdx}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.45 }}
                    className="relative z-10 my-auto py-4 space-y-5"
                  >
                    <h3 className="text-2xl md:text-4xl font-black text-white leading-tight">
                      {currentScene.title}
                    </h3>

                    {/* Checkpoint Interactive Quiz or Visual Content */}
                    {currentScene.checkpointQuestion ? (
                      <div className="bg-slate-900/80 border border-white/15 rounded-2xl p-5 md:p-6 space-y-4 backdrop-blur-md">
                        <div className="flex items-center gap-2 text-amber-400 text-xs font-black">
                          <HelpCircle size={16} />
                          <span>
                            {isFrenchContent
                              ? 'Point de contrôle interactif — Répondez pour continuer'
                              : 'محطة تفاعلية — أجب لاختبار فهمك قبل المتابعة'}
                          </span>
                        </div>
                        <p className="text-base md:text-lg font-bold text-white">
                          {currentScene.checkpointQuestion.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {currentScene.checkpointQuestion.options.map((opt, oIdx) => {
                            const isSelected = selectedAnswer === oIdx;
                            const isCorrect =
                              oIdx === currentScene.checkpointQuestion!.correctIndex;
                            const answered = selectedAnswer !== null;
                            let btnClass =
                              'bg-slate-800/80 hover:bg-indigo-600/30 border-white/10 text-slate-200';
                            if (answered) {
                              if (isCorrect) {
                                btnClass = 'bg-emerald-600/30 border-emerald-400 text-white';
                              } else if (isSelected) {
                                btnClass = 'bg-rose-600/30 border-rose-400 text-rose-100';
                              } else {
                                btnClass = 'bg-slate-900/60 border-white/5 text-slate-500';
                              }
                            }
                            return (
                              <button
                                key={oIdx}
                                disabled={answered}
                                onClick={() => handleAnswerCheckpoint(oIdx)}
                                className={`p-3.5 rounded-xl border text-sm font-bold transition-all flex items-center justify-between gap-2 ${
                                  isFrenchContent ? 'text-left' : 'text-right'
                                } ${btnClass}`}
                              >
                                <span>{opt}</span>
                                {answered && isCorrect && (
                                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                                )}
                                {answered && isSelected && !isCorrect && (
                                  <XCircle size={18} className="text-rose-400 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {selectedAnswer !== null && (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-3.5 rounded-xl bg-indigo-500/15 border border-indigo-400/30 text-xs md:text-sm text-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <span>{currentScene.checkpointQuestion.explanation}</span>
                            <button
                              onClick={handleNextScene}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shrink-0"
                            >
                              {isFrenchContent ? 'Continuer →' : 'متابعة الدرس ←'}
                            </button>
                          </motion.div>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-5 items-center">
                        <div
                          className={`${
                            currentScene.highlightBox ? 'md:col-span-3' : 'md:col-span-5'
                          } space-y-3`}
                        >
                          {currentScene.keyPoints.map((point, pIdx) => (
                            <motion.div
                              key={pIdx}
                              initial={{ opacity: 0, x: isFrenchContent ? -16 : 16 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.15 + pIdx * 0.25 }}
                              className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-2xl p-3.5 backdrop-blur-sm"
                            >
                              <span
                                className={`w-6 h-6 rounded-lg bg-white/10 ${theme.accent} flex items-center justify-center text-xs font-black shrink-0 mt-0.5`}
                              >
                                {pIdx + 1}
                              </span>
                              <div className="text-sm md:text-base font-bold text-slate-100 leading-relaxed prose prose-invert max-w-none">
                                <ReactMarkdown
                                  remarkPlugins={[remarkMath, remarkGfm]}
                                  rehypePlugins={[rehypeKatex]}
                                >
                                  {point}
                                </ReactMarkdown>
                              </div>
                            </motion.div>
                          ))}
                        </div>

                        {currentScene.highlightBox && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.35 }}
                            className="md:col-span-2 bg-slate-950/75 border border-amber-400/30 rounded-2xl p-5 text-center shadow-xl"
                          >
                            <div className="text-[11px] font-black text-amber-400 mb-2 flex items-center justify-center gap-1.5">
                              <Sparkles size={13} />
                              <span>{isFrenchContent ? 'À RETENIR' : 'قاعدة / فكرة محورية'}</span>
                            </div>
                            <div className="prose prose-invert max-w-none text-white font-bold text-sm md:text-base">
                              <ReactMarkdown
                                remarkPlugins={[remarkMath, remarkGfm]}
                                rehypePlugins={[rehypeKatex]}
                              >
                                {currentScene.highlightBox}
                              </ReactMarkdown>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Live Subtitles Caption Bar */}
                <div className="relative z-10 pt-3 border-t border-white/10">
                  <p className="text-xs md:text-sm text-slate-200/95 font-medium text-center leading-relaxed bg-black/40 px-4 py-2 rounded-xl">
                    {currentScene.narration}
                  </p>
                </div>
              </div>

              {/* Video Transport & Timeline Controls */}
              <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
                {/* Segmented Scene Timeline */}
                <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${scenes.length}, minmax(0, 1fr))` }}>
                  {scenes.map((sc, idx) => {
                    const filled =
                      idx < currentSceneIdx ? 100 : idx === currentSceneIdx ? sceneProgress : 0;
                    return (
                      <button
                        key={idx}
                        onClick={() => goToScene(idx, true)}
                        title={sc.title}
                        className="group relative h-2.5 bg-slate-800 rounded-full overflow-hidden hover:h-3 transition-all"
                      >
                        <div
                          className="h-full bg-indigo-500 transition-all duration-150"
                          style={{ width: `${filled}%` }}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsPlaying((p) => !p)}
                      className="w-11 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-lg transition-all"
                      title={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                    </button>
                    <button
                      onClick={handlePrevScene}
                      disabled={currentSceneIdx === 0}
                      className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center disabled:opacity-35 transition-colors"
                      title={lang === 'ar' ? 'المشهد السابق' : 'Scène précédente'}
                    >
                      {uiDir === 'rtl' ? <SkipForward size={18} /> : <SkipBack size={18} />}
                    </button>
                    <button
                      onClick={handleNextScene}
                      disabled={currentSceneIdx === scenes.length - 1}
                      className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center disabled:opacity-35 transition-colors"
                      title={lang === 'ar' ? 'المشهد التالي' : 'Scène suivante'}
                    >
                      {uiDir === 'rtl' ? <SkipBack size={18} /> : <SkipForward size={18} />}
                    </button>
                    <button
                      onClick={() => setIsMuted((m) => !m)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                        isMuted
                          ? 'bg-rose-600/20 text-rose-400'
                          : 'bg-slate-800 hover:bg-slate-700 text-white'
                      }`}
                      title={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={cycleSpeed}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center gap-1.5"
                      title="Playback Speed"
                    >
                      <Gauge size={14} className="text-indigo-400" />
                      <span>{playbackSpeed}x</span>
                    </button>
                    <button
                      onClick={() => goToScene(0, true)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center gap-1.5"
                      title={lang === 'ar' ? 'إعادة من البداية' : 'Recommencer'}
                    >
                      <RotateCcw size={14} />
                      <span className="hidden sm:inline">
                        {lang === 'ar' ? 'إعادة' : 'Rejouer'}
                      </span>
                    </button>
                    <button
                      onClick={handleToggleFullscreen}
                      className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center"
                      title="Fullscreen"
                    >
                      {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Chapters Playlist Sidebar */}
        {scenes.length > 0 && (
          <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-s border-white/10 bg-slate-900/60 p-4 overflow-y-auto shrink-0 max-h-56 lg:max-h-full">
            <div className="flex items-center justify-between mb-3 px-1">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                {lang === 'ar' ? 'مشاهد الدرس التفاعلي' : 'Chapitres de la leçon'}
              </h4>
              <span className="text-[11px] font-bold text-indigo-400">
                {lessonData?.totalDurationLabel}
              </span>
            </div>
            <div className="space-y-2">
              {scenes.map((sc, idx) => {
                const active = idx === currentSceneIdx;
                return (
                  <button
                    key={idx}
                    onClick={() => goToScene(idx, true)}
                    className={`w-full p-3 rounded-2xl border text-start transition-all flex items-start gap-3 ${
                      active
                        ? 'bg-indigo-600/20 border-indigo-500/50 text-white'
                        : 'bg-slate-950/50 border-white/5 text-slate-400 hover:border-white/15 hover:text-slate-200'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
                        active ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-black truncate">{sc.title}</p>
                      <p className="text-[11px] text-slate-500 font-bold mt-0.5">
                        {sc.badge} · {sc.durationSeconds || 14}s
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export default InteractiveLessonPlayer;
