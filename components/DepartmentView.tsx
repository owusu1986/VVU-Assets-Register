
import React, { useState, useMemo } from 'react';
import { Asset } from '../types';
import { Building, Plus, Trash2, DollarSign, Package, Pencil, X, Save } from 'lucide-react';

interface DepartmentViewProps {
  departments: string[];
  assets: Asset[];
  onAddDepartment: (name: string) => void;
  onUpdateDepartment: (oldName: string, newName: string) => void;
  onRemoveDepartment: (name: string) => void;
}

const DepartmentView: React.FC<DepartmentViewProps> = ({ departments, assets, onAddDepartment, onUpdateDepartment, onRemoveDepartment }) => {
  const [newDeptName, setNewDeptName] = useState('');
  
  // Edit State
  const [editingDept, setEditingDept] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const deptStats = useMemo(() => {
    const stats: Record<string, { count: number; value: number }> = {};
    departments.forEach(d => stats[d] = { count: 0, value: 0 });
    
    assets.forEach(asset => {
      const d = asset.department;
      if (stats[d]) {
        stats[d].count += 1;
        stats[d].value += asset.cost;
      } else {
         // Handle assets with deleted/legacy departments
         if (!stats['Other']) stats['Other'] = { count: 0, value: 0 };
         stats['Other'].count += 1;
         stats['Other'].value += asset.cost;
      }
    });
    return stats;
  }, [departments, assets]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newDeptName.trim()) {
      onAddDepartment(newDeptName.trim());
      setNewDeptName('');
    }
  };

  const handleEditClick = (dept: string) => {
    setEditingDept(dept);
    setRenameValue(dept);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDept && renameValue.trim()) {
        onUpdateDepartment(editingDept, renameValue.trim());
        setEditingDept(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Departments</h2>
          <p className="text-slate-500 text-sm">Manage university departments and view asset distribution.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="flex gap-2 w-full md:w-auto">
          <input 
            type="text" 
            placeholder="New Department Name" 
            className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm flex-1 md:w-64"
            value={newDeptName}
            onChange={(e) => setNewDeptName(e.target.value)}
          />
          <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2 text-sm font-medium">
            <Plus className="w-4 h-4" />
            Add
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => {
          const stat = deptStats[dept] || { count: 0, value: 0 };
          return (
            <div key={dept} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:border-blue-300 transition-all">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Building className="w-6 h-6" />
                  </div>
                  <div className="flex gap-1">
                     <button 
                      onClick={() => handleEditClick(dept)}
                      className="text-slate-300 hover:text-amber-500 hover:bg-amber-50 rounded p-1 transition-colors"
                      title="Rename Department"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {stat.count === 0 && (
                      <button 
                        onClick={() => onRemoveDepartment(dept)}
                        className="text-slate-300 hover:text-red-500 hover:bg-red-50 rounded p-1 transition-colors"
                        title="Remove Department (Only if empty)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                
                <h3 className="font-bold text-slate-900 text-lg mb-4 truncate" title={dept}>{dept}</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                      <Package className="w-3 h-3" /> Assets
                    </p>
                    <p className="font-mono font-semibold text-slate-800">{stat.count}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                      <DollarSign className="w-3 h-3" /> Value
                    </p>
                    <p className="font-mono font-semibold text-slate-800">${stat.value.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Rename Modal */}
      {editingDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
           <div className="bg-white rounded-xl shadow-lg w-full max-w-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h3 className="font-bold text-slate-800">Rename Department</h3>
                  <button onClick={() => setEditingDept(null)} className="text-slate-400 hover:text-slate-600">
                      <X className="w-5 h-5" />
                  </button>
              </div>
              <form onSubmit={handleRenameSubmit} className="p-6">
                  <div className="mb-4">
                      <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                      <input 
                        type="text" 
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        autoFocus
                      />
                  </div>
                  <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded mb-4">
                     Warning: Renaming will automatically update all assets and staff assigned to this department.
                  </div>
                  <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setEditingDept(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                      <button type="submit" className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">Save Changes</button>
                  </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentView;
