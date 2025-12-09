
import React, { useState } from 'react';
import { Plus, Trash2, Building, ShieldCheck, Download, Monitor, Wifi } from 'lucide-react';

interface SettingsProps {
  blocks: string[];
  onAddBlock: (name: string) => void;
  onRemoveBlock: (name: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ 
  blocks, onAddBlock, onRemoveBlock 
}) => {
  const [newBlock, setNewBlock] = useState('');

  const submitBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBlock.trim()) {
      onAddBlock(newBlock.trim());
      setNewBlock('');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white shadow-lg">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-white/10 rounded-xl">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">System Configuration</h2>
            <p className="text-slate-400">Manage master data lists and application settings.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Blocks Management */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
          <div className="p-6 border-b border-slate-100 bg-slate-50">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Building className="w-5 h-5 text-indigo-500" />
              Campus Blocks
            </h3>
            <p className="text-xs text-slate-500 mt-1">Define buildings and zones for asset allocation.</p>
          </div>
          
          <div className="p-6 flex-1 bg-white">
            <form onSubmit={submitBlock} className="flex gap-2 mb-6">
              <input
                type="text"
                value={newBlock}
                onChange={(e) => setNewBlock(e.target.value)}
                placeholder="Enter block name (e.g. Science Complex)"
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
              <button 
                type="submit"
                disabled={!newBlock.trim()}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </form>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {blocks.length > 0 ? (
                blocks.map((block) => (
                  <div key={block} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg group hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200">
                    <span className="text-slate-700 text-sm font-medium">{block}</span>
                    <button 
                      onClick={() => onRemoveBlock(block)}
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all opacity-0 group-hover:opacity-100"
                      title="Remove Block"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400 text-sm italic">
                  No blocks defined yet.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Installation Guide */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
          <div className="p-6 border-b border-slate-100 bg-slate-50">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Monitor className="w-5 h-5 text-blue-500" />
              System Installation
            </h3>
            <p className="text-xs text-slate-500 mt-1">Deploy this system to your PC for offline use.</p>
          </div>
          
          <div className="p-6 bg-white flex-1 space-y-6">
             <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 text-blue-600 font-bold">1</div>
                <div>
                   <h4 className="font-semibold text-slate-900 text-sm">Install via Browser</h4>
                   <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                     Click the <Download className="w-3 h-3 inline" /> <strong>Install</strong> icon in your browser's address bar (Chrome/Edge). 
                     Or use the "Install App" button in the sidebar if available.
                   </p>
                </div>
             </div>

             <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center flex-shrink-0 text-purple-600 font-bold">2</div>
                <div>
                   <h4 className="font-semibold text-slate-900 text-sm">Launch from Desktop</h4>
                   <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                     Once installed, the <strong>VVU Asset Register</strong> will appear in your Start Menu and Desktop. It opens in its own window like a native app.
                   </p>
                </div>
             </div>

             <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 text-emerald-600 font-bold">3</div>
                <div>
                   <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                      Offline Capability
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-bold">ACTIVE</span>
                   </h4>
                   <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                     This app saves data to your local hard drive automatically. You can view, add, and edit assets even without internet.
                   </p>
                   <div className="mt-2 text-xs flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded border border-amber-100">
                     <Wifi className="w-3 h-3" />
                     <span>Note: AI Reports require internet connection.</span>
                   </div>
                </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
