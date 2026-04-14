import React, { useState, useRef, useEffect } from 'react';
import { Project, ExtractedProduct, GeneratedVideo, Scene } from '../types';
import { api } from '../services/api';
import { UploadSimple, Trash, Lightning, Play, DownloadSimple, ArrowLeft, Package, SpinnerGap } from '@phosphor-icons/react';

type Step = 'PREPARATION' | 'CONFIGURATION' | 'PROCESSING' | 'LIBRARY';
const PRODUCTS_KEY = 'v2_studio_products';
const VIDEOS_KEY = 'v2_studio_videos';

interface Props {
  onProjectUpdate: (p: Project | null) => void;
  currentProject: Project | null;
}

const PromoStudio: React.FC<Props> = () => {
  const [step, setStep] = useState<Step>('PREPARATION');
  const [products, setProducts] = useState<ExtractedProduct[]>(() => {
    const s = localStorage.getItem(PRODUCTS_KEY);
    return s ? JSON.parse(s) : [];
  });
  const [videoLibrary, setVideoLibrary] = useState<GeneratedVideo[]>(() => {
    const s = localStorage.getItem(VIDEOS_KEY);
    return s ? JSON.parse(s) : [];
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState<string | null>(null);
  const csvRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    localStorage.setItem(VIDEOS_KEY, JSON.stringify(videoLibrary));
  }, [products, videoLibrary]);

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const result = await api.parseCSV(ev.target?.result as string);
        setProducts(prev => [...prev, ...result.products]);
      } catch {
        alert("CSV parsing failed");
      }
    };
    reader.readAsText(file);
  };

  const generateAIPresets = async () => {
    const selected = products.filter(p => p.selected && !p.scripts);
    if (selected.length === 0) return setStep('CONFIGURATION');

    setIsProcessing(true);
    setError(null);
    const updated = [...products];
    try {
      for (const p of updated) {
        if (p.selected && !p.scripts) {
          setStatusMsg(`Analyzing: ${p.name}`);
          const data = await api.generateScripts(p.name, p.price, p.offerLink);
          p.scripts = data.scripts || [];
          p.bestStyle = data.bestStyle || 'PRODUCT_ONLY';
          p.storyboardPlan = (data.storyboard || []).map((s: any) => ({ ...s, id: Math.random().toString(), status: 'pending' }));

          setStatusMsg(`Generating preview: ${p.name}`);
          try {
            const img = await api.generateImage(`Professional product photo of ${p.name}, clean studio lighting, 9:16`);
            p.thumbnail = img.url;
          } catch { /* skip thumbnail */ }

          setProducts([...updated]);
        }
      }
      setStep('CONFIGURATION');
    } catch (err: any) {
      setError(err.message || "Analysis failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const startBatchProduction = async () => {
    const selected = products.filter(p => p.selected && p.storyboardPlan);
    setStep('PROCESSING');
    setProgress(0);
    setError(null);

    try {
      for (let i = 0; i < selected.length; i++) {
        const p = selected[i];
        setStatusMsg(`Rendering: ${p.name}`);

        const renderedFrames: Scene[] = [];
        for (const plan of p.storyboardPlan!) {
          setStatusMsg(`Frame: ${plan.type} for ${p.name}`);
          try {
            const img = await api.generateImage(plan.imagePrompt);
            renderedFrames.push({ ...plan, assetUrl: img.url, id: Math.random().toString(), status: 'completed' });
          } catch {
            renderedFrames.push({ ...plan, id: Math.random().toString(), status: 'failed' });
          }
        }

        let heroVideoUrl = '';
        if (renderedFrames.length > 1) {
          setStatusMsg(`Animating hero clip: ${p.name}`);
          try {
            const vid = await api.generateVideo(renderedFrames[1].videoPrompt || `Cinematic video of ${p.name}`, 'sora-2', '9:16');
            heroVideoUrl = vid.video_url || '';
          } catch { /* skip video */ }
        }

        const newVideo: GeneratedVideo = {
          id: `vid-${Date.now()}-${i}`,
          productId: p.id,
          productName: p.name,
          thumbnail: renderedFrames[0]?.assetUrl || p.thumbnail || '',
          frames: renderedFrames,
          mainVideoUrl: heroVideoUrl,
          style: p.bestStyle || 'PRODUCT_ONLY',
          createdAt: Date.now()
        };
        setVideoLibrary(prev => [newVideo, ...prev]);
        setProgress(Math.round(((i + 1) / selected.length) * 100));
      }
      setStep('LIBRARY');
    } catch (err: any) {
      setError(err.message || "Production interrupted");
      setStep('CONFIGURATION');
    }
  };

  const selectedCount = products.filter(p => p.selected).length;

  if (step === 'PROCESSING') {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center space-y-10" data-testid="processing-view">
        <div className="relative w-40 h-40">
          <div className="absolute inset-0 border-4 border-white/5 rounded-full" />
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center font-heading font-bold text-4xl">{progress}%</div>
        </div>
        <div className="text-center">
          <h3 className="text-xl font-heading font-bold text-primary animate-pulse">{statusMsg}</h3>
          <p className="text-white/30 text-sm mt-2">Gemini & CometAPI are building your promo content...</p>
        </div>
      </div>
    );
  }

  if (step === 'LIBRARY') {
    return (
      <div className="space-y-8 pb-20" data-testid="library-view">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-heading font-bold text-accent">Production Library</h2>
          <div className="flex gap-3">
            <button onClick={() => setStep('PREPARATION')} className="px-5 py-2.5 bg-surface border border-white/[0.08] rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-surface-hover transition-all" data-testid="new-production-btn">
              New Production
            </button>
            <button onClick={() => { if (confirm("Clear all videos?")) setVideoLibrary([]); }} className="px-5 py-2.5 border border-red-500/20 text-red-400 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-red-500/10 transition-all" data-testid="clear-library-btn">
              Clear All
            </button>
          </div>
        </div>

        {videoLibrary.map(v => (
          <div key={v.id} className="bg-surface rounded-lg border border-white/[0.08] p-6 space-y-6" data-testid={`video-item-${v.id}`}>
            <div className="flex justify-between items-center border-b border-white/[0.08] pb-4">
              <div>
                <h4 className="text-xl font-heading font-bold">{v.productName}</h4>
                <p className="text-white/30 text-xs">{v.style} - {new Date(v.createdAt).toLocaleDateString()}</p>
              </div>
              {v.mainVideoUrl && (
                <a href={v.mainVideoUrl} download className="px-5 py-2.5 bg-accent/20 text-accent rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-accent/30 transition-all" data-testid={`download-main-video-${v.id}`}>
                  <DownloadSimple size={14} weight="bold" /> Download Video
                </a>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {v.frames.map((frame, idx) => (
                <div key={idx} className="aspect-[9/16] bg-black rounded-lg overflow-hidden border border-white/5">
                  {frame.assetUrl ? (
                    <img src={frame.assetUrl} className="w-full h-full object-cover" alt={frame.type} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/10 text-xs">{frame.type}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        {videoLibrary.length === 0 && <p className="text-center text-white/20 py-20">No videos yet...</p>}
      </div>
    );
  }

  if (step === 'CONFIGURATION') {
    const configured = products.filter(p => p.selected && p.scripts);
    return (
      <div className="space-y-8" data-testid="config-view">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-heading font-bold">Storyboard Strategy</h2>
            <p className="text-white/40 mt-1 text-sm">AI has selected the best styles. Review before rendering.</p>
          </div>
          <button onClick={() => setStep('PREPARATION')} className="flex items-center gap-2 px-4 py-2 border border-white/[0.08] rounded-lg text-xs font-bold hover:bg-surface-hover transition-all" data-testid="back-to-products-btn">
            <ArrowLeft size={14} /> Back
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-bold">{error}</div>
        )}

        {configured.map(p => (
          <div key={p.id} className="bg-surface rounded-lg border border-white/[0.08] p-6 space-y-6">
            <div className="flex items-center gap-5">
              {p.thumbnail && (
                <div className="w-16 h-24 rounded-lg overflow-hidden border border-white/5 shrink-0">
                  <img src={p.thumbnail} className="w-full h-full object-cover" alt={p.name} />
                </div>
              )}
              <div>
                <span className="px-2 py-0.5 bg-primary rounded text-[9px] font-bold uppercase tracking-wider">{p.bestStyle}</span>
                <h3 className="text-xl font-heading font-bold mt-1">{p.name}</h3>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-3">
              {p.storyboardPlan?.map((s, idx) => (
                <div key={idx} className="p-4 bg-black/40 rounded-lg border border-white/5">
                  <p className="text-[8px] font-bold text-white/20 uppercase tracking-widest mb-2">Frame {idx + 1}: {s.type}</p>
                  <p className="text-[11px] text-white/50 line-clamp-3">"{s.description}"</p>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="flex justify-end pt-4">
          <button
            onClick={startBatchProduction}
            className="px-12 py-5 bg-primary hover:bg-primary-hover rounded-lg font-heading font-bold text-xl tracking-tight transition-all shadow-[0_4px_30px_rgba(255,92,0,0.4)] flex items-center gap-3"
            data-testid="start-rendering-btn"
          >
            <Play size={20} weight="fill" /> Start Rendering
          </button>
        </div>
      </div>
    );
  }

  // PREPARATION step
  return (
    <div className="space-y-6" data-testid="preparation-view">
      <div className="flex justify-between items-center bg-surface p-6 rounded-lg border border-white/[0.08]">
        <div>
          <h2 className="text-2xl font-heading font-bold">Product Database</h2>
          <p className="text-white/40 text-sm mt-0.5">Manage products and select items for video production</p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-lg flex items-center gap-2">
            <span className="text-primary font-heading font-bold text-lg">{selectedCount}</span>
            <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Selected</span>
          </div>
          <button onClick={() => csvRef.current?.click()} className="px-5 py-2.5 bg-primary hover:bg-primary-hover rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2" data-testid="add-csv-btn">
            <UploadSimple size={14} weight="bold" /> Add CSV
          </button>
          <input type="file" ref={csvRef} onChange={handleCsvUpload} className="hidden" accept=".csv" />
          <button onClick={() => setStep('LIBRARY')} className="px-5 py-2.5 border border-white/[0.08] rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-surface-hover transition-all" data-testid="my-library-btn">
            Library ({videoLibrary.length})
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-bold">{error}</div>
      )}

      <div className="bg-surface rounded-lg border border-white/[0.08] overflow-hidden">
        <div className="max-h-[500px] overflow-y-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-hover text-white/30 text-[9px] uppercase tracking-[0.15em] font-bold sticky top-0 z-10">
              <tr>
                <th className="p-4 w-12">
                  <input
                    type="checkbox"
                    checked={products.length > 0 && products.every(p => p.selected)}
                    onChange={e => setProducts(products.map(p => ({ ...p, selected: e.target.checked })))}
                    className="rounded"
                    data-testid="select-all-checkbox"
                  />
                </th>
                <th className="p-4">Product</th>
                <th className="p-4">Price & Commission</th>
                <th className="p-4">Sales</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {products.map(p => (
                <tr key={p.id} className={`hover:bg-surface-hover transition-all ${p.selected ? 'bg-primary/5' : ''}`} data-testid={`product-row-${p.id}`}>
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={p.selected}
                      onChange={() => setProducts(products.map(pr => pr.id === p.id ? { ...pr, selected: !pr.selected } : pr))}
                      className="rounded"
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-black flex items-center justify-center overflow-hidden border border-white/5">
                        {p.thumbnail ? <img src={p.thumbnail} className="w-full h-full object-cover" alt="" /> : <Package size={16} className="text-white/20" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold line-clamp-1">{p.name}</p>
                        <p className="text-[10px] text-white/30">{p.storeName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-accent font-mono font-bold text-sm">{p.price}</span>
                    <p className="text-white/30 text-[10px]">Comm: {p.commissionAmount} ({p.commissionRate})</p>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 bg-primary/10 border border-primary/20 rounded text-primary font-mono text-xs font-bold">{p.salesVolume}</span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setProducts(products.filter(pr => pr.id !== p.id))}
                      className="w-8 h-8 rounded-lg hover:bg-red-500/10 text-white/20 hover:text-red-400 transition-all flex items-center justify-center"
                      data-testid={`delete-product-${p.id}`}
                    >
                      <Trash size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && (
            <div className="p-20 text-center">
              <UploadSimple size={40} className="text-white/10 mx-auto mb-3" />
              <p className="text-white/20 text-sm">No products loaded. Upload a CSV file to start.</p>
            </div>
          )}
        </div>
      </div>

      {selectedCount > 0 && (
        <div className="flex justify-end pt-2">
          <button
            onClick={generateAIPresets}
            disabled={isProcessing}
            className="px-10 py-4 bg-primary hover:bg-primary-hover disabled:opacity-50 rounded-lg font-heading font-bold text-lg tracking-tight transition-all shadow-[0_4px_30px_rgba(255,92,0,0.3)] flex items-center gap-3"
            data-testid="analyze-products-btn"
          >
            {isProcessing ? <><SpinnerGap size={20} className="animate-spin" /> Analyzing...</> : <><Lightning size={20} weight="fill" /> Analyze {selectedCount} Products</>}
          </button>
        </div>
      )}
    </div>
  );
};

export default PromoStudio;
