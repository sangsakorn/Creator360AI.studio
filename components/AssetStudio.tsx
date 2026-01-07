
import React, { useState } from 'react';
import { generateImage } from '../services/gemini';
import { Asset, Project } from '../types';

interface Props {
  onProjectUpdate: (p: Project | null) => void;
  currentProject: Project | null;
}

const AssetStudio: React.FC<Props> = ({ onProjectUpdate, currentProject }) => {
  const [prompt, setPrompt] = useState('');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const url = await generateImage(prompt);
      const newAsset: Asset = {
        id: Date.now().toString(),
        url,
        prompt,
        type: 'image'
      };
      setAssets([newAsset, ...assets]);
      setPrompt('');
    } catch (e) {
      console.error(e);
      alert("Generation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="glass p-8 rounded-3xl max-w-2xl mx-auto text-center space-y-6">
        <h2 className="text-3xl font-bold">Concept Generator</h2>
        <p className="text-neutral-400">Generate individual characters, scenes, or environments to use in your productions.</p>
        
        <div className="flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A heroic golden retriever wearing a space suit..."
            className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-600"
          />
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
          >
            {loading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {assets.map(asset => (
          <div key={asset.id} className="glass rounded-xl overflow-hidden border border-neutral-800 group relative">
            <img src={asset.url} className="w-full aspect-square object-cover" alt={asset.prompt} />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
              <p className="text-[10px] text-white line-clamp-2">{asset.prompt}</p>
            </div>
          </div>
        ))}
        {assets.length === 0 && !loading && (
          <div className="col-span-full py-20 text-center text-neutral-600">
            No assets generated yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetStudio;
