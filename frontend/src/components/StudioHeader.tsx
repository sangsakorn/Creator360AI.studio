import React, { useState, useRef } from 'react';
import { Mode, Project } from '../types';
import { Gear, SealCheck } from '@phosphor-icons/react';

interface HeaderProps {
  activeMode: Mode;
  project: Project | null;
}

const titles: Record<Mode, string> = {
  [Mode.PROMO]: 'Promotion Studio',
  [Mode.STORY]: 'Story Engine',
  [Mode.ASSETS]: 'Asset Library',
  [Mode.ASSEMBLY]: 'Narrative Assembly',
  [Mode.LAB]: 'Smart Lab',
};

const StudioHeader: React.FC<HeaderProps> = ({ activeMode }) => {
  const [logo, setLogo] = useState<string | null>(null);
  const logoRef = useRef<HTMLInputElement>(null);

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogo(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <header
      className="h-16 border-b border-white/[0.08] flex items-center justify-between px-6 lg:px-8 bg-black/60 backdrop-blur-xl sticky top-0 z-50"
      data-testid="studio-header"
    >
      <div className="flex items-center gap-5">
        <div
          onClick={() => logoRef.current?.click()}
          className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center font-heading font-bold text-lg cursor-pointer overflow-hidden border border-white/10 hover:scale-105 transition-transform"
          data-testid="logo-upload"
        >
          {logo ? <img src={logo} className="w-full h-full object-cover" alt="Logo" /> : <span>V</span>}
          <input type="file" ref={logoRef} onChange={handleLogo} accept="image/*" className="hidden" />
        </div>

        <div className="flex items-center gap-3">
          <h1 className="text-lg font-heading font-bold tracking-tight">{titles[activeMode]}</h1>
          <div className="h-4 w-px bg-white/10" />
          <p className="text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">Workflow Ready</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="text-white/40 hover:text-white transition-colors" data-testid="settings-btn">
          <Gear size={20} />
        </button>
        <div className="h-5 w-px bg-white/10" />
        <div className="flex items-center gap-2">
          <SealCheck size={16} weight="duotone" className="text-accent" />
          <span className="text-[9px] font-bold text-accent uppercase tracking-[0.15em]">Engine Ready</span>
        </div>
      </div>
    </header>
  );
};

export default StudioHeader;
