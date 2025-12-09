
import React, { useState, useMemo } from 'react';
import { Asset, AssetStatus, Condition } from '../types';
import { Search, AlertTriangle, CheckCircle, Clock, XCircle, X, Save, MapPin, Activity, Eye, Calendar, DollarSign, FileText, Tag, Hash, Building, User, ChevronDown, Check, History, Pencil, Trash2 } from 'lucide-react';

// --- Helper Functions (Shared) ---

const getStatusIcon = (status: AssetStatus) => {
  switch (status) {
    case AssetStatus.ACTIVE: return <CheckCircle className="w-4 h-4 text-green-500" />;
    case AssetStatus.MAINTENANCE: return <Clock className="w-4 h-4 text-amber-500" />;
    case AssetStatus.MISSING: return <AlertTriangle className="w-4 h-4 text-red-500" />;
    case AssetStatus.RETIRED: return <XCircle className="w-4 h-4 text-slate-400" />;
  }
};

const getStatusBadgeClass = (status: AssetStatus) => {
  switch (status) {
    case AssetStatus.ACTIVE: return 'bg-green-100 text-green-800 border-green-200';
    case AssetStatus.MAINTENANCE: return 'bg-amber-100 text-amber-800 border-amber-200';
    case AssetStatus.MISSING: return 'bg-red-100 text-red-800 border-red-200';
    case AssetStatus.RETIRED: return 'bg-slate-100 text-slate-600 border-slate-200';
  }
};

const getConditionColor = (condition: Condition) => {
    switch (condition) {
        case Condition.NEW: return 'text-green-600';
        case Condition.GOOD: return 'text-blue-600';
        case Condition.FAIR: return 'text-amber-600';
        case Condition.POOR: return 'text-orange-600';
        case Condition.CRITICAL: return 'text-red-600';
        default: return 'text-slate-600';
    }
}

// --- Detail Modal Component ---

interface AssetDetailModalProps {
  asset: Asset;
  onClose: () => void;
}

const AssetDetailModal: React.FC<AssetDetailModalProps> = ({ asset, onClose }) => {
  if (!asset) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              {asset.name}
            </h3>
            <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
              <Hash className="w-3 h-3" />
              <span>{asset.id}</span>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500 hover:text-slate-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto">
          {/* Status Bar */}
          <div className="flex flex-wrap gap-4 mb-8">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium ${getStatusBadgeClass(asset.status)}`}>
               {getStatusIcon(asset.status)}
               {asset.status}
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-slate-700 text-sm font-medium">
               <Activity className={`w-4 h-4 ${getConditionColor(asset.condition)}`} />
               Condition: <span className={getConditionColor(asset.condition)}>{asset.condition}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Primary Details */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3 border-b border-slate-100 pb-2">
                Asset Information
              </h4>
              
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Tag className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Category</p>
                  <p className="text-sm font-medium text-slate-900">{asset.category}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Department</p>
                  <p className="text-sm font-medium text-slate-900">{asset.department}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Building className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Block</p>
                  <p className="text-sm font-medium text-slate-900">{asset.block || 'Unassigned'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="text-sm font-medium text-slate-900">{asset.location}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="p-2 bg-pink-50 text-pink-600 rounded-lg">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Assigned Staff</p>
                  <p className="text-sm font-medium text-slate-900">{asset.assignedTo || 'Unassigned'}</p>
                </div>
              </div>
            </div>

            {/* Financial & Dates */}
            <div className="space-y-4">
               <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3 border-b border-slate-100 pb-2">
                Financials & Dates
              </h4>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Acquisition Cost</p>
                  <p className="text-sm font-bold text-slate-900">${asset.cost.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Purchase Date</p>
                  <p className="text-sm font-medium text-slate-900">{new Date(asset.purchaseDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Last Service</p>
                  <p className="text-sm font-medium text-slate-900">
                    {asset.lastServiceDate ? new Date(asset.lastServiceDate).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Notes Section */}
          {asset.notes && (
            <div className="mt-8">
              <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3 border-b border-slate-100 pb-2">
                Notes
              </h4>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm text-slate-700 leading-relaxed">
                {asset.notes}
              </div>
            </div>
          )}

          {/* History Section */}
          <div className="mt-8">
             <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2 flex items-center gap-2">
               <History className="w-4 h-4 text-slate-500" />
               History Log
             </h4>
             <div className="space-y-0 pl-2">
               {asset.history && asset.history.length > 0 ? (
                 asset.history.map((item, index) => (
                   <div key={index} className="flex gap-4 relative pb-6 last:pb-0">
                      {/* Vertical connector */}
                      {index !== asset.history!.length - 1 && (
                        <div className="absolute left-2.5 top-3 bottom-0 w-px bg-slate-200"></div>
                      )}
                      
                      {/* Dot */}
                      <div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0 z-10 mt-0.5">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      </div>

                      {/* Content */}
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-semibold text-slate-800">{item.action}</span>
                          <span className="text-xs text-slate-400">
                            {new Date(item.date).toLocaleDateString()} {new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">{item.details}</p>
                      </div>
                   </div>
                 ))
               ) : (
                 <p className="text-sm text-slate-400 italic py-2">No history recorded for this asset.</p>
               )}
             </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium rounded-lg transition-colors shadow-sm"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};


// --- Filter MultiSelect Component ---
interface FilterMultiSelectProps {
  label: string;
  icon: React.ElementType;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  colorClass?: string;
}

const FilterMultiSelect: React.FC<FilterMultiSelectProps> = ({ 
  label, 
  icon: Icon, 
  options, 
  selected, 
  onChange,
  colorClass = "text-slate-500"
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter(s => s !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  return (
    <div className="relative">
      {/* Backdrop for closing */}
      {isOpen && <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />}
      
      {/* Trigger Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-sm bg-white hover:bg-slate-50 transition-colors ${
          selected.length > 0 ? 'border-blue-500 ring-1 ring-blue-500/10' : 'border-slate-200'
        }`}
      >
        <Icon className={`w-4 h-4 ${selected.length > 0 ? 'text-blue-500' : colorClass}`} />
        <span className={`${selected.length > 0 ? 'text-blue-700 font-medium' : 'text-slate-700'}`}>
          {label}
        </span>
        {selected.length > 0 && (
          <span className="bg-blue-100 text-blue-700 text-xs px-1.5 py-0.5 rounded-full font-bold ml-1">
            {selected.length}
          </span>
        )}
        <ChevronDown className={`w-3 h-3 ml-1 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full mt-2 left-0 w-60 bg-white rounded-xl shadow-xl border border-slate-100 z-20 max-h-72 overflow-y-auto py-1 animate-in fade-in slide-in-from-top-2">
           <div className="px-3 py-2 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
             <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Select {label}</span>
             {selected.length > 0 && (
               <button 
                onClick={() => onChange([])}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
               >
                 Clear
               </button>
             )}
           </div>
           <div className="p-1">
            {options.map((option) => {
              const isSelected = selected.includes(option);
              return (
                <div 
                  key={option} 
                  onClick={() => toggleOption(option)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${
                    isSelected ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                    isSelected ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'
                  }`}>
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span className="truncate">{option}</span>
                </div>
              );
            })}
            {options.length === 0 && (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                No options available
              </div>
            )}
           </div>
        </div>
      )}
    </div>
  );
};


// --- Main AssetTable Component ---

interface AssetTableProps {
  assets: Asset[];
  onBulkUpdate?: (ids: string[], updates: Partial<Asset>) => void;
  onEdit?: (asset: Asset) => void;
  onDelete?: (id: string) => void;
  definedBlocks?: string[];
  definedStaff?: string[];
  departments: string[];
  offices: string[];
}

const AssetTable: React.FC<AssetTableProps> = ({ assets, onBulkUpdate, onEdit, onDelete, definedBlocks = [], definedStaff = [], departments, offices }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingAsset, setViewingAsset] = useState<Asset | null>(null);

  // Multi-Select Filter States
  const [selectedDepts, setSelectedDepts] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedBlocks, setSelectedBlocks] = useState<string[]>([]);
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<string[]>([]);
  const [selectedOffices, setSelectedOffices] = useState<string[]>([]);

  // Selection & Bulk Edit State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<string>('');
  const [bulkCondition, setBulkCondition] = useState<string>('');
  const [bulkLocation, setBulkLocation] = useState<string>('');
  const [bulkBlock, setBulkBlock] = useState<string>('');
  const [bulkAssignedTo, setBulkAssignedTo] = useState<string>('');

  // Combined Lists for Filter Options
  const allBlocks = useMemo(() => {
    const existing = new Set(assets.map(a => a.block).filter(Boolean) as string[]);
    const defined = new Set(definedBlocks);
    return Array.from(new Set([...existing, ...defined])).sort();
  }, [assets, definedBlocks]);

  const allStaff = useMemo(() => {
    const existing = new Set(assets.map(a => a.assignedTo).filter(Boolean) as string[]);
    const defined = new Set(definedStaff);
    return Array.from(new Set([...existing, ...defined])).sort();
  }, [assets, definedStaff]);

  // Filtering Logic
  const filteredAssets = useMemo(() => {
    return assets.filter(asset => {
      // Search Term
      const matchesSearch = 
        asset.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        asset.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (asset.assignedTo && asset.assignedTo.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // Multi-Select Filters (Empty array means "All")
      const matchesDept = selectedDepts.length === 0 || selectedDepts.includes(asset.department);
      const matchesStatus = selectedStatuses.length === 0 || selectedStatuses.includes(asset.status);
      const matchesBlock = selectedBlocks.length === 0 || (asset.block && selectedBlocks.includes(asset.block));
      const matchesCondition = selectedConditions.length === 0 || selectedConditions.includes(asset.condition);
      const matchesStaff = selectedStaff.length === 0 || (asset.assignedTo && selectedStaff.includes(asset.assignedTo));
      const matchesOffice = selectedOffices.length === 0 || (asset.location && selectedOffices.includes(asset.location));

      return matchesSearch && matchesDept && matchesStatus && matchesBlock && matchesCondition && matchesStaff && matchesOffice;
    });
  }, [assets, searchTerm, selectedDepts, selectedStatuses, selectedBlocks, selectedConditions, selectedStaff, selectedOffices]);

  // Selection Handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allIds = new Set(filteredAssets.map(a => a.id));
      setSelectedIds(allIds);
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBulkSubmit = () => {
    if (!onBulkUpdate || selectedIds.size === 0) return;

    const updates: Partial<Asset> = {};
    if (bulkStatus) updates.status = bulkStatus as AssetStatus;
    if (bulkCondition) updates.condition = bulkCondition as Condition;
    if (bulkLocation) updates.location = bulkLocation;
    if (bulkBlock) updates.block = bulkBlock;
    if (bulkAssignedTo) updates.assignedTo = bulkAssignedTo;

    if (Object.keys(updates).length > 0) {
      onBulkUpdate(Array.from(selectedIds), updates);
      // Reset after update
      setSelectedIds(new Set());
      setBulkStatus('');
      setBulkCondition('');
      setBulkLocation('');
      setBulkBlock('');
      setBulkAssignedTo('');
    }
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
    setBulkStatus('');
    setBulkCondition('');
    setBulkLocation('');
    setBulkBlock('');
    setBulkAssignedTo('');
  };

  const isAllSelected = filteredAssets.length > 0 && filteredAssets.every(a => selectedIds.has(a.id));

  return (
    <div className="space-y-4">
      {/* Detail Modal */}
      {viewingAsset && (
        <AssetDetailModal asset={viewingAsset} onClose={() => setViewingAsset(null)} />
      )}

      {/* Filter Bar */}
      <div className="flex flex-col xl:flex-row gap-4 justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative flex-1 min-w-[280px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name, ID, or staff..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap gap-2 items-center">
           <FilterMultiSelect 
             label="Block"
             icon={Building}
             options={allBlocks}
             selected={selectedBlocks}
             onChange={setSelectedBlocks}
           />
           
           <FilterMultiSelect 
             label="Department"
             icon={FileText}
             options={departments}
             selected={selectedDepts}
             onChange={setSelectedDepts}
           />

           <FilterMultiSelect 
             label="Office"
             icon={MapPin}
             options={offices}
             selected={selectedOffices}
             onChange={setSelectedOffices}
           />

           <FilterMultiSelect 
             label="Condition"
             icon={Activity}
             options={Object.values(Condition)}
             selected={selectedConditions}
             onChange={setSelectedConditions}
           />

           <FilterMultiSelect 
             label="Status"
             icon={AlertTriangle}
             options={Object.values(AssetStatus)}
             selected={selectedStatuses}
             onChange={setSelectedStatuses}
           />

           <FilterMultiSelect 
             label="Staff"
             icon={User}
             options={allStaff}
             selected={selectedStaff}
             onChange={setSelectedStaff}
           />

           {(selectedBlocks.length > 0 || selectedDepts.length > 0 || selectedConditions.length > 0 || selectedStatuses.length > 0 || selectedStaff.length > 0 || selectedOffices.length > 0) && (
             <button
              onClick={() => {
                setSelectedBlocks([]);
                setSelectedDepts([]);
                setSelectedConditions([]);
                setSelectedStatuses([]);
                setSelectedStaff([]);
                setSelectedOffices([]);
                setSearchTerm('');
              }}
              className="px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
             >
               Clear Filters
             </button>
           )}
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col xl:flex-row items-center gap-4 animate-in fade-in slide-in-from-top-2 shadow-sm">
          <div className="flex items-center gap-2 text-blue-900 font-semibold text-sm whitespace-nowrap">
            <CheckCircle className="w-5 h-5 text-blue-600" />
            <span>{selectedIds.size} Selected</span>
          </div>
          
          <div className="hidden xl:block w-px h-6 bg-blue-200 mx-2"></div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2 w-full">
            <div className="relative">
              <Activity className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
              <select 
                value={bulkStatus}
                onChange={(e) => setBulkStatus(e.target.value)}
                className="w-full pl-9 py-2 text-sm border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-700"
              >
                <option value="">No Status Change</option>
                {Object.values(AssetStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="relative">
              <Activity className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
              <select 
                value={bulkCondition}
                onChange={(e) => setBulkCondition(e.target.value)}
                className="w-full pl-9 py-2 text-sm border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-700"
              >
                <option value="">No Condition Change</option>
                {Object.values(Condition).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="relative">
              <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
              <select 
                value={bulkBlock}
                onChange={(e) => setBulkBlock(e.target.value)}
                className="w-full pl-9 py-2 text-sm border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-700"
              >
                 <option value="">No Block Change</option>
                 {allBlocks.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>

             <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
              <select 
                value={bulkAssignedTo}
                onChange={(e) => setBulkAssignedTo(e.target.value)}
                className="w-full pl-9 py-2 text-sm border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-700"
              >
                 <option value="">No Staff Change</option>
                 {allStaff.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
               <select 
                value={bulkLocation}
                onChange={(e) => setBulkLocation(e.target.value)}
                className="w-full pl-9 py-2 text-sm border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-700"
              >
                 <option value="">No Location Change</option>
                 {offices.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full xl:w-auto mt-2 xl:mt-0">
             <button 
              onClick={handleBulkSubmit}
              className="flex-1 xl:flex-none flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              Apply
            </button>
            <button 
              onClick={clearSelection}
              className="flex-none p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
              title="Clear Selection"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold whitespace-nowrap">
                <th className="px-6 py-4 w-4">
                  <input 
                    type="checkbox"
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 accent-blue-600"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="px-6 py-4">Asset ID / Name</th>
                <th className="px-6 py-4">Block & Location</th>
                <th className="px-6 py-4">Assigned Staff</th>
                <th className="px-6 py-4">Dept</th>
                <th className="px-6 py-4">Value</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAssets.length > 0 ? (
                filteredAssets.map((asset) => (
                  <tr 
                    key={asset.id} 
                    className={`transition-colors ${selectedIds.has(asset.id) ? 'bg-blue-50/50 hover:bg-blue-50' : 'hover:bg-slate-50'}`}
                  >
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox"
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 accent-blue-600 cursor-pointer"
                        checked={selectedIds.has(asset.id)}
                        onChange={() => handleSelectRow(asset.id)}
                      />
                    </td>
                    <td className="px-6 py-4 max-w-[200px]">
                      <div className="font-medium text-slate-900 truncate" title={asset.name}>{asset.name}</div>
                      <div className="text-xs text-slate-500">{asset.id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-900 font-medium text-xs">{asset.block || '-'}</div>
                      <div className="text-slate-500 text-xs">{asset.location}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-xs">
                        {asset.assignedTo ? (
                            <div className="flex items-center gap-1.5">
                                <User className="w-3 h-3 text-slate-400" />
                                {asset.assignedTo}
                            </div>
                        ) : '-'}
                    </td>
                    <td className="px-6 py-4 text-slate-600 max-w-[150px] truncate" title={asset.department}>
                      {asset.department}
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-700">
                      ${asset.cost.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusBadgeClass(asset.status)}`}>
                        {getStatusIcon(asset.status)}
                        {asset.status}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <div className="flex justify-end gap-1">
                        <button 
                          onClick={() => setViewingAsset(asset)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {onEdit && (
                          <button 
                            onClick={() => onEdit(asset)}
                            className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit Asset"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        )}
                        {onDelete && (
                          <button 
                            onClick={() => onDelete(asset.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Asset"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No assets found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex justify-between items-center">
          <span>Showing {filteredAssets.length} assets</span>
          <span>Valley View University Asset Register</span>
        </div>
      </div>
    </div>
  );
};

export default AssetTable;
