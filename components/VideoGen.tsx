
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';
import { VideoResult } from '../types';

const VideoGen: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [videos, setVideos] = useState<VideoResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setStatus('Initializing generation engine...');
    try {
      const url = await GeminiService.generateVideo(prompt, (msg) => setStatus(msg));
      if (url) {
        setVideos(prev => [{
          id: Date.now().toString(),
          url,
          prompt
        }, ...prev]);
        setPrompt('');
      }
    } catch (error) {
      console.error(error);
      setStatus('Engine failure. Please try again later.');
    } finally {
      setIsLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="h-full flex flex-col p-4 md:p-8 overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto w-full space-y-8">
        <div className="glass-panel p-8 rounded-3xl space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Video Synthesizer</h2>
            <p className="text-slate-400">Bring your imagination to life with Veo 3.1 Synthesis.</p>
          </div>

          <div className="space-y-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A high-definition cinematic shot of a red dragon flying over a snowy mountain peak, 8k resolution, photorealistic..."
              className="w-full h-24 bg-slate-900/50 border border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-slate-100"
            />
            
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className={`w-full md:w-auto px-8 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
                  isLoading ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 shadow-xl shadow-indigo-500/20 active:scale-95'
                }`}
              >
                {isLoading ? (
                  <>
                    <i className="fa-solid fa-atom fa-spin"></i> Synthesizing...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-clapperboard"></i> Render Video
                  </>
                )}
              </button>
              {isLoading && (
                <div className="flex items-center gap-3 text-indigo-400">
                  <span className="text-sm font-medium animate-pulse">{status}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {videos.map(video => (
            <div key={video.id} className="glass-panel rounded-2xl overflow-hidden group">
              <div className="aspect-video relative bg-black">
                <video src={video.url} controls className="w-full h-full" poster="https://picsum.photos/800/450" />
                <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="bg-slate-950/80 text-xs px-2 py-1 rounded-md border border-slate-700/50 backdrop-blur">
                    Synthesized {new Date(parseInt(video.id)).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="p-4 bg-slate-800/40">
                <p className="text-sm text-slate-300 italic">"{video.prompt}"</p>
              </div>
            </div>
          ))}
          {videos.length === 0 && !isLoading && (
            <div className="col-span-full py-20 text-center text-slate-500">
              <i className="fa-solid fa-photo-film text-6xl mb-4 opacity-20"></i>
              <p>Your cinematic generations will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoGen;
