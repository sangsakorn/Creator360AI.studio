
import React, { useState, useRef, useEffect } from 'react';
import { Project, AssemblyState, Scene } from '../types';

interface Props {
  projects: Project[];
  currentProject: Project | null;
  onProjectSelect: (p: Project | null) => void;
}

const AssemblyStudio: React.FC<Props> = ({ projects, currentProject, onProjectSelect }) => {
  const [localAssembly, setLocalAssembly] = useState<AssemblyState | null>(null);
  const [importedVideos, setImportedVideos] = useState<{id: string, url: string, name: string}[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (currentProject) {
      if (currentProject.assembly) {
        setLocalAssembly(currentProject.assembly);
      } else {
        const videoSceneIds = currentProject.scenes
          .filter(s => s.videoUrl)
          .map(s => s.id);
        
        setLocalAssembly({
          clipOrder: videoSceneIds,
          trims: {},
          transitions: {}
        });
      }
    }
  }, [currentProject?.id]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const url = URL.createObjectURL(file);
      setImportedVideos(prev => [...prev, { id: `import-${Date.now()}-${Math.random()}`, url, name: file.name }]);
    });
  };

  const handleSaveAssembly = () => {
    if (currentProject && localAssembly) {
      onProjectSelect({
        ...currentProject,
        assembly: localAssembly
      });
    }
  };

  if (!currentProject && importedVideos.length === 0) {
    return (
      <div className="space-y-12 animate-in fade-in py-10">
        <div className="glass p-12 rounded-[4rem] text-center space-y-8 border-neutral-800 shadow-2xl">
           <div className="w-24 h-24 bg-indigo-600/10 border border-indigo-500/20 rounded-[2rem] mx-auto flex items-center justify-center">
              <svg className="w-12 h-12 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
           </div>
           <div>
              <h2 className="text-4xl font-black italic tracking-tighter uppercase text-white">Narrative Assembly</h2>
              <p className="text-neutral-500 text-sm mt-2">เลือกโปรเจกต์ที่สร้างเสร็จแล้วมาตัดต่อ หรืออัปโหลดวิดีโอจากเครื่องของคุณเอง</p>
           </div>
           
           <div className="flex justify-center gap-4">
              <button onClick={() => fileInputRef.current?.click()} className="px-12 py-5 bg-indigo-600 hover:bg-indigo-700 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-indigo-600/30">Import Video Clips</button>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple accept="video/*" className="hidden" />
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map(p => (
              <button
                key={p.id}
                onClick={() => onProjectSelect(p)}
                className="p-8 glass rounded-[3rem] text-left hover:border-indigo-500/50 transition-all space-y-4 border border-neutral-800 shadow-xl group"
              >
                <div className="flex justify-between items-start">
                  <span className="px-3 py-1 bg-indigo-600/10 border border-indigo-500/20 rounded-full text-[10px] font-black text-indigo-400 uppercase tracking-widest italic">{p.mode}</span>
                  <span className="text-[10px] text-neutral-600 font-bold">{new Date(p.createdAt).toLocaleDateString()}</span>
                </div>
                <h3 className="font-black text-xl italic uppercase tracking-tight group-hover:text-indigo-400 transition-all">{p.name}</h3>
                <p className="text-sm text-neutral-500 line-clamp-2 italic">Contains {p.scenes.length} frames/scenes Ready for final edit.</p>
              </button>
            ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in slide-in-from-bottom-8 py-10">
       <div className="flex justify-between items-end">
          <div>
             <button onClick={() => onProjectSelect(null)} className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2 hover:underline">← Exit Editor</button>
             <h2 className="text-4xl font-black italic tracking-tighter uppercase text-white">Timeline Editor</h2>
          </div>
          <button onClick={handleSaveAssembly} className="px-10 py-5 bg-emerald-600 hover:bg-emerald-700 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-emerald-600/30">Save Production</button>
       </div>

       <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
             <div className="aspect-video bg-black rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl relative">
                <div className="absolute inset-0 flex items-center justify-center">
                   <p className="text-neutral-600 italic font-black uppercase tracking-widest">Live Preview Engine</p>
                </div>
             </div>
             
             {/* Simple Timeline UI */}
             <div className="glass p-8 rounded-[3rem] border-neutral-800 space-y-6">
                <h4 className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Clip Sequences & Trimming</h4>
                <div className="space-y-3">
                   {currentProject?.scenes.filter(s => s.videoUrl).map((s, idx) => (
                     <div key={s.id} className="flex items-center gap-6 p-4 bg-black/40 border border-neutral-800 rounded-3xl hover:border-indigo-500/30 transition-all">
                        <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center font-black text-[10px] text-neutral-600">{idx+1}</div>
                        <div className="w-24 aspect-video bg-neutral-900 rounded-xl overflow-hidden shrink-0 border border-white/5">
                           <video src={s.videoUrl} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                           <p className="text-xs font-bold text-neutral-200">Shot {s.id.slice(-4)}</p>
                           <input type="range" className="w-full accent-indigo-500 h-1 mt-2" />
                        </div>
                        <div className="text-[9px] font-black text-neutral-500 uppercase italic">3.2s</div>
                     </div>
                   ))}
                </div>
             </div>
          </div>

          <div className="space-y-6">
             <div className="glass p-8 rounded-[3rem] border-neutral-800 space-y-6">
                <h4 className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Imported Assets</h4>
                <div className="grid grid-cols-2 gap-4">
                   {importedVideos.map(v => (
                     <div key={v.id} className="aspect-square bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden relative group">
                        <video src={v.url} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                           <button className="px-3 py-1 bg-indigo-600 rounded-lg text-[8px] font-black uppercase">Add</button>
                        </div>
                     </div>
                   ))}
                   <button onClick={() => fileInputRef.current?.click()} className="aspect-square border-2 border-dashed border-neutral-800 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-indigo-500/50 transition-all text-neutral-700">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      <span className="text-[8px] font-black uppercase tracking-widest">Add Files</span>
                   </button>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};

export default AssemblyStudio;
