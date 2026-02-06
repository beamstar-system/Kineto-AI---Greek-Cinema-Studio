import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { ScriptWriter } from './components/ScriptWriter';
import { VeoStudio } from './components/VeoStudio';
import { AssetCard } from './components/AssetCard';
import { GeneratedAsset, AppView } from './types';
import { checkApiKey, requestApiKey, generateStoryboardImage } from './services/geminiService';
import { Wand2, Loader2, Plus } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [assets, setAssets] = useState<GeneratedAsset[]>([]);
  const [apiKeySet, setApiKeySet] = useState(false);
  
  // Dashboard specific state for quick image generation
  const [quickPrompt, setQuickPrompt] = useState('');
  const [quickLoading, setQuickLoading] = useState(false);

  useEffect(() => {
    checkApiKey().then(setApiKeySet);
  }, []);

  const handleSetKey = async () => {
    try {
      await requestApiKey();
      // Small delay to allow state propagation in the window object (rare race condition mitigation)
      setTimeout(async () => {
         const hasKey = await checkApiKey();
         setApiKeySet(hasKey);
      }, 1000);
    } catch (e) {
      console.error(e);
      alert('Could not open key selector.');
    }
  };

  const handleAssetGenerated = (asset: GeneratedAsset) => {
    setAssets(prev => [asset, ...prev]);
  };

  const handleQuickImage = async () => {
      if(!quickPrompt) return;
      setQuickLoading(true);
      try {
          const asset = await generateStoryboardImage(quickPrompt);
          handleAssetGenerated(asset);
          setQuickPrompt('');
      } catch(e) {
          alert("Failed to generate image.");
      } finally {
          setQuickLoading(false);
      }
  };

  const filteredAssets = currentView === AppView.DASHBOARD 
    ? assets 
    : assets.filter(a => {
        if (currentView === AppView.SCRIPT) return a.type === 'script';
        if (currentView === AppView.VISUALS) return a.type === 'image';
        if (currentView === AppView.STUDIO) return a.type === 'video';
        return true;
    });

  return (
    <div className="min-h-screen pb-20">
      <Navigation 
        currentView={currentView} 
        onNavigate={setCurrentView} 
        apiKeySet={apiKeySet}
        onSetKey={handleSetKey}
      />

      <main className="pt-20">
        {currentView === AppView.SCRIPT && <ScriptWriter onAssetGenerated={handleAssetGenerated} />}
        {currentView === AppView.STUDIO && <VeoStudio onAssetGenerated={handleAssetGenerated} apiKeySet={apiKeySet} onSetKey={handleSetKey} />}
        
        {(currentView === AppView.DASHBOARD || currentView === AppView.VISUALS) && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Hero / Quick Generate Section for Dashboard */}
                {currentView === AppView.DASHBOARD && (
                    <div className="relative rounded-xl overflow-hidden mb-12 bg-gradient-to-r from-[#000] to-[#1a1a1a] border border-[#333] p-8 sm:p-12">
                         <div className="relative z-10 max-w-2xl">
                             <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 tracking-tight">
                                 Greek Cinema <span className="text-[#E50914]">Reimagined</span>
                             </h1>
                             <p className="text-gray-400 text-lg mb-8">
                                 Generate scripts, visualize storyboards, and render video clips using state-of-the-art AI. Fully consented and legal pipeline.
                             </p>
                             
                             <div className="flex gap-4 items-center bg-[#222] p-2 rounded-lg border border-[#333]">
                                 <input 
                                     type="text" 
                                     value={quickPrompt}
                                     onChange={(e) => setQuickPrompt(e.target.value)}
                                     placeholder="Describe a scene to visualize immediately..."
                                     className="flex-1 bg-transparent border-none focus:outline-none px-2 text-white placeholder-gray-500"
                                     onKeyDown={(e) => e.key === 'Enter' && handleQuickImage()}
                                 />
                                 <button 
                                    onClick={handleQuickImage}
                                    disabled={quickLoading || !quickPrompt}
                                    className="bg-[#E50914] hover:bg-[#f6121d] text-white px-6 py-2 rounded-md font-bold transition-colors flex items-center gap-2"
                                 >
                                    {quickLoading ? <Loader2 className="animate-spin" size={20}/> : <Wand2 size={20} />}
                                    Visualize
                                 </button>
                             </div>
                         </div>
                         {/* Decorative Background Element */}
                         <div className="absolute top-0 right-0 w-1/2 h-full bg-[url('https://picsum.photos/seed/greek/800/600')] bg-cover opacity-20 mask-image-gradient"></div>
                    </div>
                )}

                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold">
                        {currentView === AppView.DASHBOARD ? 'Recent Creations' : 'Gallery'}
                    </h2>
                    {assets.length === 0 && (
                        <span className="text-gray-500 text-sm">No assets generated yet. Start creating!</span>
                    )}
                </div>

                {assets.length === 0 && currentView === AppView.VISUALS && (
                     <div className="text-center py-20 bg-[#181818] rounded-xl border border-[#333] border-dashed">
                        <Wand2 className="mx-auto text-gray-600 mb-4" size={48} />
                        <h3 className="text-xl font-bold text-gray-400">Your Gallery is Empty</h3>
                        <p className="text-gray-500 mt-2">Use the Dashboard or Veo Studio to generate content.</p>
                     </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredAssets.map(asset => (
                        <AssetCard key={asset.id} asset={asset} />
                    ))}
                </div>
            </div>
        )}
      </main>
    </div>
  );
}