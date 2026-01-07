
import React from 'react';
import { Mode } from '../types';

interface SidebarProps {
  activeMode: Mode;
  setActiveMode: (mode: Mode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeMode, setActiveMode }) => {
  const navItems = [
    { id: Mode.PROMO, label: 'Promos', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' },
    { id: Mode.STORY, label: 'Stories', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.168.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5S19.832 5.477 21 6.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    { id: Mode.LAB, label: 'Smart Lab', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { id: Mode.ASSETS, label: 'Assets', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: Mode.ASSEMBLY, label: 'Assembly', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
  ];

  return (
    <aside className="w-20 lg:w-64 bg-neutral-900/50 border-r border-neutral-800 flex flex-col">
      <div className="p-6">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/20">
          V
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 py-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveMode(item.id)}
            className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${
              activeMode === item.id 
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20 shadow-sm' 
                : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <svg className="w-6 h-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
            </svg>
            <span className="hidden lg:block font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-neutral-800">
        <div className="hidden lg:block">
          <p className="text-xs text-neutral-500 mb-2">Powered by</p>
          <p className="text-sm font-semibold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Gemini & Veo 3.1</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
