
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';
import { ImageResult } from '../types';

const ImageGen: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "4:3" | "16:9">("1:1");
  const [images, setImages] = useState<ImageResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    try {
      // Call implemented generateImage method
      const url = await GeminiService.generateImage(prompt, aspectRatio);
      if (url) {
        setImages(prev => [{
          id: Date.now().toString(),
          url,
          prompt
        }, ...prev]);
        setPrompt('');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-4 md:p-8 overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto w-full space-y-8">
        <div className="glass-panel p-8 rounded-3xl space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Image Forge</h2>
            <p className="text-slate-400">Describe the masterpiece you want to create.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-3">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic cityscape at sunset, neon lights, oil painting style..."
                className="w-full h-32 bg-slate-900/50 border border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-slate-100"
              />
            </div>
            <div className="space-y-4">
              <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-2">
                {(['1:1', '4:3', '16:9'] as const).map(ratio => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`py-2 rounded-lg border transition-all ${
                      aspectRatio === ratio 
                      ? 'bg-indigo-600 border-indigo-500 text-white' 
                      : 'border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
              <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
                  isLoading ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 shadow-xl shadow-indigo-500/20 active:scale-95'
                }`}
              >
                {isLoading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i> Forging...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-wand-magic-sparkles"></i> Generate Art
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map(img => (
            <div key={img.id} className="group glass-panel rounded-2xl overflow-hidden hover:ring-2 hover:ring-indigo-500 transition-all">
              <div className="aspect-square relative overflow-hidden bg-slate-900">
                <img src={img.url} alt={img.prompt} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                  <p className="text-xs line-clamp-2 text-slate-200 mb-4">{img.prompt}</p>
                  <a href={img.url} download={`image-${img.id}.png`} className="w-full bg-white/10 hover:bg-white/20 backdrop-blur py-2 rounded-lg text-center text-sm font-medium transition-colors">
                    Download <i className="fa-solid fa-download ml-1"></i>
                  </a>
                </div>
              </div>
            </div>
          ))}
          {images.length === 0 && !isLoading && (
            <div className="col-span-full py-20 text-center text-slate-500">
              <i className="fa-regular fa-image text-6xl mb-4 opacity-20"></i>
              <p>Your generated gallery will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageGen;
