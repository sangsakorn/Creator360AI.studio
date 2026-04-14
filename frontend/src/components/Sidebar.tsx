import React from 'react';
import { VideoCamera, BookOpen, Lightning, Image, FilmStrip } from '@phosphor-icons/react';
import { Mode } from '../types';

interface SidebarProps {
  activeMode: Mode;
  setActiveMode: (mode: Mode) => void;
}

const navItems = [
  { id: Mode.PROMO, label: 'Promos', Icon: VideoCamera },
  { id: Mode.STORY, label: 'Stories', Icon: BookOpen },
  { id: Mode.LAB, label: 'Smart Lab', Icon: Lightning },
  { id: Mode.ASSETS, label: 'Assets', Icon: Image },
  { id: Mode.ASSEMBLY, label: 'Assembly', Icon: FilmStrip },
];

const Sidebar: React.FC<SidebarProps> = ({ activeMode, setActiveMode }) => (
  <aside className="w-20 lg:w-64 bg-[#0A0A0B] border-r border-white/[0.08] flex flex-col" data-testid="sidebar">
    <div className="p-5 lg:p-6">
      <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center font-heading font-bold text-xl shadow-[0_0_20px_rgba(255,92,0,0.3)]">
        V
      </div>
    </div>

    <nav className="flex-1 px-3 space-y-1 py-4">
      {navItems.map(({ id, label, Icon }) => (
        <button
          key={id}
          data-testid={`nav-${id.toLowerCase()}`}
          onClick={() => setActiveMode(id)}
          className={`w-full flex items-center gap-4 p-3 rounded-lg transition-all duration-200 ${
            activeMode === id
              ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_8px_rgba(255,92,0,0.15)]'
              : 'text-white/50 hover:bg-surface-hover hover:text-white border border-transparent'
          }`}
        >
          <Icon size={22} weight={activeMode === id ? 'duotone' : 'regular'} />
          <span className="hidden lg:block font-medium text-sm">{label}</span>
        </button>
      ))}
    </nav>

    <div className="p-4 border-t border-white/[0.08]">
      <div className="hidden lg:block">
        <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Powered by</p>
        <p className="text-sm font-heading font-bold text-primary">Gemini & CometAPI</p>
      </div>
    </div>
  </aside>
);

export default Sidebar;
