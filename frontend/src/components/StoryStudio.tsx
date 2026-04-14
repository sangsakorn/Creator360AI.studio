import React, { useState } from 'react';
import { Project, Mode } from '../types';
import { api } from '../services/api';
import SceneCard from './SceneCard';
import { Sparkle, ArrowLeft, SpinnerGap } from '@phosphor-icons/react';

interface Props {
  onProjectUpdate: (p: Project | null) => void;
  currentProject: Project | null;
}

const STYLES = ['3D Pixar Animation', 'Cinematic Movie', 'Anime Ghibli', 'Hyper-Realistic'];

const StoryStudio: React.FC<Props> = ({ onProjectUpdate, currentProject }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [style, setStyle] = useState(STYLES[0]);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const result = await api.analyzeContent(`Style: ${style}. Content: ${input}`, Mode.STORY);
      const newProject: Project = {
        id: Date.now().toString(),
        name: result.name || 'New Story',
        description: result.description || '',
        mode: Mode.STORY,
        scenes: (result.scenes || []).map((s: any, idx: number) => ({
          ...s,
          id: idx.toString(),
          status: 'pending'
        })),
        createdAt: Date.now()
      };
      onProjectUpdate(newProject);
    } catch (e: any) {
      alert(`Analysis failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAsset = async (sceneId: string) => {
    if (!currentProject) return;
    const scenes = [...currentProject.scenes];
    const idx = scenes.findIndex(s => s.id === sceneId);
    scenes[idx] = { ...scenes[idx], status: 'generating' };
    onProjectUpdate({ ...currentProject, scenes });

    try {
      const result = await api.generateImage(`${style} style: ${scenes[idx].imagePrompt}`, '1024x1792');
      scenes[idx] = { ...scenes[idx], assetUrl: result.url, status: 'pending' };
    } catch {
      scenes[idx] = { ...scenes[idx], status: 'failed' };
    }
    onProjectUpdate({ ...currentProject, scenes });
  };

  const handleGenerateVideo = async (sceneId: string) => {
    if (!currentProject) return;
    const scenes = [...currentProject.scenes];
    const idx = scenes.findIndex(s => s.id === sceneId);
    scenes[idx] = { ...scenes[idx], status: 'generating' };
    onProjectUpdate({ ...currentProject, scenes });

    try {
      const result = await api.generateVideo(
        `${style} style motion: ${scenes[idx].videoPrompt}`,
        'sora-2',
        '9:16'
      );
      scenes[idx] = { ...scenes[idx], videoUrl: result.video_url || '', status: result.video_url ? 'completed' : 'failed' };
    } catch {
      scenes[idx] = { ...scenes[idx], status: 'failed' };
    }
    onProjectUpdate({ ...currentProject, scenes });
  };

  if (!currentProject) {
    return (
      <div className="space-y-8" data-testid="story-studio-input">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div className="bg-surface rounded-lg border border-white/[0.08] p-6 space-y-5">
            <div>
              <h2 className="text-2xl font-heading font-bold">Story Engine</h2>
              <p className="text-white/40 text-sm mt-1">Transform ideas into cinematic episodic series or animated stories.</p>
            </div>

            <div>
              <label className="text-[9px] font-bold text-white/30 uppercase tracking-widest mb-2 block">Visual Style</label>
              <div className="grid grid-cols-2 gap-2">
                {STYLES.map(s => (
                  <button
                    key={s}
                    onClick={() => setStyle(s)}
                    data-testid={`style-${s.replace(/\s+/g, '-').toLowerCase()}`}
                    className={`py-2 px-3 text-xs rounded-lg border transition-all ${
                      style === s
                        ? 'bg-primary border-primary text-white'
                        : 'bg-transparent border-white/10 text-white/40 hover:border-white/20'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="A story about a small robot named 'Spark' who discovers a magical forest..."
              className="w-full h-40 bg-transparent border border-white/10 rounded-lg p-4 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none placeholder-white/20"
              data-testid="story-input"
            />

            <button
              onClick={handleAnalyze}
              disabled={loading || !input.trim()}
              className="w-full py-3.5 bg-primary hover:bg-primary-hover disabled:opacity-40 rounded-lg font-heading font-bold text-lg tracking-tight transition-all shadow-[0_4px_20px_rgba(255,92,0,0.3)] flex items-center justify-center gap-2"
              data-testid="start-story-btn"
            >
              {loading ? <><SpinnerGap size={20} className="animate-spin" /> Developing Story...</> : <><Sparkle size={20} weight="fill" /> Start Production</>}
            </button>
          </div>

          <div className="lg:mt-8">
            <div className="p-5 border border-primary/20 bg-primary/5 rounded-lg">
              <h3 className="font-bold text-sm mb-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-primary rounded-full" /> Feature Highlight
              </h3>
              <p className="text-sm text-white/40 leading-relaxed">
                The Story Engine analyzes character consistency and generates optimized prompts for high-quality video generation via CometAPI.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="story-studio-scenes">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-heading font-bold">{currentProject.name}</h2>
          <div className="flex items-center gap-2 text-white/40 text-sm mt-1">
            <span className="px-2 py-0.5 bg-surface border border-white/[0.08] rounded text-[10px] font-bold uppercase">{style}</span>
            <span className="text-white/10">|</span>
            <p className="text-white/30">{currentProject.description}</p>
          </div>
        </div>
        <button
          onClick={() => onProjectUpdate(null)}
          className="flex items-center gap-2 px-4 py-2 border border-white/[0.08] rounded-lg hover:bg-surface-hover transition-all text-sm"
          data-testid="back-to-input-btn"
        >
          <ArrowLeft size={14} /> Back
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {currentProject.scenes.map((scene, i) => (
          <SceneCard
            key={scene.id}
            scene={scene}
            index={i}
            onGenerateAsset={() => handleGenerateAsset(scene.id)}
            onGenerateVideo={() => handleGenerateVideo(scene.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default StoryStudio;
