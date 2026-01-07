
import React, { useState, useRef } from 'react';
import { Mode, Project } from '../types';

interface HeaderProps {
  activeMode: Mode;
  project: Project | null;
}

const StudioHeader: React.FC<HeaderProps> = ({ activeMode, project }) => {
  const [logo, setLogo] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogo(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const titles = {
    [Mode.PROMO]: 'Promotion Studio',
    [Mode.STORY]: 'Story Engine',
    [Mode.ASSETS]: 'Asset Library',
    [Mode.ASSEMBLY]: 'Narrative Assembly',
    [Mode.LAB]: 'Smart Lab',
  };

  return (
    <header className="h-20 border-b border-neutral-800 flex items-center justify-between px-8 bg-neutral-900/40 backdrop-blur-xl sticky top-0 z-50">
      <div className="flex items-center gap-6">
        <div 
          onClick={() => logoInputRef.current?.click()}
          className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-xl shadow-lg cursor-pointer overflow-hidden border border-white/10 group"
        >
          {logo ? (
            <img src={logo} className="w-full h-full object-cover" alt="Logo" />
          ) : (
            <span>V</span>
          )}
          <input type="file" ref={logoInputRef} onChange={handleLogoUpload} accept="image/*" className="hidden" />
        </div>
        
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-black italic tracking-tight">{titles[activeMode]}</h1>
          <div className="h-4 w-[1px] bg-neutral-800" />
          <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Workflow Ready</p>
        </div>
      </div>
      
      <div className="flex items-center gap-8">
        <button className="text-xs font-black text-neutral-500 hover:text-white transition-all uppercase tracking-widest">
          Settings
        </button>
        <div className="h-6 w-[1px] bg-neutral-800" />
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
          <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">ENGINE READY</span>
        </div>
      </div>
    </header>
  );
};

export default StudioHeader;
