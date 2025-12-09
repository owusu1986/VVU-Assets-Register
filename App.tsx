
import React, { useState, useMemo, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import AssetTable from './components/AssetTable';
import AIAnalyst from './components/AIAnalyst';
import Reports from './components/Reports';
import Settings from './components/Settings';
import AddAssetModal from './components/AddAssetModal';
import StaffView from './components/StaffView';
import DepartmentView from './components/DepartmentView';
import OfficeView from './components/OfficeView';
import HandoverView from './components/HandoverView';
import { Asset, ViewState, StaffMember, AssetHistory } from './types';
import { INITIAL_ASSETS, INITIAL_STAFF, INITIAL_DEPARTMENTS, INITIAL_OFFICES } from './constants';
import { Plus, Loader2 } from 'lucide-react';
import { storageService } from './services/storageService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // State
  const [assets, setAssets] = useState<Asset[]>([]);
  const [blocks, setBlocks] = useState<string[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [offices, setOffices] = useState<string[]>([]);

  // Refs for tracking changes to prevent initial save loop
  const isLoaded = useRef(false);

  // --- 1. Load Data on Mount ---
  useEffect(() => {
    const initData = async () => {
      try {
        const data = await storageService.loadAll();
        
        setAssets(data['vvu_assets'] || INITIAL_ASSETS);
        
        // Handle Block Init
        const defaultBlocks = Array.from(new Set(INITIAL_ASSETS.map(a => a.block).filter(Boolean))) as string[];
        setBlocks(data['vvu_blocks'] || defaultBlocks);

        setStaffMembers(data['vvu_staff'] || INITIAL_STAFF);
        setDepartments(data['vvu_departments'] || INITIAL_DEPARTMENTS);
        
        // Handle Office Init
        const existingLocations = new Set(INITIAL_ASSETS.map(a => a.location).filter(Boolean));
        const defaults = new Set(INITIAL_OFFICES);
        const defaultOffices = Array.from(new Set([...existingLocations, ...defaults])).sort();
        setOffices(data['vvu_offices'] || defaultOffices);

      } catch (e) {
        console.error("Failed to load data", e);
        // Fallback to constants if load fails
        setAssets(INITIAL_ASSETS);
        setStaffMembers(INITIAL_STAFF);
        setDepartments(INITIAL_DEPARTMENTS);
      } finally {
        setIsLoading(false);
        isLoaded.current = true;
      }
    };

    initData();
  }, []);

  // --- 2. Save Data on Change (Debounced) ---
  const saveData = async (key: string, data: any) => {
    if (!isLoaded.current) return;
    setIsSaving(true);
    try {
      await storageService.save(key, data);
    } catch (e) {
      console.error(`Error saving ${key}`, e);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => { if (isLoaded.current) saveData('vvu_assets', assets); }, [assets]);
  useEffect(() => { if (isLoaded.current) saveData('vvu_blocks', blocks); }, [blocks]);
  useEffect(() => { if (isLoaded.current) saveData('vvu_staff', staffMembers); }, [staffMembers]);
  useEffect(() => { if (isLoaded.current) saveData('vvu_departments', departments); }, [departments]);
  useEffect(() => { if (isLoaded.current) saveData('vvu_offices', offices); }, [offices]);


  // Derived list of staff names for dropdowns
  const staffNames = useMemo(() => staffMembers.map(s => s.name).sort(), [staffMembers]);

  const handleBulkUpdate = (ids: string[], updates: Partial<Asset>) => {
    setAssets(prevAssets => prevAssets.map(asset => {
      if (!ids.includes(asset.id)) return asset;

      const newHistory: AssetHistory[] = [...(asset.history || [])];
      const timestamp = new Date().toISOString();

      if (updates.status && updates.status !== asset.status) {
        newHistory.unshift({ date: timestamp, action: 'Status Updated', details: `Changed from ${asset.status} to ${updates.status}` });
      }
      if (updates.condition && updates.condition !== asset.condition) {
        newHistory.unshift({ date: timestamp, action: 'Condition Updated', details: `Changed from ${asset.condition} to ${updates.condition}` });
      }
      if (updates.location && updates.location !== asset.location) {
         newHistory.unshift({ date: timestamp, action: 'Location Changed', details: `Moved from ${asset.location} to ${updates.location}` });
      }
      if (updates.block && updates.block !== asset.block) {
         newHistory.unshift({ date: timestamp, action: 'Block Changed', details: `Moved from ${asset.block || 'Unassigned'} to ${updates.block}` });
      }
      if (updates.assignedTo && updates.assignedTo !== asset.assignedTo) {
         newHistory.unshift({ date: timestamp, action: 'Staff Reassigned', details: `Changed from ${asset.assignedTo || 'Unassigned'} to ${updates.assignedTo}` });
      }

      return { ...asset, ...updates, history: newHistory };
    }));
  };

  const handleHandover = (
    assetIds: string[], 
    updates: { assignedTo?: string; location?: string }, 
    handoverType: 'staff' | 'office',
    notes: string
  ) => {
    setAssets(prev => prev.map(asset => {
      if (!assetIds.includes(asset.id)) return asset;
      
      const historyEntry: AssetHistory = {
        date: new Date().toISOString(),
        action: handoverType === 'staff' ? 'Staff Handover' : 'Office Relocation',
        details: `Notes: ${notes}. ${updates.assignedTo ? `Assigned to: ${updates.assignedTo}.` : ''} ${updates.location ? `Moved to: ${updates.location}.` : ''}`
      };

      return {
        ...asset,
        ...updates,
        history: [historyEntry, ...(asset.history || [])]
      };
    }));
  };

  const handleSaveAsset = (assetToSave: Asset) => {
    // 1. Add new Block/Dept/Office to lists if needed
    if (assetToSave.block && !blocks.includes(assetToSave.block)) {
      setBlocks(prev => [...prev, assetToSave.block!].sort());
    }
    if (assetToSave.department && !departments.includes(assetToSave.department)) {
      setDepartments(prev => [...prev, assetToSave.department].sort());
    }
    if (assetToSave.location && !offices.includes(assetToSave.location)) {
      setOffices(prev => [...prev, assetToSave.location].sort());
    }

    setAssets(prev => {
      const exists = prev.find(a => a.id === assetToSave.id);
      if (exists) {
        // Edit Mode
        const updatedAsset = {
          ...assetToSave,
          history: [
            { date: new Date().toISOString(), action: 'Edited', details: 'Asset details updated manually.' },
            ...(exists.history || [])
          ]
        };
        return prev.map(a => a.id === assetToSave.id ? updatedAsset : a);
      } else {
        // Create Mode
        const newAsset = {
          ...assetToSave,
          history: [
             { date: new Date().toISOString(), action: 'Asset Created', details: 'Initial registration in asset register.' },
             ...(assetToSave.history || [])
          ]
        };
        return [newAsset, ...prev];
      }
    });

    setIsAddModalOpen(false);
    setEditingAsset(undefined);
  };

  const handleDeleteAsset = (id: string) => {
    if (window.confirm("Are you sure you want to permanently delete this asset?")) {
      setAssets(prev => prev.filter(a => a.id !== id));
    }
  };

  const openAddModal = () => {
    setEditingAsset(undefined);
    setIsAddModalOpen(true);
  };

  const openEditModal = (asset: Asset) => {
    setEditingAsset(asset);
    setIsAddModalOpen(true);
  };

  const handleImportAssets = (newAssets: Asset[]) => {
    const processedAssets = newAssets.map(asset => ({
      ...asset,
      history: [{
        date: new Date().toISOString(),
        action: 'Imported',
        details: `Bulk imported into ${asset.location}.`
      }]
    }));

    const newDepts = new Set(departments);
    let deptsChanged = false;
    processedAssets.forEach(a => {
      if (a.department && !newDepts.has(a.department)) {
        newDepts.add(a.department);
        deptsChanged = true;
      }
    });
    if (deptsChanged) {
      setDepartments(Array.from(newDepts).sort());
    }

    setAssets(prev => [...processedAssets, ...prev]);
  };

  // --- Entity Management Handlers ---

  const handleAddBlock = (name: string) => { if (name && !blocks.includes(name)) setBlocks(prev => [...prev, name].sort()); };
  const handleRemoveBlock = (name: string) => { setBlocks(prev => prev.filter(b => b !== name)); };

  const handleAddStaff = (newStaff: StaffMember) => { setStaffMembers(prev => [...prev, newStaff]); };
  const handleUpdateStaff = (updatedStaff: StaffMember) => {
    const oldStaff = staffMembers.find(s => s.id === updatedStaff.id);
    setStaffMembers(prev => prev.map(s => s.id === updatedStaff.id ? updatedStaff : s));

    // Cascade update to assets if name changed
    if (oldStaff && oldStaff.name !== updatedStaff.name) {
      setAssets(prev => prev.map(a => a.assignedTo === oldStaff.name ? { ...a, assignedTo: updatedStaff.name } : a));
    }
  };
  const handleRemoveStaff = (id: string) => { 
    if (window.confirm("Delete this staff member? Assets assigned to them will remain assigned to the deleted name.")) {
        setStaffMembers(prev => prev.filter(s => s.id !== id)); 
    }
  };

  const handleAddDepartment = (name: string) => { if (!departments.includes(name)) setDepartments(prev => [...prev, name].sort()); };
  const handleUpdateDepartment = (oldName: string, newName: string) => {
    if (!newName || departments.includes(newName)) return;
    
    // Update List
    setDepartments(prev => prev.map(d => d === oldName ? newName : d).sort());
    
    // Cascade to Assets
    setAssets(prev => prev.map(a => a.department === oldName ? { ...a, department: newName } : a));
    
    // Cascade to Staff
    setStaffMembers(prev => prev.map(s => s.department === oldName ? { ...s, department: newName } : s));
  };
  const handleRemoveDepartment = (name: string) => { 
     if (window.confirm(`Delete department '${name}'?`)) {
        setDepartments(prev => prev.filter(d => d !== name)); 
     }
  };

  const handleAddOffice = (name: string) => { if (!offices.includes(name)) setOffices(prev => [...prev, name].sort()); };
  const handleUpdateOffice = (oldName: string, newName: string) => {
    if (!newName || offices.includes(newName)) return;
    
    // Update List
    setOffices(prev => prev.map(o => o === oldName ? newName : o).sort());
    
    // Cascade to Assets
    setAssets(prev => prev.map(a => a.location === oldName ? { ...a, location: newName } : a));
  };
  const handleRemoveOffice = (name: string) => { 
    if (window.confirm(`Delete office '${name}'?`)) {
        setOffices(prev => prev.filter(o => o !== name)); 
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard assets={assets} blocks={blocks} departments={departments} offices={offices} staff={staffMembers} onNavigate={setCurrentView} onOpenAddModal={openAddModal} />;
      case 'inventory': return (
          <div className="space-y-6">
            <div className="flex justify-between items-end">
               <div><h3 className="text-lg font-bold text-slate-800">Master Asset Register</h3><p className="text-sm text-slate-500">Manage and track all university property.</p></div>
               <button onClick={openAddModal} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm"><Plus className="w-4 h-4" /> Add New Asset</button>
            </div>
            <AssetTable 
              assets={assets} 
              onBulkUpdate={handleBulkUpdate} 
              onEdit={openEditModal}
              onDelete={handleDeleteAsset}
              definedBlocks={blocks} 
              definedStaff={staffNames} 
              departments={departments} 
              offices={offices} 
            />
          </div>
        );
      case 'staff': return <StaffView staffMembers={staffMembers} assets={assets} departments={departments} onAddStaff={handleAddStaff} onUpdateStaff={handleUpdateStaff} onRemoveStaff={handleRemoveStaff} />;
      case 'departments': return <DepartmentView departments={departments} assets={assets} onAddDepartment={handleAddDepartment} onUpdateDepartment={handleUpdateDepartment} onRemoveDepartment={handleRemoveDepartment} />;
      case 'offices': return <OfficeView offices={offices} assets={assets} onAddOffice={handleAddOffice} onUpdateOffice={handleUpdateOffice} onRemoveOffice={handleRemoveOffice} onImportAssets={handleImportAssets} />;
      case 'handover': return <HandoverView assets={assets} staffList={staffNames} officeList={offices} onHandover={handleHandover} />;
      case 'reports': return <Reports assets={assets} />;
      case 'ai-analyst': return <AIAnalyst assets={assets} />;
      case 'settings': return <Settings blocks={blocks} onAddBlock={handleAddBlock} onRemoveBlock={handleRemoveBlock} />;
      default: return null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="text-slate-500 font-medium">Connecting to Valley View Database...</p>
      </div>
    );
  }

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {isSaving && (
        <div className="fixed bottom-4 right-4 bg-white/90 backdrop-blur border border-slate-200 shadow-lg px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-medium text-blue-600 z-50">
          <Loader2 className="w-3 h-3 animate-spin" />
          Saving to Sheet...
        </div>
      )}
      {renderContent()}
      {isAddModalOpen && (
        <AddAssetModal 
          onClose={() => { setIsAddModalOpen(false); setEditingAsset(undefined); }} 
          onSave={handleSaveAsset} 
          availableBlocks={blocks} 
          availableStaff={staffNames} 
          availableDepartments={departments} 
          availableOffices={offices}
          assetToEdit={editingAsset}
        />
      )}
    </Layout>
  );
};

export default App;
