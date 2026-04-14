import React, { useState, useRef } from 'react';
import { api } from '../services/api';
import { VideoCamera, Lightning, SpinnerGap, TextAlignLeft } from '@phosphor-icons/react';

const MESSAGES = [
  "Firing up the video engine...",
  "Analyzing visual cues for perfect motion...",
  "Synthesizing high-fidelity frames...",
  "Smoothing transitions...",
  "Finalizing your cinematic masterpiece...",
  "CometAPI is working its magic...",
];

const SmartLab: React.FC = () => {
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [videoPrompt, setVideoPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('9:16');
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [currentMessage, setCurrentMessage] = useState(MESSAGES[0]);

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

  const startVideoGeneration = async () => {
    if (!videoPrompt.trim()) return;
    setGeneratingVideo(true);
    setVideoUrl(null);

    let msgIdx = 0;
    const interval = setInterval(() => {
      msgIdx = (msgIdx + 1) % MESSAGES.length;
      setCurrentMessage(MESSAGES[msgIdx]);
    }, 5000);

    try {
      const result = await api.generateVideo(videoPrompt, 'sora-2', aspectRatio);
      if (result.video_url) {
        setVideoUrl(result.video_url);
      } else {
        alert("Video generation completed but no URL returned. Check CometAPI response.");
      }
    } catch (e: any) {
      alert(`Video generation failed: ${e.message}`);
    } finally {
      clearInterval(interval);
      setGeneratingVideo(false);
    }
  };

  const handleSmartTask = async () => {
    if (!smartContent.trim() || !smartInstruction.trim()) return;
    setAnalyzingSmart(true);
    try {
      const res = await api.smartAnalyze(smartContent, smartInstruction);
      setSmartResult(res.result);
    } catch {
      alert("Analysis failed.");
    } finally {
      setAnalyzingSmart(false);
    }
  };

  return (
    <div className="space-y-10 pb-24" data-testid="smart-lab">
      {/* Video Generator */}
      <section className="bg-surface rounded-lg border border-white/[0.08] p-6 lg:p-10 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-primary rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(255,92,0,0.3)]">
            <VideoCamera size={24} weight="duotone" />
          </div>
          <div>
            <h2 className="text-2xl font-heading font-bold tracking-tight text-primary">Video Generator</h2>
            <p className="text-white/40 text-sm">Generate professional videos using CometAPI (Sora 2, Veo 3.1)</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-5">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="aspect-video bg-black rounded-lg border border-dashed border-white/10 hover:border-primary/40 transition-all cursor-pointer flex flex-col items-center justify-center relative overflow-hidden"
              data-testid="video-upload-zone"
            >
              {imageFile ? (
                <img src={imageFile} className="w-full h-full object-cover" alt="Reference" />
              ) : (
                <div className="text-center space-y-2">
                  <VideoCamera size={36} className="text-white/20 mx-auto" />
                  <p className="text-white/30 text-xs font-bold uppercase tracking-widest">Reference Photo (Optional)</p>
                </div>
              )}
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
            </div>

            <div className="flex gap-2">
              {(['16:9', '9:16'] as const).map(r => (
                <button
                  key={r}
                  onClick={() => setAspectRatio(r)}
                  data-testid={`ratio-${r}`}
                  className={`flex-1 py-2.5 rounded-lg border text-xs font-bold uppercase transition-all ${
                    aspectRatio === r
                      ? 'bg-primary border-primary text-white'
                      : 'bg-transparent border-white/10 text-white/40 hover:border-white/20'
                  }`}
                >
                  {r} {r === '16:9' ? 'Landscape' : 'Portrait'}
                </button>
              ))}
            </div>

            <textarea
              value={videoPrompt}
              onChange={e => setVideoPrompt(e.target.value)}
              placeholder="Describe the cinematic motion you want..."
              className="w-full h-28 bg-transparent border border-white/10 rounded-lg p-4 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none text-white placeholder-white/20"
              data-testid="video-prompt-input"
            />

            <button
              onClick={startVideoGeneration}
              disabled={generatingVideo || !videoPrompt.trim()}
              className="w-full py-4 bg-primary hover:bg-primary-hover disabled:opacity-40 rounded-lg font-heading font-bold text-lg tracking-tight transition-all shadow-[0_4px_20px_rgba(255,92,0,0.3)]"
              data-testid="generate-video-btn"
            >
              {generatingVideo ? "Generating Video..." : "Generate Video"}
            </button>
          </div>

          <div className="bg-black/50 rounded-lg border border-white/[0.08] flex items-center justify-center p-6 min-h-[350px]">
            {generatingVideo ? (
              <div className="space-y-6 text-center">
                <SpinnerGap size={48} className="text-primary animate-spin mx-auto" />
                <div>
                  <p className="text-primary font-bold text-sm animate-pulse">{currentMessage}</p>
                  <p className="text-white/20 text-[10px] uppercase tracking-widest mt-2">Powered by CometAPI</p>
                </div>
              </div>
            ) : videoUrl ? (
              <video src={videoUrl} controls autoPlay loop className="w-full h-full object-contain rounded-lg" data-testid="generated-video" />
            ) : (
              <div className="text-center space-y-3">
                <VideoCamera size={40} className="text-white/10 mx-auto" />
                <p className="text-white/20 text-sm">Waiting for generation...</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Content Intelligence */}
      <section className="bg-surface rounded-lg border border-white/[0.08] p-6 lg:p-10 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-accent/20 rounded-lg flex items-center justify-center">
            <Lightning size={24} weight="duotone" className="text-accent" />
          </div>
          <div>
            <h2 className="text-2xl font-heading font-bold tracking-tight text-accent">Content Intelligence</h2>
            <p className="text-white/40 text-sm">Leverage Gemini AI to analyze, edit, or refine your content</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-[9px] font-bold text-white/30 uppercase tracking-widest mb-2 block">Target Content</label>
              <textarea
                value={smartContent}
                onChange={e => setSmartContent(e.target.value)}
                placeholder="Paste text or script to analyze..."
                className="w-full h-36 bg-transparent border border-white/10 rounded-lg p-4 text-sm focus:border-accent focus:ring-1 focus:ring-accent outline-none resize-none placeholder-white/20"
                data-testid="smart-content-input"
              />
            </div>
            <div>
              <label className="text-[9px] font-bold text-white/30 uppercase tracking-widest mb-2 block">AI Instruction</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={smartInstruction}
                  onChange={e => setSmartInstruction(e.target.value)}
                  placeholder="e.g. 'Make more professional', 'Summarize'"
                  className="flex-1 bg-transparent border border-white/10 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent placeholder-white/20"
                  data-testid="smart-instruction-input"
                />
                <button
                  onClick={handleSmartTask}
                  disabled={analyzingSmart || !smartContent.trim() || !smartInstruction.trim()}
                  className="px-5 bg-accent/20 border border-accent/30 hover:bg-accent/30 disabled:opacity-40 rounded-lg font-bold text-accent text-sm transition-all flex items-center gap-2"
                  data-testid="run-smart-task-btn"
                >
                  <TextAlignLeft size={16} />
                  {analyzingSmart ? 'Running...' : 'Run'}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-black/40 border border-white/[0.08] rounded-lg p-5 min-h-[220px] relative overflow-y-auto">
            <span className="absolute top-3 right-3 text-[8px] font-bold text-white/15 uppercase tracking-widest">Result</span>
            {analyzingSmart ? (
              <div className="h-full flex items-center justify-center">
                <SpinnerGap size={24} className="text-accent animate-spin" />
              </div>
            ) : smartResult ? (
              <div className="text-sm text-white/70 whitespace-pre-wrap font-body leading-relaxed" data-testid="smart-result">
                {smartResult}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-white/15 text-sm">
                Output will appear here...
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default SmartLab;
