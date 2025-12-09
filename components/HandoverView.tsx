
import React, { useState, useMemo } from 'react';
import { Asset } from '../types';
import { ArrowRightLeft, User, MapPin, CheckCircle, AlertCircle, Search, FileText } from 'lucide-react';

interface HandoverViewProps {
  assets: Asset[];
  staffList: string[];
  officeList: string[];
  onHandover: (assetIds: string[], updates: { assignedTo?: string; location?: string }, type: 'staff' | 'office', notes: string) => void;
}

const HandoverView: React.FC<HandoverViewProps> = ({ assets, staffList, officeList, onHandover }) => {
  const [mode, setMode] = useState<'staff' | 'office'>('staff');
  
  // Selection State
  const [sourceId, setSourceId] = useState(''); // Current Staff Name or Office Name
  const [targetId, setTargetId] = useState(''); // New Staff Name or Office Name
  const [targetLocation, setTargetLocation] = useState(''); // Optional location change for Staff Handover
  const [selectedAssetIds, setSelectedAssetIds] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Filter available assets based on mode and source
  const availableAssets = useMemo(() => {
    if (!sourceId) return [];
    return assets.filter(asset => {
      if (mode === 'staff') return asset.assignedTo === sourceId;
      if (mode === 'office') return asset.location === sourceId;
      return false;
    });
  }, [assets, mode, sourceId]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedAssetIds(new Set(availableAssets.map(a => a.id)));
    } else {
      setSelectedAssetIds(new Set());
    }
  };

  const handleSelectRow = (id: string) => {
    const newSet = new Set(selectedAssetIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedAssetIds(newSet);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAssetIds.size === 0 || !targetId) return;

    const updates: { assignedTo?: string; location?: string } = {};
    
    if (mode === 'staff') {
      updates.assignedTo = targetId;
      if (targetLocation) updates.location = targetLocation;
    } else {
      updates.location = targetId;
    }

    onHandover(Array.from(selectedAssetIds), updates, mode, notes);
    
    // Reset and show success
    setIsSuccess(true);
    setSelectedAssetIds(new Set());
    setNotes('');
    setTimeout(() => setIsSuccess(false), 3000);
  };

  const resetForm = () => {
    setSourceId('');
    setTargetId('');
    setTargetLocation('');
    setSelectedAssetIds(new Set());
    setNotes('');
    setIsSuccess(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Handover & Relocation</h2>
          <p className="text-slate-500 text-sm">Transfer asset responsibility or move items between locations.</p>
        </div>
      </div>

      {isSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-2">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium">Handover completed successfully! The asset records have been updated.</span>
        </div>
      )}

      {/* Mode Toggle */}
      <div className="flex gap-4 border-b border-slate-200 pb-1">
        <button
          onClick={() => { setMode('staff'); resetForm(); }}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-colors font-medium text-sm ${
            mode === 'staff' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <User className="w-4 h-4" />
          Staff Handover
        </button>
        <button
          onClick={() => { setMode('office'); resetForm(); }}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-colors font-medium text-sm ${
            mode === 'office' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <MapPin className="w-4 h-4" />
          Office Relocation
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Step 1: Configuration */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-xs">1</span>
              Transfer Details
            </h3>
            
            <form id="handover-form" onSubmit={handleSubmit} className="space-y-4">
              {/* Source Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  From (Source)
                </label>
                <div className="relative">
                   {mode === 'staff' ? <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" /> : <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />}
                   <select
                    value={sourceId}
                    onChange={(e) => { setSourceId(e.target.value); setSelectedAssetIds(new Set()); }}
                    className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50"
                   >
                     <option value="">Select {mode === 'staff' ? 'Staff Member' : 'Current Office'}</option>
                     {mode === 'staff' 
                        ? staffList.map(s => <option key={s} value={s}>{s}</option>)
                        : officeList.map(o => <option key={o} value={o}>{o}</option>)
                     }
                   </select>
                </div>
              </div>

              {/* Destination Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  To (Destination)
                </label>
                <div className="relative">
                   {mode === 'staff' ? <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" /> : <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />}
                   <select
                    required
                    value={targetId}
                    onChange={(e) => setTargetId(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                   >
                     <option value="">Select {mode === 'staff' ? 'New Staff Member' : 'New Office'}</option>
                     {mode === 'staff' 
                        ? staffList.filter(s => s !== sourceId).map(s => <option key={s} value={s}>{s}</option>)
                        : officeList.filter(o => o !== sourceId).map(o => <option key={o} value={o}>{o}</option>)
                     }
                   </select>
                </div>
              </div>

              {/* Optional Location Change for Staff Handover */}
              {mode === 'staff' && (
                <div>
                   <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    New Location (Optional)
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <select
                      value={targetLocation}
                      onChange={(e) => setTargetLocation(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    >
                      <option value="">Keep Current Location</option>
                      {officeList.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">Leave blank if assets stay in the same room.</p>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Remarks / Purpose
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <textarea
                    required
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Reason for handover..."
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={selectedAssetIds.size === 0 || !targetId || !notes}
                  className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-bold text-sm hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  Confirm Handover
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Step 2: Asset Selection */}
        <div className="lg:col-span-2">
           <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full min-h-[500px]">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                 <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-xs">2</span>
                    Select Assets
                 </h3>
                 <span className="text-xs font-medium text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">
                    {selectedAssetIds.size} selected
                 </span>
              </div>

              {!sourceId ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
                  <Search className="w-12 h-12 mb-2 opacity-50" />
                  <p className="text-sm">Please select a source {mode === 'staff' ? 'staff member' : 'office'} to view assets.</p>
                </div>
              ) : availableAssets.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
                  <AlertCircle className="w-12 h-12 mb-2 opacity-50" />
                  <p className="text-sm">No assets found for this {mode === 'staff' ? 'staff member' : 'office'}.</p>
                </div>
              ) : (
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 sticky top-0 z-10 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-3 border-b border-slate-200 w-10">
                          <input
                            type="checkbox"
                            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            checked={selectedAssetIds.size === availableAssets.length && availableAssets.length > 0}
                            onChange={handleSelectAll}
                          />
                        </th>
                        <th className="px-6 py-3 border-b border-slate-200">Asset</th>
                        <th className="px-6 py-3 border-b border-slate-200">ID</th>
                        <th className="px-6 py-3 border-b border-slate-200">Current Location</th>
                        <th className="px-6 py-3 border-b border-slate-200">Condition</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {availableAssets.map((asset) => (
                        <tr 
                          key={asset.id} 
                          className={`hover:bg-slate-50 transition-colors cursor-pointer ${selectedAssetIds.has(asset.id) ? 'bg-blue-50/50' : ''}`}
                          onClick={() => handleSelectRow(asset.id)}
                        >
                          <td className="px-6 py-3">
                             <input
                                type="checkbox"
                                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 pointer-events-none"
                                checked={selectedAssetIds.has(asset.id)}
                                readOnly
                              />
                          </td>
                          <td className="px-6 py-3 font-medium text-slate-900">{asset.name}</td>
                          <td className="px-6 py-3 text-slate-500 font-mono text-xs">{asset.id}</td>
                          <td className="px-6 py-3 text-slate-600">{asset.location}</td>
                          <td className="px-6 py-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${
                              asset.condition === 'Good' || asset.condition === 'New' ? 'bg-green-50 text-green-700 border-green-200' :
                              asset.condition === 'Fair' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                              'bg-red-50 text-red-700 border-red-200'
                            }`}>
                              {asset.condition}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default HandoverView;
