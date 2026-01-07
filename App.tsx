
import React, { useState, useEffect } from 'react';
import { Mode, Project } from './types';
import Sidebar from './components/Sidebar';
import StudioHeader from './components/StudioHeader';
import PromoStudio from './components/PromoStudio';
import StoryStudio from './components/StoryStudio';
import AssetStudio from './components/AssetStudio';
import AssemblyStudio from './components/AssemblyStudio';
import SmartLab from './components/SmartLab';
import KeySelectionOverlay from './components/KeySelectionOverlay';

const STORAGE_KEY = 'ai_video_studio_projects';

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<Mode>(Mode.PROMO);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);

  const currentProject = projects.find(p => p.id === currentProjectId) || null;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    const checkKey = async () => {
      if (typeof window.aistudio?.hasSelectedApiKey === 'function') {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
      } else {
        setHasApiKey(!!process.env.API_KEY);
      }
    };
    checkKey();
  }, []);

  const handleKeySelected = () => {
    setHasApiKey(true);
  };

  const handleProjectUpdate = (updatedProject: Project | null) => {
    if (!updatedProject) {
      setCurrentProjectId(null);
      return;
    }

    setProjects(prev => {
      const exists = prev.find(p => p.id === updatedProject.id);
      if (exists) {
        return prev.map(p => p.id === updatedProject.id ? updatedProject : p);
      }
      return [updatedProject, ...prev];
    });
    setCurrentProjectId(updatedProject.id);
  };

  const renderStudio = () => {
    switch (activeMode) {
      case Mode.PROMO:
        return <PromoStudio onProjectUpdate={handleProjectUpdate} currentProject={currentProject} />;
      case Mode.STORY:
        return <StoryStudio onProjectUpdate={handleProjectUpdate} currentProject={currentProject} />;
      case Mode.ASSETS:
        return <AssetStudio onProjectUpdate={handleProjectUpdate} currentProject={currentProject} />;
      case Mode.ASSEMBLY:
        return <AssemblyStudio projects={projects} onProjectSelect={handleProjectUpdate} currentProject={currentProject} />;
      case Mode.LAB:
        return <SmartLab />;
      default:
        return <PromoStudio onProjectUpdate={handleProjectUpdate} currentProject={currentProject} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-neutral-950 text-white">
      {!hasApiKey && <KeySelectionOverlay onSelected={handleKeySelected} />}
      
      <Sidebar activeMode={activeMode} setActiveMode={setActiveMode} />
      
      <main className="flex-1 flex flex-col min-w-0">
        <StudioHeader activeMode={activeMode} project={currentProject} />
        <div className="flex-1 overflow-y-auto p-6 lg:p-10">
          <div className="max-w-7xl mx-auto h-full">
            {renderStudio()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
