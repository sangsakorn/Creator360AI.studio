
import React from 'react';
import { Scene } from '../types';

interface Props {
  scene: Scene;
  index: number;
  onGenerateAsset: () => void;
  onGenerateVideo: () => void;
}

const SceneCard: React.FC<Props> = ({ scene, index, onGenerateAsset, onGenerateVideo }) => {
  const handleDownload = async (url: string, filename: string) => {
    try {
      // สำหรับ Blob URL หรือ Data URL
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Save failed", err);
      alert("ไม่สามารถบันทึกไฟล์ได้ในขณะนี้");
    }
  };

  return (
    <div className="glass rounded-2xl overflow-hidden flex flex-col group border border-neutral-800/50 hover:border-indigo-500/40 transition-all shadow-xl">
      <div className="aspect-[9/16] bg-neutral-900 relative overflow-hidden">
        {scene.videoUrl ? (
          <video src={scene.videoUrl} controls className="w-full h-full object-cover" />
        ) : scene.assetUrl ? (
          <img src={scene.assetUrl} className="w-full h-full object-cover" alt="Production Frame" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
            {scene.status === 'generating' ? (
              <div className="space-y-4">
                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"/>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 animate-pulse">Processing Frame...</p>
              </div>
            ) : (
              <svg className="w-12 h-12 text-neutral-800 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            )}
          </div>
        )}

        <div className="absolute top-4 left-4 flex gap-2">
           <div className="px-2 py-1 bg-black/60 backdrop-blur rounded text-[9px] font-black text-white uppercase tracking-widest italic">Scene {index + 1}</div>
           <div className="px-2 py-1 bg-indigo-600 rounded text-[9px] font-black text-white uppercase tracking-widest italic shadow-lg">{scene.type}</div>
        </div>

        {/* Download Overlay */}
        {(scene.assetUrl || scene.videoUrl) && (
          <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
            {scene.videoUrl && (
              <button onClick={() => handleDownload(scene.videoUrl!, `scene-${index+1}-video.mp4`)} className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-2xl hover:bg-emerald-500 transition-colors">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              </button>
            )}
            {scene.assetUrl && (
              <button onClick={() => handleDownload(scene.assetUrl!, `scene-${index+1}-frame.png`)} className="w-10 h-10 bg-neutral-800 border border-neutral-700 rounded-xl flex items-center justify-center shadow-2xl hover:bg-neutral-700 transition-colors">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="p-4 space-y-3 bg-gradient-to-b from-neutral-900 to-black flex-1">
         <div className="flex justify-between items-center">
            <h4 className="text-[9px] font-black text-neutral-500 uppercase tracking-widest italic">AI Analysis</h4>
            {scene.status === 'completed' && <span className="w-2 h-2 bg-emerald-500 rounded-full" />}
         </div>
         <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed italic">"{scene.description}"</p>
      </div>
    </div>
  );
};

export default SceneCard;
