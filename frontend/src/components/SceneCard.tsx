import React from 'react';
import { Scene } from '../types';
import { DownloadSimple, ImageSquare, Play } from '@phosphor-icons/react';

interface Props {
  scene: Scene;
  index: number;
  onGenerateAsset: () => void;
  onGenerateVideo: () => void;
}

const SceneCard: React.FC<Props> = ({ scene, index, onGenerateAsset, onGenerateVideo }) => {
  const handleDownload = async (url: string, filename: string) => {
    try {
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
    } catch {
      alert("Cannot download file");
    }
  };

  return (
    <div
      className="bg-surface rounded-lg overflow-hidden flex flex-col group border border-white/[0.08] hover:border-primary/30 transition-all duration-200"
      data-testid={`scene-card-${index}`}
    >
      <div className="aspect-[9/16] bg-black relative overflow-hidden">
        {scene.videoUrl ? (
          <video src={scene.videoUrl} controls className="w-full h-full object-cover" data-testid={`scene-video-${index}`} />
        ) : scene.assetUrl ? (
          <img src={scene.assetUrl} className="w-full h-full object-cover" alt="Frame" data-testid={`scene-image-${index}`} />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            {scene.status === 'generating' ? (
              <div className="space-y-3 text-center">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-[9px] font-bold uppercase tracking-widest text-primary animate-pulse">Processing...</p>
              </div>
            ) : (
              <div className="space-y-3 text-center">
                <button
                  onClick={onGenerateAsset}
                  className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-lg text-primary text-xs font-bold hover:bg-primary/20 transition-all"
                  data-testid={`gen-image-btn-${index}`}
                >
                  <ImageSquare size={16} className="inline mr-1" /> Generate Image
                </button>
              </div>
            )}
          </div>
        )}

        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className="px-2 py-0.5 bg-black/70 backdrop-blur rounded text-[8px] font-bold text-white uppercase tracking-wider">
            Scene {index + 1}
          </span>
          <span className="px-2 py-0.5 bg-primary rounded text-[8px] font-bold text-white uppercase tracking-wider">
            {scene.type}
          </span>
        </div>

        {scene.assetUrl && !scene.videoUrl && (
          <div className="absolute bottom-3 inset-x-3">
            <button
              onClick={onGenerateVideo}
              disabled={scene.status === 'generating'}
              className="w-full py-2 bg-primary hover:bg-primary-hover disabled:opacity-50 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              data-testid={`gen-video-btn-${index}`}
            >
              <Play size={14} weight="fill" /> Generate Video
            </button>
          </div>
        )}

        {(scene.assetUrl || scene.videoUrl) && (
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
            {scene.videoUrl && (
              <button
                onClick={() => handleDownload(scene.videoUrl!, `scene-${index + 1}-video.mp4`)}
                className="w-8 h-8 bg-accent/90 rounded-lg flex items-center justify-center hover:bg-accent transition-colors"
                data-testid={`download-video-${index}`}
              >
                <DownloadSimple size={14} weight="bold" className="text-black" />
              </button>
            )}
            {scene.assetUrl && (
              <button
                onClick={() => handleDownload(scene.assetUrl!, `scene-${index + 1}-frame.png`)}
                className="w-8 h-8 bg-white/10 backdrop-blur rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid={`download-image-${index}`}
              >
                <DownloadSimple size={14} weight="bold" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="p-3 space-y-2 flex-1">
        <div className="flex justify-between items-center">
          <h4 className="text-[8px] font-bold text-white/30 uppercase tracking-widest">AI Analysis</h4>
          {scene.status === 'completed' && <span className="w-2 h-2 bg-accent rounded-full shadow-[0_0_6px_rgba(204,255,0,0.4)]" />}
        </div>
        <p className="text-[11px] text-white/50 line-clamp-3 leading-relaxed">"{scene.description}"</p>
      </div>
    </div>
  );
};

export default SceneCard;
