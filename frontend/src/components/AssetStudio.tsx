import React, { useState } from 'react';
import { api } from '../services/api';
import { Asset } from '../types';
import { MagicWand, SpinnerGap, ImageSquare } from '@phosphor-icons/react';

const AssetStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const result = await api.generateImage(prompt, '1024x1024');
      const newAsset: Asset = {
        id: Date.now().toString(),
        url: result.url,
        prompt,
        type: 'image'
      };
      setAssets([newAsset, ...assets]);
      setPrompt('');
    } catch (e: any) {
      alert(`Generation failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8" data-testid="asset-studio">
      <div className="bg-surface rounded-lg border border-white/[0.08] p-6 max-w-2xl mx-auto text-center space-y-5">
        <div>
          <h2 className="text-2xl font-heading font-bold">Concept Generator</h2>
          <p className="text-white/40 text-sm mt-1">Generate individual characters, scenes, or environments for your productions.</p>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleGenerate()}
            placeholder="A heroic golden retriever wearing a space suit..."
            className="flex-1 bg-transparent border border-white/10 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-white/20"
            data-testid="asset-prompt-input"
          />
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="px-5 bg-primary hover:bg-primary-hover disabled:opacity-40 rounded-lg font-bold flex items-center gap-2 transition-all text-sm"
            data-testid="create-asset-btn"
          >
            {loading ? <SpinnerGap size={16} className="animate-spin" /> : <MagicWand size={16} weight="bold" />}
            {loading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {assets.map(asset => (
          <div key={asset.id} className="bg-surface rounded-lg overflow-hidden border border-white/[0.08] group relative hover:border-primary/30 transition-all" data-testid={`asset-${asset.id}`}>
            <img src={asset.url} className="w-full aspect-square object-cover" alt={asset.prompt} />
            <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
              <p className="text-[10px] text-white/80 line-clamp-2">{asset.prompt}</p>
            </div>
          </div>
        ))}
        {assets.length === 0 && !loading && (
          <div className="col-span-full py-20 text-center">
            <ImageSquare size={40} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/20 text-sm">No assets generated yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetStudio;
