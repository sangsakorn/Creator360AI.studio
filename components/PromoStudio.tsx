
import React, { useState, useRef, useEffect } from 'react';
import { Project, ExtractedProduct, ModelTemplate, VideoScript, GeneratedVideo, Scene } from '../types';
import { 
  generateSmartScripts,
  parseCSV,
  generateImage,
  generateVideo
} from '../services/gemini';

type WorkflowStep = 'PREPARATION' | 'CONFIGURATION' | 'PROCESSING' | 'LIBRARY';

const PRODUCTS_KEY = 'v2_studio_products';
const VIDEOS_KEY = 'v2_studio_videos';

interface Props {
  onProjectUpdate: (updatedProject: Project | null) => void;
  currentProject: Project | null;
}

const PromoStudio: React.FC<Props> = ({ onProjectUpdate, currentProject }) => {
  const [step, setStep] = useState<WorkflowStep>('PREPARATION');
  const [products, setProducts] = useState<ExtractedProduct[]>(() => {
    const saved = localStorage.getItem(PRODUCTS_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [videoLibrary, setVideoLibrary] = useState<GeneratedVideo[]>(() => {
    const saved = localStorage.getItem(VIDEOS_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [renderStatus, setRenderStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    localStorage.setItem(VIDEOS_KEY, JSON.stringify(videoLibrary));
  }, [products, videoLibrary]);

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      const parsed = parseCSV(event.target?.result as string);
      setProducts(prev => [...prev, ...parsed]);
    };
    reader.readAsText(file);
  };

  const generateAIPresets = async () => {
    const selected = products.filter(p => p.selected && !p.scripts);
    if (selected.length === 0) return setStep('CONFIGURATION');
    
    setIsProcessing(true);
    setErrorMessage(null);
    const updated = [...products];
    try {
      for (const p of updated) {
        if (p.selected && !p.scripts) {
          setRenderStatus(`Analyzing: ${p.name}`);
          const { scripts, bestStyle, storyboard } = await generateSmartScripts(p);
          p.scripts = scripts;
          p.bestStyle = bestStyle;
          p.storyboardPlan = storyboard;
          
          setRenderStatus(`Generating Preview for: ${p.name}`);
          p.thumbnail = await generateImage(`Professional product photo of ${p.name}, clean studio lighting, 9:16`);
          
          setProducts([...updated]);
        }
      }
      setStep('CONFIGURATION');
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes("429") || err?.status === "RESOURCE_EXHAUSTED") {
        setErrorMessage("API Quota exceeded. Please wait a minute and try again.");
      } else {
        setErrorMessage("An error occurred during analysis. Please try again.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const startBatchProduction = async () => {
    const selected = products.filter(p => p.selected && p.storyboardPlan);
    setStep('PROCESSING');
    setProgress(0);
    setErrorMessage(null);

    try {
      for (let i = 0; i < selected.length; i++) {
        const p = selected[i];
        setRenderStatus(`Rendering Storyboard: ${p.name}`);
        
        const renderedFrames: Scene[] = [];
        
        for (const plan of p.storyboardPlan!) {
          setRenderStatus(`Generating Frame: ${plan.type} for ${p.name}`);
          const imgUrl = await generateImage(plan.imagePrompt);
          renderedFrames.push({ ...plan, assetUrl: imgUrl, id: Math.random().toString(), status: 'completed' });
        }

        setRenderStatus(`Animating Hero Clip for ${p.name}...`);
        const heroVideo = await generateVideo(renderedFrames[1].videoPrompt, renderedFrames[1].assetUrl);

        const newVideo: GeneratedVideo = {
          id: `vid-${Date.now()}-${i}`,
          productId: p.id,
          productName: p.name,
          thumbnail: renderedFrames[0].assetUrl || p.thumbnail || '',
          frames: renderedFrames,
          mainVideoUrl: heroVideo,
          style: p.bestStyle || 'PRODUCT_ONLY',
          createdAt: Date.now()
        };
        
        setVideoLibrary(prev => [newVideo, ...prev]);
        setProgress(Math.round(((i + 1) / selected.length) * 100));
      }
      setStep('LIBRARY');
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes("429") || err?.status === "RESOURCE_EXHAUSTED") {
        setErrorMessage("Quota exceeded while rendering. Progress saved. Please resume later.");
      } else {
        setErrorMessage("Production interrupted by an engine error.");
      }
      setStep('CONFIGURATION'); // Go back so they can try again
    }
  };

  const selectedCount = products.filter(p => p.selected).length;

  const renderStep = () => {
    switch (step) {
      case 'PREPARATION':
        return (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex justify-between items-center bg-neutral-900/80 p-8 rounded-[2.5rem] border border-neutral-800 shadow-2xl">
              <div>
                <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">1. Product Database</h2>
                <p className="text-neutral-500 text-sm mt-1">จัดการคลังสินค้า เลือกรายการที่ต้องการผลิตวิดีโอ</p>
              </div>
              <div className="flex gap-4">
                <div className="px-6 py-3 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl flex items-center gap-3">
                   <span className="text-indigo-400 font-black text-xl italic">{selectedCount}</span>
                   <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Items Selected</span>
                </div>
                <button onClick={() => csvInputRef.current?.click()} className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-indigo-600/20">Add CSV Data</button>
                <input type="file" ref={csvInputRef} onChange={handleCsvUpload} className="hidden" accept=".csv" />
                <button onClick={() => setStep('LIBRARY')} className="px-6 py-4 border border-neutral-800 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-neutral-800 transition-all">My Library ({videoLibrary.length})</button>
              </div>
            </div>

            {errorMessage && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 text-sm font-bold flex items-center gap-3">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {errorMessage}
              </div>
            )}

            <div className="bg-neutral-900/30 rounded-[2.5rem] border border-neutral-800 overflow-hidden shadow-2xl backdrop-blur-xl">
              <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
                <table className="w-full text-left">
                  <thead className="bg-neutral-800 text-neutral-400 text-[10px] uppercase font-black tracking-[0.2em] sticky top-0 z-10">
                    <tr>
                      <th className="p-6 w-16 text-center">
                        <input 
                          type="checkbox" 
                          checked={products.length > 0 && products.every(p => p.selected)}
                          onChange={(e) => setProducts(products.map(p => ({...p, selected: e.target.checked})))} 
                          className="rounded-md bg-neutral-900 border-neutral-700 text-indigo-600"
                        />
                      </th>
                      <th className="p-6">Product Information</th>
                      <th className="p-6">Price & Comm</th>
                      <th className="p-6">Sales Volume</th>
                      <th className="p-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/50">
                    {products.map(p => (
                      <tr key={p.id} className={`hover:bg-white/5 transition-all ${p.selected ? 'bg-indigo-600/5' : ''}`}>
                        <td className="p-6 text-center">
                          <input 
                            type="checkbox" 
                            checked={p.selected} 
                            onChange={() => setProducts(products.map(prod => prod.id === p.id ? {...prod, selected: !prod.selected} : prod))} 
                            className="rounded-md bg-neutral-900 border-neutral-700 text-indigo-600"
                          />
                        </td>
                        <td className="p-6">
                           <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-xl bg-neutral-800 flex items-center justify-center font-black text-neutral-600 overflow-hidden border border-white/5">
                                 {p.thumbnail ? <img src={p.thumbnail} className="w-full h-full object-cover" /> : 'IMG'}
                              </div>
                              <div>
                                 <p className="text-sm font-bold text-neutral-200 line-clamp-1">{p.name}</p>
                                 <p className="text-[10px] text-neutral-500 uppercase font-black tracking-tighter">{p.storeName}</p>
                              </div>
                           </div>
                        </td>
                        <td className="p-6">
                           <div className="flex flex-col">
                              <span className="text-emerald-400 font-mono font-bold">{p.price}</span>
                              <span className="text-neutral-500 text-[10px]">Comm: {p.commissionAmount} ({p.commissionRate})</span>
                           </div>
                        </td>
                        <td className="p-6">
                           <div className="px-3 py-1 bg-indigo-600/10 border border-indigo-500/20 rounded-full inline-block">
                              <span className="text-indigo-400 font-mono text-xs font-black">{p.salesVolume}</span>
                           </div>
                        </td>
                        <td className="p-6 text-right">
                          <button onClick={() => setProducts(products.filter(pr => pr.id !== p.id))} className="w-8 h-8 rounded-full hover:bg-red-500/10 text-neutral-700 hover:text-red-500 transition-all flex items-center justify-center">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {products.length === 0 && <div className="p-32 text-center space-y-4">
                   <div className="w-20 h-20 bg-neutral-800 rounded-3xl mx-auto flex items-center justify-center">
                      <svg className="w-10 h-10 text-neutral-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                   </div>
                   <p className="text-neutral-600 italic font-medium">No products loaded. Please upload a Shopee/TikTok CSV file.</p>
                </div>}
              </div>
            </div>

            {selectedCount > 0 && (
              <div className="flex justify-end pt-4">
                <button 
                  onClick={generateAIPresets}
                  disabled={isProcessing}
                  className="px-16 py-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-[2rem] font-black text-xl uppercase italic tracking-tighter transition-all shadow-2xl shadow-indigo-600/40"
                >
                  {isProcessing ? 'AI กำลังวิเคราะห์สินค้า...' : `วิเคราะห์ ${selectedCount} รายการ`}
                </button>
              </div>
            )}
          </div>
        );

      case 'CONFIGURATION':
        const configured = products.filter(p => p.selected && p.scripts);
        return (
          <div className="space-y-10 animate-in slide-in-from-right-8 duration-700">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-4xl font-black italic tracking-tighter uppercase text-white">2. Storyboard Strategy</h2>
                <p className="text-neutral-500 mt-2">AI เลือกสไตล์ที่ดีที่สุดให้แล้ว คุณสามารถปรับเปลี่ยนสคริปต์ได้ก่อน Render</p>
              </div>
              <button onClick={() => setStep('PREPARATION')} className="px-8 py-3 border border-neutral-800 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-neutral-800 transition-all">แก้ไขรายการสินค้า</button>
            </div>

            {errorMessage && (
              <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-2xl text-orange-400 text-sm font-bold flex items-center gap-3">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {errorMessage}
              </div>
            )}

            <div className="space-y-8">
               {configured.map(p => (
                 <div key={p.id} className="glass p-10 rounded-[3rem] border-neutral-800 space-y-8 shadow-2xl">
                    <div className="flex justify-between items-start">
                       <div className="flex items-center gap-6">
                          <div className="w-24 h-32 rounded-2xl bg-neutral-900 border border-white/5 overflow-hidden shadow-2xl">
                             <img src={p.thumbnail} className="w-full h-full object-cover" />
                          </div>
                          <div>
                             <span className="px-3 py-1 bg-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest italic mb-2 inline-block">Recommended: {p.bestStyle}</span>
                             <h3 className="text-2xl font-black italic tracking-tight text-white uppercase">{p.name}</h3>
                             <p className="text-neutral-500 text-xs italic mt-1 font-medium line-clamp-2">Best for: {p.bestStyle === 'PROFESSIONAL_F' ? 'Beauty/Lifestyle' : 'General Tech/Value'}</p>
                          </div>
                       </div>
                    </div>

                    <div className="grid lg:grid-cols-5 gap-4">
                       {p.storyboardPlan?.map((s, idx) => (
                         <div key={idx} className="p-6 bg-black/40 rounded-3xl border border-neutral-800 group hover:border-indigo-500/30 transition-all">
                            <p className="text-[9px] font-black text-neutral-600 uppercase tracking-widest mb-3 italic">Frame {idx+1}: {s.type}</p>
                            <p className="text-xs text-neutral-300 font-bold line-clamp-3 leading-relaxed">"{s.description}"</p>
                         </div>
                       ))}
                    </div>

                    <div className="grid lg:grid-cols-2 gap-4">
                       <div className="p-6 bg-indigo-600/5 rounded-3xl border border-indigo-500/20">
                          <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Chosen Hook</h4>
                          <p className="text-sm italic font-medium text-neutral-200">"{p.scripts?.find(s => s.style === p.bestStyle)?.hook}"</p>
                       </div>
                       <div className="p-6 bg-emerald-600/5 rounded-3xl border border-emerald-500/20">
                          <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">Offer Link (CTA)</h4>
                          <p className="text-sm font-mono text-neutral-400 truncate">{p.offerLink}</p>
                       </div>
                    </div>
                 </div>
               ))}
            </div>

            <div className="flex justify-end sticky bottom-10 z-20">
               <button 
                  onClick={startBatchProduction}
                  className="px-20 py-8 bg-indigo-600 hover:bg-indigo-700 rounded-[2.5rem] font-black text-2xl uppercase italic tracking-tighter transition-all shadow-[0_20px_50px_rgba(79,70,229,0.4)] flex items-center gap-4"
               >
                 <span>START RENDERING STORYBOARDS</span>
                 <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
               </button>
            </div>
          </div>
        );

      case 'PROCESSING':
        return (
          <div className="h-[70vh] flex flex-col items-center justify-center space-y-12 animate-in zoom-in-95 duration-1000">
             <div className="relative">
                <div className="w-48 h-48 border-[6px] border-indigo-500/20 rounded-full" />
                <div className="absolute inset-0 border-[6px] border-indigo-500 border-t-transparent rounded-full animate-spin shadow-[0_0_30px_rgba(79,70,229,0.3)]" />
                <div className="absolute inset-0 flex items-center justify-center font-black text-5xl italic tracking-tighter text-white">{progress}%</div>
             </div>
             <div className="text-center space-y-4">
                <h3 className="text-3xl font-black uppercase italic tracking-tighter text-indigo-400 animate-pulse">{renderStatus}</h3>
                <p className="text-neutral-500 text-sm font-medium italic">Gemini 3 Pro & Veo 3.1 are building your multi-frame promotional sheets...</p>
             </div>
          </div>
        );

      case 'LIBRARY':
        return (
          <div className="space-y-10 animate-in fade-in duration-1000 pb-20">
            <div className="flex justify-between items-center">
               <h2 className="text-4xl font-black italic tracking-tighter uppercase text-emerald-400">Production Library</h2>
               <div className="flex gap-4">
                 <button onClick={() => setStep('PREPARATION')} className="px-8 py-4 bg-neutral-900 border border-neutral-800 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-neutral-800 transition-all">New Production</button>
                 <button onClick={() => { if(confirm("ล้างคลังวิดีโอทั้งหมด?")) setVideoLibrary([]); }} className="px-8 py-4 border border-red-500/20 text-red-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-500/10 transition-all">Clear All</button>
               </div>
            </div>

            <div className="grid gap-12">
               {videoLibrary.map(v => (
                 <div key={v.id} className="glass rounded-[4rem] overflow-hidden border-neutral-800 group shadow-2xl p-10 space-y-10">
                    <div className="flex justify-between items-center border-b border-neutral-800 pb-8">
                       <div className="flex items-center gap-6">
                          <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-lg">
                             <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" /></svg>
                          </div>
                          <div>
                             <h4 className="text-2xl font-black italic uppercase tracking-tight text-white">{v.productName}</h4>
                             <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest italic">{v.style} Style • {new Date(v.createdAt).toLocaleDateString()}</p>
                          </div>
                       </div>
                       <div className="flex gap-4">
                          <a href={v.mainVideoUrl} download className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-emerald-600/30 flex items-center gap-3">
                             <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                             Download Video
                          </a>
                          <button onClick={() => alert("กำลังส่งไฟล์ไปที่ Google Drive...")} className="px-8 py-4 bg-neutral-800 hover:bg-neutral-700 rounded-2xl font-black text-xs uppercase tracking-widest transition-all">Sync to Drive</button>
                       </div>
                    </div>

                    <div className="grid lg:grid-cols-6 gap-6">
                       <div className="lg:col-span-2 aspect-[9/16] bg-black rounded-[3rem] overflow-hidden border border-white/5 shadow-2xl relative">
                          <video src={v.mainVideoUrl} className="w-full h-full object-cover" controls autoPlay loop muted />
                          <div className="absolute top-6 left-6 px-3 py-1 bg-indigo-600 rounded-full text-[9px] font-black uppercase tracking-widest">Main Clip</div>
                       </div>
                       <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                          {v.frames.map((frame, fIdx) => (
                            <div key={fIdx} className="space-y-3">
                               <div className="aspect-[9/16] bg-neutral-900 rounded-3xl overflow-hidden border border-neutral-800 shadow-xl group/frame relative">
                                  <img src={frame.assetUrl} className="w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/frame:opacity-100 transition-all flex items-center justify-center">
                                     <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                     </button>
                                  </div>
                               </div>
                               <p className="text-[9px] font-black text-neutral-600 uppercase tracking-widest text-center italic">{frame.type}</p>
                            </div>
                          ))}
                       </div>
                    </div>
                 </div>
               ))}
               {videoLibrary.length === 0 && <div className="col-span-full py-32 text-center text-neutral-600 italic">วิดีโอที่สร้างเสร็จจะปรากฏที่นี่...</div>}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="pb-32">
      {renderStep()}
      <style>{`
        .glass { background: rgba(0,0,0,0.6); backdrop-filter: blur(30px); border: 1px solid rgba(255,255,255,0.05); }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default PromoStudio;
