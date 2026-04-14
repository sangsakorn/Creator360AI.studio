import React, { useState, useRef, useEffect } from 'react';
import { Project, AssemblyState } from '../types';
import { FilmStrip, UploadSimple, FloppyDisk, ArrowLeft } from '@phosphor-icons/react';

interface Props {
  projects: Project[];
  currentProject: Project | null;
  onProjectSelect: (p: Project | null) => void;
}

const AssemblyStudio: React.FC<Props> = ({ projects, currentProject, onProjectSelect }) => {
  const [localAssembly, setLocalAssembly] = useState<AssemblyState | null>(null);
  const [importedVideos, setImportedVideos] = useState<{ id: string; url: string; name: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (currentProject) {
      if (currentProject.assembly) {
        setLocalAssembly(currentProject.assembly);
      } else {
        const ids = currentProject.scenes.filter(s => s.videoUrl).map(s => s.id);
        setLocalAssembly({ clipOrder: ids, trims: {}, transitions: {} });
      }
    }
  }, [currentProject?.id]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const url = URL.createObjectURL(file);
      setImportedVideos(prev => [...prev, { id: `imp-${Date.now()}-${Math.random()}`, url, name: file.name }]);
    });
  };

  const handleSave = () => {
    if (currentProject && localAssembly) {
      onProjectSelect({ ...currentProject, assembly: localAssembly });
    }
  };

  if (!currentProject && importedVideos.length === 0) {
    return (
      <div className="space-y-10" data-testid="assembly-select">
        <div className="bg-surface rounded-lg border border-white/[0.08] p-10 text-center space-y-6">
          <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-lg mx-auto flex items-center justify-center">
            <FilmStrip size={32} className="text-primary" />
          </div>
          <div>
            <h2 className="text-3xl font-heading font-bold">Narrative Assembly</h2>
            <p className="text-white/40 text-sm mt-2">Select a completed project to edit, or import your own video clips</p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-8 py-3.5 bg-primary hover:bg-primary-hover rounded-lg font-bold text-sm transition-all inline-flex items-center gap-2"
            data-testid="import-clips-btn"
          >
            <UploadSimple size={16} weight="bold" /> Import Video Clips
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple accept="video/*" className="hidden" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(p => (
            <button
              key={p.id}
              onClick={() => onProjectSelect(p)}
              className="p-6 bg-surface rounded-lg text-left border border-white/[0.08] hover:border-primary/30 transition-all space-y-3 group"
              data-testid={`project-select-${p.id}`}
            >
              <div className="flex justify-between items-start">
                <span className="px-2 py-0.5 bg-primary/10 border border-primary/20 rounded text-[9px] font-bold text-primary uppercase tracking-wider">{p.mode}</span>
                <span className="text-[10px] text-white/20">{new Date(p.createdAt).toLocaleDateString()}</span>
              </div>
              <h3 className="font-heading font-bold text-lg group-hover:text-primary transition-colors">{p.name}</h3>
              <p className="text-sm text-white/30">{p.scenes.length} scenes ready for edit</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="assembly-editor">
      <div className="flex justify-between items-end">
        <div>
          <button onClick={() => onProjectSelect(null)} className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1 hover:underline flex items-center gap-1" data-testid="exit-editor-btn">
            <ArrowLeft size={10} /> Exit Editor
          </button>
          <h2 className="text-3xl font-heading font-bold">Timeline Editor</h2>
        </div>
        <button onClick={handleSave} className="px-6 py-3 bg-accent/20 text-accent rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-accent/30 transition-all" data-testid="save-assembly-btn">
          <FloppyDisk size={16} weight="bold" /> Save Production
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="aspect-video bg-black rounded-lg border border-white/5 flex items-center justify-center">
            <p className="text-white/15 font-heading font-bold uppercase tracking-widest text-sm">Live Preview</p>
          </div>

          <div className="bg-surface rounded-lg border border-white/[0.08] p-5 space-y-4">
            <h4 className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Clip Sequences</h4>
            {currentProject?.scenes.filter(s => s.videoUrl).map((s, idx) => (
              <div key={s.id} className="flex items-center gap-4 p-3 bg-black/30 border border-white/5 rounded-lg hover:border-primary/20 transition-all">
                <span className="w-7 h-7 rounded-lg bg-surface flex items-center justify-center text-[10px] font-bold text-white/30">{idx + 1}</span>
                <div className="w-20 aspect-video bg-black rounded-lg overflow-hidden border border-white/5 shrink-0">
                  <video src={s.videoUrl} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold">{s.type} - Shot {s.id.slice(-4)}</p>
                  <input type="range" className="w-full accent-primary h-1 mt-1.5" />
                </div>
                <span className="text-[9px] font-bold text-white/20">3.2s</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-surface rounded-lg border border-white/[0.08] p-5 space-y-4">
            <h4 className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Imported Assets</h4>
            <div className="grid grid-cols-2 gap-3">
              {importedVideos.map(v => (
                <div key={v.id} className="aspect-square bg-black rounded-lg border border-white/5 overflow-hidden relative group">
                  <video src={v.url} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                    <button className="px-3 py-1 bg-primary rounded-lg text-[9px] font-bold">Add</button>
                  </div>
                </div>
              ))}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square border border-dashed border-white/10 rounded-lg flex flex-col items-center justify-center gap-1.5 hover:border-primary/40 transition-all text-white/20"
                data-testid="add-more-clips-btn"
              >
                <UploadSimple size={20} />
                <span className="text-[8px] font-bold uppercase tracking-widest">Add Files</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssemblyStudio;
