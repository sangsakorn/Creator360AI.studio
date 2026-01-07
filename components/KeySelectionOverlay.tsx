
import React from 'react';

interface Props {
  onSelected: () => void;
}

const KeySelectionOverlay: React.FC<Props> = ({ onSelected }) => {
  const handleOpenKeySelection = async () => {
    if (typeof window.aistudio?.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      onSelected();
    } else {
      console.warn("API key selection utility not found in this environment.");
      onSelected(); // Fallback
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
      <div className="max-w-md w-full glass p-8 rounded-3xl text-center space-y-6">
        <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Unlock Video Engine</h2>
          <p className="text-neutral-400 text-sm">
            To use Veo 3.1 high-quality video generation, you must select a paid Google Cloud Project API key.
          </p>
        </div>
        <button
          onClick={handleOpenKeySelection}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-bold transition-colors shadow-lg shadow-indigo-600/30"
        >
          Select API Key
        </button>
        <p className="text-xs text-neutral-500">
          For more information, visit the{' '}
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">
            billing documentation
          </a>.
        </p>
      </div>
    </div>
  );
};

export default KeySelectionOverlay;
