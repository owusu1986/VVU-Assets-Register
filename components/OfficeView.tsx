
import React, { useState, useMemo, useRef } from 'react';
import { Asset, AssetStatus, Condition } from '../types';
import { MapPin, Plus, Trash2, DollarSign, Package, FileSpreadsheet, FileText, Upload, Download, X, AlertCircle, CheckCircle, Pencil } from 'lucide-react';

interface OfficeViewProps {
  offices: string[];
  assets: Asset[];
  onAddOffice: (name: string) => void;
  onUpdateOffice: (oldName: string, newName: string) => void;
  onRemoveOffice: (name: string) => void;
  onImportAssets?: (assets: Asset[]) => void;
}

const OfficeView: React.FC<OfficeViewProps> = ({ offices, assets, onAddOffice, onUpdateOffice, onRemoveOffice, onImportAssets }) => {
  const [newOfficeName, setNewOfficeName] = useState('');
  
  // Edit State
  const [editingOffice, setEditingOffice] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // Import State
  const [importingOffice, setImportingOffice] = useState<string | null>(null);
  const [parsedAssets, setParsedAssets] = useState<Partial<Asset>[]>([]);
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const officeStats = useMemo(() => {
    const stats: Record<string, { count: number; value: number }> = {};
    offices.forEach(o => stats[o] = { count: 0, value: 0 });
    
    assets.forEach(asset => {
      const loc = asset.location;
      if (stats[loc]) {
        stats[loc].count += 1;
        stats[loc].value += asset.cost;
      } else {
         if (!stats['Other']) stats['Other'] = { count: 0, value: 0 };
         stats['Other'].count += 1;
         stats['Other'].value += asset.cost;
      }
    });
    return stats;
  }, [offices, assets]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newOfficeName.trim()) {
      onAddOffice(newOfficeName.trim());
      setNewOfficeName('');
    }
  };

  const handleEditClick = (office: string) => {
    setEditingOffice(office);
    setRenameValue(office);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOffice && renameValue.trim()) {
        onUpdateOffice(editingOffice, renameValue.trim());
        setEditingOffice(null);
    }
  };

  // --- Export Functions ---
  const exportToCSV = (officeName: string) => {
    const officeAssets = assets.filter(a => a.location === officeName);
    if (officeAssets.length === 0) {
      alert("No assets to export for this office.");
      return;
    }

    const headers = ["Asset ID", "Name", "Category", "Department", "Status", "Condition", "Assigned To", "Cost", "Purchase Date"];
    const rows = officeAssets.map(a => [
      `"${a.id}"`, 
      `"${a.name}"`,
      `"${a.category}"`,
      `"${a.department}"`,
      `"${a.status}"`,
      `"${a.condition}"`,
      `"${a.assignedTo || 'Unassigned'}"`,
      a.cost,
      a.purchaseDate
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `VVU_Assets_${officeName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = (officeName: string) => {
    const officeAssets = assets.filter(a => a.location === officeName);
    if (officeAssets.length === 0) {
      alert("No assets to export for this office.");
      return;
    }
    const printWindow = window.open('', '', 'height=600,width=800');
    if (!printWindow) return;

    const htmlContent = `
      <html>
        <head>
          <title>Asset Report - ${officeName}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; }
            h1 { color: #1e293b; border-bottom: 2px solid #3b82f6; padding-bottom: 10px; }
            .meta { margin-bottom: 20px; color: #64748b; font-size: 0.9em; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th { background-color: #f1f5f9; color: #475569; text-align: left; padding: 10px; border-bottom: 2px solid #e2e8f0; }
            td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; color: #1e293b; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .total-row { font-weight: bold; background-color: #e2e8f0 !important; }
          </style>
        </head>
        <body>
          <h1>Asset Report: ${officeName}</h1>
          <div class="meta">
            <p><strong>Date Generated:</strong> ${new Date().toLocaleDateString()}</p>
            <p><strong>Total Assets:</strong> ${officeAssets.length}</p>
            <p><strong>Total Value:</strong> $${officeAssets.reduce((sum, a) => sum + a.cost, 0).toLocaleString()}</p>
          </div>
          <table>
            <thead>
              <tr><th>ID</th><th>Name</th><th>Category</th><th>Status</th><th>Condition</th><th>Assigned To</th><th style="text-align:right">Cost</th></tr>
            </thead>
            <tbody>
              ${officeAssets.map(a => `
                <tr><td>${a.id}</td><td>${a.name}</td><td>${a.category}</td><td>${a.status}</td><td>${a.condition}</td><td>${a.assignedTo || '-'}</td><td style="text-align:right">$${a.cost.toLocaleString()}</td></tr>
              `).join('')}
              <tr class="total-row"><td colspan="6" style="text-align:right">Total Value:</td><td style="text-align:right">$${officeAssets.reduce((sum, a) => sum + a.cost, 0).toLocaleString()}</td></tr>
            </tbody>
          </table>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // --- Import Functions ---
  const downloadTemplate = () => {
    const headers = "Name,Category,Department,Cost,Condition,Status,AssignedTo";
    const example = "Office Chair,Furniture,Administration,150,New,Active,John Doe";
    const csvContent = `${headers}\n${example}`;
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'asset_import_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError('');
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const rows = text.split(/\r?\n/).filter(r => r.trim() !== '');
        
        // Assume first row is header
        if (rows.length < 2) throw new Error("File is empty or missing data.");

        const parsed: Partial<Asset>[] = [];
        // Skip header row 0
        for (let i = 1; i < rows.length; i++) {
            // Simple CSV split handling commas inside quotes is tricky without lib, 
            // but for simple template use split(',') or regex
            const cols = rows[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.trim().replace(/^"|"$/g, ''));
            
            // Expected: Name, Category, Department, Cost, Condition, Status, AssignedTo
            if (cols.length < 2) continue;

            parsed.push({
                name: cols[0] || 'Unknown Item',
                category: cols[1] || 'General',
                department: cols[2] || 'General',
                cost: parseFloat(cols[3]) || 0,
                condition: (cols[4] as Condition) || Condition.GOOD,
                status: (cols[5] as AssetStatus) || AssetStatus.ACTIVE,
                assignedTo: cols[6] || ''
            });
        }
        setParsedAssets(parsed);
      } catch (err) {
        setImportError("Failed to parse CSV file. Please ensure it matches the template.");
      }
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (!importingOffice || !onImportAssets) return;

    // Generate full asset objects
    const fullAssets: Asset[] = parsedAssets.map(p => ({
        id: `IMP-${Math.floor(Math.random() * 100000)}`,
        name: p.name || 'Unnamed',
        category: p.category || 'General',
        department: p.department || 'General',
        cost: p.cost || 0,
        status: (p.status as AssetStatus) || AssetStatus.ACTIVE,
        condition: (p.condition as Condition) || Condition.GOOD,
        location: importingOffice,
        purchaseDate: new Date().toISOString().split('T')[0],
        assignedTo: p.assignedTo,
        block: 'Imported' // Default block for imports
    }));

    onImportAssets(fullAssets);
    
    // Close modal
    setImportingOffice(null);
    setParsedAssets([]);
  };


  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Offices & Locations</h2>
          <p className="text-slate-500 text-sm">Manage campus rooms and view asset distribution per location.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="flex gap-2 w-full md:w-auto">
          <input 
            type="text" 
            placeholder="New Office Name" 
            className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm flex-1 md:w-64"
            value={newOfficeName}
            onChange={(e) => setNewOfficeName(e.target.value)}
          />
          <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2 text-sm font-medium">
            <Plus className="w-4 h-4" />
            Add
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {offices.map((office) => {
          const stat = officeStats[office] || { count: 0, value: 0 };
          return (
            <div key={office} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:border-emerald-300 transition-all flex flex-col justify-between h-full">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div className="flex gap-1">
                     <button 
                      onClick={() => handleEditClick(office)}
                      className="text-slate-300 hover:text-amber-500 hover:bg-amber-50 rounded p-1 transition-colors"
                      title="Rename Office"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {stat.count === 0 && (
                      <button 
                        onClick={() => onRemoveOffice(office)}
                        className="text-slate-300 hover:text-red-500 hover:bg-red-50 rounded p-1 transition-colors"
                        title="Remove Office (Only if empty)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                
                <h3 className="font-bold text-slate-900 text-lg mb-4 truncate" title={office}>{office}</h3>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                      <Package className="w-3 h-3" /> Items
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

              {/* Actions Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex gap-2">
                 <button 
                  onClick={() => exportToCSV(office)}
                  disabled={stat.count === 0}
                  className="flex-1 flex items-center justify-center gap-2 px-2 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-colors disabled:opacity-50"
                  title="Export to Excel"
                 >
                   <FileSpreadsheet className="w-3.5 h-3.5" />
                   Excel
                 </button>
                 <button 
                  onClick={() => exportToPDF(office)}
                  disabled={stat.count === 0}
                  className="flex-1 flex items-center justify-center gap-2 px-2 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors disabled:opacity-50"
                  title="Export to PDF"
                 >
                   <FileText className="w-3.5 h-3.5" />
                   PDF
                 </button>
                 <button 
                  onClick={() => setImportingOffice(office)}
                  className="flex-1 flex items-center justify-center gap-2 px-2 py-2 bg-blue-50 border border-blue-200 rounded-lg text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                  title="Import from Excel/CSV"
                 >
                   <Upload className="w-3.5 h-3.5" />
                   Import
                 </button>
              </div>
            </div>
          );
        })}
      </div>

       {/* Rename Modal */}
       {editingOffice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
           <div className="bg-white rounded-xl shadow-lg w-full max-w-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h3 className="font-bold text-slate-800">Rename Office</h3>
                  <button onClick={() => setEditingOffice(null)} className="text-slate-400 hover:text-slate-600">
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
                     Warning: Renaming will automatically update the location for all assets in this office.
                  </div>
                  <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setEditingOffice(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                      <button type="submit" className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">Save Changes</button>
                  </div>
              </form>
           </div>
        </div>
      )}

      {/* Import Modal */}
      {importingOffice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
             <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
               <div>
                  <h3 className="text-xl font-bold text-slate-900">Import Assets</h3>
                  <p className="text-sm text-slate-500">Importing into: <span className="font-semibold text-blue-600">{importingOffice}</span></p>
               </div>
               <button onClick={() => { setImportingOffice(null); setParsedAssets([]); }} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                 <X className="w-6 h-6" />
               </button>
             </div>

             <div className="p-6 overflow-y-auto">
               {!parsedAssets.length ? (
                 <div className="flex flex-col items-center justify-center space-y-6 py-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                    <div className="p-4 bg-blue-100 rounded-full text-blue-600">
                       <Upload className="w-10 h-10" />
                    </div>
                    <div className="text-center">
                       <p className="text-slate-900 font-medium">Upload your CSV file</p>
                       <p className="text-slate-500 text-sm mt-1">Must contain headers: Name, Category, Department, Cost...</p>
                    </div>
                    
                    <div className="flex gap-4">
                       <button onClick={() => fileInputRef.current?.click()} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors">
                          Select File
                       </button>
                       <button onClick={downloadTemplate} className="px-6 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors flex items-center gap-2">
                          <Download className="w-4 h-4" /> Template
                       </button>
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv" className="hidden" />
                    
                    {importError && (
                      <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg text-sm">
                        <AlertCircle className="w-4 h-4" />
                        {importError}
                      </div>
                    )}
                 </div>
               ) : (
                 <div className="space-y-4">
                    <div className="flex justify-between items-center">
                       <h4 className="font-bold text-slate-800">Preview Data ({parsedAssets.length} items)</h4>
                       <button onClick={() => setParsedAssets([])} className="text-xs text-red-600 hover:underline">Clear & Re-upload</button>
                    </div>
                    
                    <div className="border border-slate-200 rounded-lg overflow-hidden max-h-[400px] overflow-y-auto">
                       <table className="w-full text-sm text-left">
                          <thead className="bg-slate-50 text-xs text-slate-500 uppercase font-semibold sticky top-0">
                             <tr>
                                <th className="px-4 py-2 border-b">Name</th>
                                <th className="px-4 py-2 border-b">Category</th>
                                <th className="px-4 py-2 border-b">Dept</th>
                                <th className="px-4 py-2 border-b">Cost</th>
                                <th className="px-4 py-2 border-b">Condition</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                             {parsedAssets.map((a, idx) => (
                                <tr key={idx} className="hover:bg-slate-50">
                                   <td className="px-4 py-2 font-medium">{a.name}</td>
                                   <td className="px-4 py-2 text-slate-500">{a.category}</td>
                                   <td className="px-4 py-2 text-slate-500">{a.department}</td>
                                   <td className="px-4 py-2 font-mono">${a.cost}</td>
                                   <td className="px-4 py-2">
                                     <span className="text-xs px-2 py-0.5 bg-slate-100 rounded-full">{a.condition}</span>
                                   </td>
                                </tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                 </div>
               )}
             </div>

             <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
                <button onClick={() => { setImportingOffice(null); setParsedAssets([]); }} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium">Cancel</button>
                <button 
                  onClick={confirmImport}
                  disabled={parsedAssets.length === 0}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   <CheckCircle className="w-4 h-4" />
                   Confirm Import
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfficeView;
