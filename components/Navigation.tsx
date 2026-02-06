import React from 'react';
import { AppView } from '../types';
import { Clapperboard, Film, Image as ImageIcon, LayoutGrid } from 'lucide-react';

interface NavigationProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  apiKeySet: boolean;
  onSetKey: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate, apiKeySet, onSetKey }) => {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-[#141414]/90 backdrop-blur-md border-b border-[#333]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate(AppView.DASHBOARD)}>
            <div className="text-[#E50914] font-bold text-2xl tracking-tighter">KINETO</div>
            <div className="text-xs font-semibold bg-[#E50914] text-white px-1.5 py-0.5 rounded-sm">AI STUDIO</div>
          </div>
          
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <NavButton 
                active={currentView === AppView.DASHBOARD} 
                onClick={() => onNavigate(AppView.DASHBOARD)}
                icon={<LayoutGrid size={18} />}
                label="Dashboard" 
              />
              <NavButton 
                active={currentView === AppView.SCRIPT} 
                onClick={() => onNavigate(AppView.SCRIPT)}
                icon={<FileTextIcon />}
                label="Scriptwriter" 
              />
              <NavButton 
                active={currentView === AppView.VISUALS} 
                onClick={() => onNavigate(AppView.VISUALS)}
                icon={<ImageIcon size={18} />}
                label="Storyboards" 
              />
              <NavButton 
                active={currentView === AppView.STUDIO} 
                onClick={() => onNavigate(AppView.STUDIO)}
                icon={<Film size={18} />}
                label="Veo Studio" 
              />
            </div>
          </div>

          <div className="flex items-center">
             {!apiKeySet && (
                 <button 
                 onClick={onSetKey}
                 className="bg-[#E50914] hover:bg-[#f6121d] text-white px-4 py-1.5 rounded text-sm font-medium transition-colors"
               >
                 Connect Account
               </button>
             )}
             {apiKeySet && (
                 <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-green-500"></div>
                     <span className="text-xs text-gray-400">Connected</span>
                 </div>
             )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const NavButton = ({ active, onClick, label, icon }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      active ? 'text-white bg-[#333]' : 'text-gray-300 hover:text-white hover:bg-[#222]'
    }`}
  >
    {icon}
    {label}
  </button>
);

const FileTextIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
);