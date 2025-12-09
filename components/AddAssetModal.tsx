
import React, { useState, useEffect } from 'react';
import { Asset, AssetStatus, Condition } from '../types';
import { X, Save, Plus, RotateCcw, Pencil } from 'lucide-react';

interface AddAssetModalProps {
  onClose: () => void;
  onSave: (asset: Asset) => void;
  availableBlocks: string[];
  availableStaff: string[];
  availableDepartments: string[];
  availableOffices: string[];
  assetToEdit?: Asset; // Optional prop for editing mode
}

const AddAssetModal: React.FC<AddAssetModalProps> = ({ 
  onClose, 
  onSave, 
  availableBlocks, 
  availableStaff, 
  availableDepartments, 
  availableOffices,
  assetToEdit 
}) => {
  const [formData, setFormData] = useState<Partial<Asset>>({
    status: AssetStatus.ACTIVE,
    condition: Condition.NEW,
    department: availableDepartments[0] || '',
    cost: 0,
    purchaseDate: new Date().toISOString().split('T')[0]
  });

  const [isAddingNewBlock, setIsAddingNewBlock] = useState(false);
  const [isAddingNewDept, setIsAddingNewDept] = useState(false);
  const [isAddingNewOffice, setIsAddingNewOffice] = useState(false);

  // Load data if editing
  useEffect(() => {
    if (assetToEdit) {
      setFormData({ ...assetToEdit });
      // If the block/dept/office isn't in the standard lists, we might want to toggle inputs, 
      // but usually standard dropdown handling works if the value matches.
    }
  }, [assetToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'cost' ? parseFloat(value) : value
    }));
  };

  const toggleBlockInput = () => {
    setIsAddingNewBlock(!isAddingNewBlock);
    setFormData(prev => ({ ...prev, block: '' }));
  };

  const toggleDeptInput = () => {
    setIsAddingNewDept(!isAddingNewDept);
    setFormData(prev => ({ ...prev, department: isAddingNewDept ? (availableDepartments[0] || '') : '' }));
  };

  const toggleOfficeInput = () => {
    setIsAddingNewOffice(!isAddingNewOffice);
    setFormData(prev => ({ ...prev, location: '' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let newId = formData.id;

    // Generate ID only if creating new
    if (!newId) {
        const deptCode = formData.department ? formData.department.substring(0, 3).toUpperCase() : 'GEN';
        const randomId = Math.floor(1000 + Math.random() * 9000);
        newId = `VVU-${deptCode}-${randomId}`;
    }

    const newAsset: Asset = {
      id: newId!,
      name: formData.name || 'Unnamed Asset',
      category: formData.category || 'General',
      department: formData.department as string,
      purchaseDate: formData.purchaseDate || new Date().toISOString(),
      cost: formData.cost || 0,
      status: formData.status as AssetStatus,
      condition: formData.condition as Condition,
      location: formData.location || 'Unassigned',
      block: formData.block,
      assignedTo: formData.assignedTo,
      notes: formData.notes,
      history: assetToEdit ? assetToEdit.history : [] // Preserve history if editing
    };

    onSave(newAsset);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            {assetToEdit ? <Pencil className="w-5 h-5 text-blue-600" /> : <Plus className="w-5 h-5 text-blue-600" />}
            {assetToEdit ? 'Edit Asset Details' : 'Add New Asset'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-500 hover:text-slate-800 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Info */}
            <div className="space-y-4">
               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Asset Name</label>
                <input required name="name" value={formData.name || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="e.g. Dell Latitude 5000" />
               </div>
               
               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <input required name="category" value={formData.category || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="e.g. Computers" />
               </div>

               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                <div className="flex gap-2">
                  {isAddingNewDept ? (
                    <input 
                      required
                      name="department" 
                      onChange={handleChange} 
                      value={formData.department || ''}
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm animate-in fade-in"
                      placeholder="Enter new department..."
                      autoFocus
                    />
                  ) : (
                    <select 
                      name="department" 
                      onChange={handleChange} 
                      value={formData.department || ''}
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                    >
                      {availableDepartments.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={toggleDeptInput}
                    className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 border border-slate-200 transition-colors"
                    title={isAddingNewDept ? "Select existing department" : "Add new department"}
                  >
                    {isAddingNewDept ? <RotateCcw className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </button>
                </div>
               </div>

                <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm">
                  {Object.values(AssetStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
               </div>
            </div>

            {/* Location & Details */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Block / Building</label>
                <div className="flex gap-2">
                  {isAddingNewBlock ? (
                    <input 
                      name="block" 
                      onChange={handleChange} 
                      value={formData.block || ''}
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm animate-in fade-in"
                      placeholder="Enter new block name..."
                      autoFocus
                    />
                  ) : (
                    <select 
                      name="block" 
                      onChange={handleChange} 
                      value={formData.block || ''}
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                    >
                      <option value="">Select Block</option>
                      {availableBlocks.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={toggleBlockInput}
                    className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 border border-slate-200 transition-colors"
                    title={isAddingNewBlock ? "Select existing block" : "Add new block"}
                  >
                    {isAddingNewBlock ? <RotateCcw className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </button>
                </div>
              </div>

               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Assigned Staff</label>
                <select name="assignedTo" value={formData.assignedTo || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm">
                  <option value="">Unassigned</option>
                  {availableStaff.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location (Office/Room)</label>
                <div className="flex gap-2">
                  {isAddingNewOffice ? (
                    <input 
                      required
                      name="location" 
                      onChange={handleChange} 
                      value={formData.location || ''}
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm animate-in fade-in"
                      placeholder="Enter new office/room..."
                      autoFocus
                    />
                  ) : (
                    <select 
                      required 
                      name="location" 
                      onChange={handleChange} 
                      value={formData.location || ''}
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                    >
                      <option value="">Select Office</option>
                      {availableOffices.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={toggleOfficeInput}
                    className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 border border-slate-200 transition-colors"
                    title={isAddingNewOffice ? "Select existing office" : "Add new office"}
                  >
                    {isAddingNewOffice ? <RotateCcw className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </button>
                </div>
               </div>

                <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Condition</label>
                <select name="condition" value={formData.condition} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm">
                  {Object.values(Condition).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Purchase Date</label>
                <input type="date" name="purchaseDate" onChange={handleChange} value={formData.purchaseDate} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cost ($)</label>
                <input type="number" name="cost" onChange={handleChange} value={formData.cost} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" min="0" />
             </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
             <textarea name="notes" value={formData.notes || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none text-sm" placeholder="Additional details..." />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-sm font-medium">Cancel</button>
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium shadow-sm">
              <Save className="w-4 h-4" />
              {assetToEdit ? 'Update Asset' : 'Save Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAssetModal;
