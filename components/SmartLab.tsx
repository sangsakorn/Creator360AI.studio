
import React, { useState, useRef } from 'react';
import { generateVideo, runSmartAnalysis } from '../services/gemini';

const REASSURING_MESSAGES = [
  "Firing up the video engine...",
  "Analyzing visual cues for perfect motion...",
  "Synthesizing high-fidelity frames...",
  "Almost there, smoothing transitions...",
  "Finalizing your cinematic masterpiece...",
  "VEO 3.1 is working its magic...",
  "Rendering professional quality details...",
  "Ensuring character consistency...",
];

const SmartLab: React.FC = () => {
  // Veo State
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [videoPrompt, setVideoPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('9:16');
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [currentMessage, setCurrentMessage] = useState(REASSURING_MESSAGES[0]);

  // Gemini Smart State
  const [smartContent, setSmartContent] = useState('');
  const [smartInstruction, setSmartInstruction] = useState('');
  const [smartResult, setSmartResult] = useState('');
  const [analyzingSmart, setAnalyzingSmart] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImageFile(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const startVeoGeneration = async () => {
    if (!imageFile || !videoPrompt.trim()) return;
    setGeneratingVideo(true);
    setVideoUrl(null);
    
    // Cycle through messages
    let msgIndex = 0;
    const interval = setInterval(() => {
      msgIndex = (msgIndex + 1) % REASSURING_MESSAGES.length;
      setCurrentMessage(REASSURING_MESSAGES[msgIndex]);
    }, 7000);

    try {
      const url = await generateVideo(videoPrompt, imageFile, aspectRatio);
      setVideoUrl(url);
    } catch (e) {
      alert("Veo Generation failed. Please check your API key and try again.");
    } finally {
      clearInterval(interval);
      setGeneratingVideo(false);
    }
  };

  const handleSmartTask = async () => {
    if (!smartContent.trim() || !smartInstruction.trim()) return;
    setAnalyzingSmart(true);
    try {
      const res = await runSmartAnalysis(smartContent, smartInstruction);
      setSmartResult(res);
    } catch (e) {
      alert("Analysis failed.");
    } finally {
      setAnalyzingSmart(false);
    }
  };

  return (
    <div className="space-y-12 pb-24 animate-in fade-in duration-700">
      {/* Veo Animator Section */}
      <section className="glass rounded-3xl p-8 lg:p-12 border-indigo-500/20 shadow-2xl space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-3xl font-black italic tracking-tighter uppercase text-indigo-400">Veo Animator</h2>
            <p className="text-neutral-500 text-sm">Upload a photo to generate professional motion graphics using Veo 3.1.</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-video lg:aspect-square bg-neutral-900 rounded-3xl border-2 border-dashed border-neutral-800 hover:border-indigo-500/50 transition-all cursor-pointer flex flex-col items-center justify-center p-4 relative overflow-hidden"
            >
              {imageFile ? (
                <img src={imageFile} className="w-full h-full object-cover" alt="Upload" />
              ) : (
                <>
                  <svg className="w-12 h-12 text-neutral-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <p className="text-neutral-500 font-bold uppercase text-xs tracking-widest">Select Reference Photo</p>
                </>
              )}
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
            </div>

            <div className="space-y-4">
              <div className="flex gap-2">
                {(['16:9', '9:16'] as const).map(ratio => (
                  <button 
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`flex-1 py-3 rounded-xl border text-xs font-black uppercase transition-all ${aspectRatio === ratio ? 'bg-indigo-600 border-indigo-400' : 'bg-neutral-800 border-neutral-700 text-neutral-500'}`}
                  >
                    {ratio} {ratio === '16:9' ? '(Landscape)' : '(Portrait)'}
                  </button>
                ))}
              </div>
              <textarea 
                value={videoPrompt}
                onChange={(e) => setVideoPrompt(e.target.value)}
                placeholder="Describe the cinematic motion you want... (e.g. 'Gentle camera pan showing the character smiling with golden hour lighting')"
                className="w-full h-32 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-600 outline-none resize-none"
              />
              <button 
                onClick={startVeoGeneration}
                disabled={generatingVideo || !imageFile || !videoPrompt.trim()}
                className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-2xl font-black text-xl tracking-widest transition-all shadow-2xl shadow-indigo-600/40 uppercase italic"
              >
                {generatingVideo ? "Animating Sequence..." : "Generate Veo Video"}
              </button>
            </div>
          </div>

          <div className="bg-black/50 rounded-3xl border border-neutral-800 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden min-h-[400px]">
            {generatingVideo ? (
              <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                <div className="relative">
                   <div className="w-24 h-24 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                   <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-16 h-16 bg-indigo-500/20 rounded-full animate-pulse" />
                   </div>
                </div>
                <div className="space-y-2">
                   <p className="text-indigo-400 font-black uppercase tracking-widest text-sm">{currentMessage}</p>
                   <p className="text-neutral-600 text-[10px] uppercase font-bold tracking-tighter">Powered by Veo 3.1 Engine</p>
                </div>
              </div>
            ) : videoUrl ? (
              <video src={videoUrl} controls autoPlay loop className="w-full h-full object-contain rounded-2xl" />
            ) : (
              <div className="space-y-4">
                <svg className="w-16 h-16 text-neutral-900 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <p className="text-neutral-700 italic text-sm">Waiting for generation to begin...</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Gemini Intelligence Section */}
      <section className="glass rounded-3xl p-8 lg:p-12 border-emerald-500/20 shadow-2xl space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/30">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-3xl font-black italic tracking-tighter uppercase text-emerald-400">Content Intelligence</h2>
            <p className="text-neutral-500 text-sm">Leverage Gemini 3 Pro to analyze content, make smart edits, or refine scripts.</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Target Content</label>
              <textarea 
                value={smartContent}
                onChange={(e) => setSmartContent(e.target.value)}
                placeholder="Paste the text or script you want to analyze or edit..."
                className="w-full h-40 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-emerald-600 outline-none resize-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">AI Instruction</label>
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={smartInstruction}
                  onChange={(e) => setSmartInstruction(e.target.value)}
                  placeholder="e.g. 'Make this more professional', 'Summarize key points', 'Convert to TikTok script'"
                  className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <button 
                  onClick={handleSmartTask}
                  disabled={analyzingSmart || !smartContent.trim() || !smartInstruction.trim()}
                  className="px-6 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl font-bold flex items-center gap-2 transition-all"
                >
                  {analyzingSmart ? 'Processing...' : 'Run Task'}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-black/40 border border-neutral-800 rounded-2xl p-6 min-h-[250px] relative overflow-y-auto">
            <div className="absolute top-4 right-4 text-[9px] font-black text-neutral-700 uppercase tracking-widest">Intelligence Result</div>
            {analyzingSmart ? (
              <div className="h-full flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
              </div>
            ) : smartResult ? (
              <div className="text-sm text-neutral-300 whitespace-pre-wrap font-mono leading-relaxed">
                {smartResult}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-neutral-700 italic text-sm">
                Output will appear here after analysis.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default SmartLab;
