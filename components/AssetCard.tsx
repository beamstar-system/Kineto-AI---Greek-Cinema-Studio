import React from 'react';
import { GeneratedAsset } from '../types';
import { Play, FileText, Image as ImageIcon, Download } from 'lucide-react';

interface AssetCardProps {
  asset: GeneratedAsset;
}

export const AssetCard: React.FC<AssetCardProps> = ({ asset }) => {
  return (
    <div className="bg-[#181818] rounded-md overflow-hidden hover:scale-105 transition-transform duration-300 group relative border border-[#333] hover:border-[#fff]">
      <div className="aspect-video w-full bg-[#000] relative flex items-center justify-center">
        {asset.type === 'image' && (
          <img src={asset.content} alt={asset.title} className="w-full h-full object-cover" />
        )}
        {asset.type === 'video' && (
          <video src={asset.content} controls className="w-full h-full object-cover" />
        )}
        {asset.type === 'script' && (
          <div className="p-4 w-full h-full overflow-hidden text-xs text-gray-400 font-mono bg-[#111]">
            <div className="opacity-50 pointer-events-none">
              {asset.content.slice(0, 300)}...
            </div>
          </div>
        )}

        {/* Overlay Icon */}
        <div className="absolute top-2 right-2 p-1 bg-black/50 rounded-full backdrop-blur-sm">
            {asset.type === 'video' && <Play size={14} className="text-white" />}
            {asset.type === 'image' && <ImageIcon size={14} className="text-white" />}
            {asset.type === 'script' && <FileText size={14} className="text-white" />}
        </div>
      </div>

      <div className="p-3">
        <h3 className="text-sm font-semibold text-white truncate">{asset.title}</h3>
        <p className="text-xs text-gray-400 mt-1 truncate">{new Date(asset.timestamp).toLocaleTimeString()}</p>
        
        {asset.type === 'script' && (
             <button 
             onClick={() => {
                const blob = new Blob([asset.content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${asset.title}.txt`;
                a.click();
             }}
             className="mt-3 w-full flex items-center justify-center gap-2 bg-[#333] hover:bg-[#444] text-white py-1.5 px-3 rounded text-xs font-medium transition-colors"
           >
             <Download size={12} /> Download Script
           </button>
        )}
      </div>
    </div>
  );
};