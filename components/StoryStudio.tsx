
import React, { useState } from 'react';
import { Project, Mode } from '../types';
import { analyzeContent, generateImage, generateVideo } from '../services/gemini';
import SceneCard from './SceneCard';

interface Props {
  onProjectUpdate: (p: Project | null) => void;
  currentProject: Project | null;
}

const StoryStudio: React.FC<Props> = ({ onProjectUpdate, currentProject }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [style, setStyle] = useState('3D Pixar Animation');

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const prompt = `Style: ${style}. Content: ${input}`;
      const result = await analyzeContent(prompt, Mode.STORY);
      const newProject: Project = {
        id: Date.now().toString(),
        name: result.name || 'Epic Series',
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
    } catch (error) {
      console.error(error);
      alert("Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAsset = async (sceneId: string) => {
    if (!currentProject) return;
    const updatedScenes = [...currentProject.scenes];
    const idx = updatedScenes.findIndex(s => s.id === sceneId);
    updatedScenes[idx].status = 'generating';
    onProjectUpdate({ ...currentProject, scenes: updatedScenes });

    try {
      const imageUrl = await generateImage(`${style} style: ${updatedScenes[idx].imagePrompt}`);
      updatedScenes[idx].assetUrl = imageUrl;
      updatedScenes[idx].status = 'pending';
      onProjectUpdate({ ...currentProject, scenes: updatedScenes });
    } catch (e) {
      updatedScenes[idx].status = 'failed';
    }
  };

  const handleGenerateVideo = async (sceneId: string) => {
    if (!currentProject) return;
    const updatedScenes = [...currentProject.scenes];
    const idx = updatedScenes.findIndex(s => s.id === sceneId);
    updatedScenes[idx].status = 'generating';
    onProjectUpdate({ ...currentProject, scenes: updatedScenes });

    try {
      const videoUrl = await generateVideo(`${style} style motion: ${updatedScenes[idx].videoPrompt}`, updatedScenes[idx].assetUrl);
      updatedScenes[idx].videoUrl = videoUrl;
      updatedScenes[idx].status = 'completed';
      onProjectUpdate({ ...currentProject, scenes: updatedScenes });
    } catch (e) {
      updatedScenes[idx].status = 'failed';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {!currentProject ? (
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div className="glass p-8 rounded-3xl space-y-6">
            <h2 className="text-3xl font-bold">Story Engine</h2>
            <p className="text-neutral-400">Turn documents, scripts, or simple ideas into cinematic episodic series or 3D children's fairy tales.</p>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-400">Visual Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {['3D Pixar Animation', 'Cinematic Movie', 'Anime Ghibli', 'Hyper-Realistic'].map(s => (
                    <button
                      key={s}
                      onClick={() => setStyle(s)}
                      className={`py-2 px-3 text-xs rounded-lg border transition-all ${
                        style === s ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-neutral-800 border-neutral-700 text-neutral-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="A story about a small robot named 'Spark' who discovers a magical forest in a post-apocalyptic world..."
                className="w-full h-48 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-600 outline-none resize-none"
              />
              
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-2xl font-bold shadow-xl shadow-indigo-600/20 transition-all"
              >
                {loading ? 'Developing Story...' : 'Start Production'}
              </button>
            </div>
          </div>
          
          <div className="space-y-6 lg:mt-10">
            <div className="p-6 border border-indigo-500/20 bg-indigo-500/5 rounded-2xl">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-500 rounded-full" />
                Feature Highlight
              </h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                The Story Engine analyzes character consistency across scenes and generates optimized prompts for Veo 3.1 to maintain a cohesive look.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="col-span-full flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold">{currentProject.name}</h2>
              <div className="flex items-center gap-2 text-neutral-500 text-sm mt-1">
                <span className="px-2 py-0.5 bg-neutral-800 rounded text-xs uppercase font-bold tracking-tighter">{style}</span>
                <span>•</span>
                <p>{currentProject.description}</p>
              </div>
            </div>
            <button 
              onClick={() => onProjectUpdate(null)}
              className="px-4 py-2 border border-neutral-800 rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Back to Start
            </button>
          </div>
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
      )}
    </div>
  );
};

export default StoryStudio;
