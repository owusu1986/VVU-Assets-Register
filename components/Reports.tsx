
import React, { useState, useMemo, useRef } from 'react';
import { Asset } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, PieChart, Pie, Legend } from 'recharts';
import { generateStructuralReport, generateEntityReport } from '../services/geminiService';
import { Building, MapPin, Users, Loader2, FileText, Download, Printer, Filter, Sparkles, ChevronDown, CheckCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ReportsProps {
  assets: Asset[];
}

const Reports: React.FC<ReportsProps> = ({ assets }) => {
  const [aiReport, setAiReport] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  // Report Generation State
  const [reportMode, setReportMode] = useState<'overview' | 'specific'>('overview');
  const [entityType, setEntityType] = useState<'Block' | 'Department' | 'Office'>('Department');
  const [selectedEntity, setSelectedEntity] = useState<string>('');

  // --- Data Preparation for Dropdowns ---
  const uniqueBlocks = useMemo(() => Array.from(new Set(assets.map(a => a.block).filter(Boolean) as string[])).sort(), [assets]);
  const uniqueDepts = useMemo(() => Array.from(new Set(assets.map(a => a.department))).sort(), [assets]);
  const uniqueOffices = useMemo(() => Array.from(new Set(assets.map(a => a.location))).sort(), [assets]);

  // --- Department Data Analytics ---
  const deptData = useMemo(() => {
    type DeptStat = { name: string; value: number; count: number };
    const data = assets.reduce((acc, curr) => {
      if (!acc[curr.department]) {
        acc[curr.department] = { name: curr.department, value: 0, count: 0 };
      }
      acc[curr.department].value += curr.cost;
      acc[curr.department].count += 1;
      return acc;
    }, {} as Record<string, DeptStat>);
    return Object.values(data).sort((a: DeptStat, b: DeptStat) => b.value - a.value);
  }, [assets]);

  // --- Block Data Analytics ---
  const blockData = useMemo(() => {
     type BlockStat = { name: string; value: number };
     const data = assets.reduce((acc, curr) => {
         const blockName = curr.block || 'Unassigned';
         if (!acc[blockName]) {
             acc[blockName] = { name: blockName, value: 0 };
         }
         acc[blockName].value += curr.cost;
         return acc;
     }, {} as Record<string, BlockStat>);
     return Object.values(data).sort((a: BlockStat, b: BlockStat) => b.value - a.value);
  }, [assets]);

  // --- Location Data Analytics ---
  const locationData = useMemo(() => {
    type LocStat = { name: string; count: number; value: number; dept: string; block: string };
    const data = assets.reduce((acc, curr) => {
      const loc = curr.location || 'Unassigned';
      if (!acc[loc]) {
        acc[loc] = { name: loc, count: 0, value: 0, dept: curr.department, block: curr.block || '-' };
      }
      acc[loc].count += 1;
      acc[loc].value += curr.cost;
      return acc;
    }, {} as Record<string, LocStat>);
    return Object.values(data).sort((a: LocStat, b: LocStat) => b.count - a.count);
  }, [assets]);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    setAiReport(''); // Clear previous report
    try {
      let report = '';
      if (reportMode === 'overview') {
        report = await generateStructuralReport(assets);
      } else {
        if (!selectedEntity) {
          setAiReport('Please select a specific entity to generate the report.');
          setIsGenerating(false);
          return;
        }
        report = await generateEntityReport(assets, entityType, selectedEntity);
      }
      setAiReport(report || "Failed to generate report.");
      
      // Scroll to report view
      setTimeout(() => {
        document.getElementById('paper-view')?.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    } catch (e) {
      setAiReport("Error generating report. Please check your API key and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    if (!reportRef.current) return;

    const printWindow = window.open('', '', 'height=800,width=900');
    if (!printWindow) return;

    const content = reportRef.current.innerHTML;

    printWindow.document.write(`
      <html>
        <head>
          <title>VVU Asset Report</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet">
          <style>
            body { font-family: 'Inter', sans-serif; background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            @page { margin: 15mm; size: A4; }
            .no-print { display: none; }
            
            /* Markdown Styles for Print */
            h1 { font-size: 24px; font-weight: 800; color: #1e293b; margin-top: 20px; margin-bottom: 10px; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; }
            h2 { font-size: 20px; font-weight: 700; color: #334155; margin-top: 18px; margin-bottom: 8px; break-after: avoid; }
            h3 { font-size: 16px; font-weight: 600; color: #475569; margin-top: 15px; margin-bottom: 5px; }
            p { font-size: 12pt; line-height: 1.5; color: #334155; margin-bottom: 12px; text-align: justify; }
            ul, ol { margin-bottom: 12px; padding-left: 20px; }
            li { font-size: 12pt; color: #334155; margin-bottom: 4px; }
            strong { font-weight: 700; color: #0f172a; }
            
            /* Grid Table Styles */
            table { width: 100% !important; border-collapse: collapse; margin: 15px 0; font-size: 11pt; border: 1px solid #000; table-layout: fixed; }
            th { background-color: #f1f5f9; text-align: left; padding: 6px 8px; border: 1px solid #000; font-weight: 700; color: #000; word-wrap: break-word; }
            td { padding: 6px 8px; border: 1px solid #000; vertical-align: top; word-wrap: break-word; color: #000; }
            tr:nth-child(even) { background-color: #f8fafc; }
            
            /* Logo Fix */
            .logo-header { display: flex; align-items: center; gap: 1rem; border-bottom: 3px solid #1e3a8a; padding-bottom: 1.5rem; margin-bottom: 2rem; }
            .logo-icon { width: 60px; height: 60px; }
          </style>
        </head>
        <body onload="window.print();">
          <div style="max-width: 100%; margin: 0 auto;">
            ${content}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Facilities & Asset Reports</h2>
          <p className="text-slate-500 text-sm">Comprehensive breakdown by Department, Block, Office, and Environment.</p>
        </div>
      </div>

      {/* Grid Layout for Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Department Breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              Departmental Value
            </h3>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Cost</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Total Value']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                  {deptData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#6366f1'][index % 6]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Block Breakdown */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Building className="w-5 h-5 text-purple-500" />
              Block Value Distribution
            </h3>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">By Building</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                 <Pie
                    data={blockData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {blockData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'][index % 5]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Value']}
                  />
                  <Legend 
                    layout="vertical" 
                    verticalAlign="middle" 
                    align="right"
                    wrapperStyle={{ fontSize: '12px' }}
                  />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Smart Report Generator Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden scroll-mt-20" id="report-generator">
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-5">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-white/10 rounded-lg">
                <Sparkles className="w-6 h-6 text-purple-400" />
             </div>
             <div>
                <h3 className="text-white font-bold text-lg">Smart Report Generator</h3>
                <p className="text-slate-400 text-sm">Generate AI-powered detailed reports for specific campus entities.</p>
             </div>
          </div>
        </div>

        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
           <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-end">
              
              {/* Report Mode Selection */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Report Scope</label>
                <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
                   <button 
                    onClick={() => setReportMode('overview')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${reportMode === 'overview' ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                     Full Structural Overview
                   </button>
                   <button 
                    onClick={() => setReportMode('specific')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${reportMode === 'specific' ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                     Specific Entity Report
                   </button>
                </div>
              </div>

              {/* Specific Filters (Visible only in specific mode) */}
              {reportMode === 'specific' && (
                <div className="flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-left-2 duration-300">
                   <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Entity Type</label>
                      <div className="relative">
                         <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                         <select 
                            value={entityType}
                            onChange={(e) => {
                                setEntityType(e.target.value as any);
                                setSelectedEntity(''); // Reset selection when type changes
                            }}
                            className="pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 outline-none min-w-[160px] shadow-sm appearance-none"
                         >
                            <option value="Department">By Department</option>
                            <option value="Block">By Block</option>
                            <option value="Office">By Office</option>
                         </select>
                         <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                   </div>

                   <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Select {entityType}</label>
                      <div className="relative">
                         <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                         <select 
                            value={selectedEntity}
                            onChange={(e) => setSelectedEntity(e.target.value)}
                            className="pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 outline-none min-w-[200px] shadow-sm appearance-none"
                         >
                            <option value="">Select a {entityType}...</option>
                            {entityType === 'Department' && uniqueDepts.map(d => <option key={d} value={d}>{d}</option>)}
                            {entityType === 'Block' && uniqueBlocks.map(b => <option key={b} value={b}>{b}</option>)}
                            {entityType === 'Office' && uniqueOffices.map(o => <option key={o} value={o}>{o}</option>)}
                         </select>
                         <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                   </div>
                </div>
              )}

              {/* Generate Button */}
              <div className="flex-1 lg:text-right w-full lg:w-auto mt-4 lg:mt-0">
                 <button 
                  onClick={handleGenerateReport}
                  disabled={isGenerating || (reportMode === 'specific' && !selectedEntity)}
                  className="w-full lg:w-auto px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                >
                  {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                  {isGenerating ? 'Generating Report...' : 'Generate Report'}
                </button>
              </div>
           </div>
        </div>

        {/* Report Output Area */}
        <div className="p-8 bg-slate-100 min-h-[500px] flex justify-center items-start" id="paper-view">
          {aiReport ? (
             <div className="w-full max-w-[210mm] animate-in slide-in-from-bottom-4 duration-500">
                {/* Print Control */}
                <div className="flex justify-end mb-4">
                  <button 
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 shadow-md transition-colors text-sm font-medium"
                  >
                    <Printer className="w-4 h-4" />
                    Print / Save as PDF
                  </button>
                </div>

                {/* "Paper" Container */}
                <div 
                  ref={reportRef}
                  className="bg-white shadow-xl shadow-slate-300/50 p-[15mm] md:p-[20mm] min-h-[297mm] text-slate-800"
                >
                  {/* Formal Header */}
                  <div className="logo-header flex items-center gap-6 border-b-4 border-blue-900 pb-6 mb-8">
                     {/* Placeholder Logo */}
                     <div className="logo-icon w-20 h-20 bg-blue-900 text-white flex items-center justify-center font-bold text-4xl rounded-full shadow-md flex-shrink-0">
                        V
                     </div>
                     
                     <div className="flex-1">
                        <h1 className="text-3xl font-extrabold text-blue-900 tracking-tight uppercase leading-none">Valley View University</h1>
                        <p className="text-sm font-bold text-slate-500 tracking-widest uppercase mt-1">Asset Intelligence Unit</p>
                        <p className="text-xs text-slate-400 italic mt-0.5">Excellence | Integrity | Service</p>
                     </div>

                     <div className="text-right hidden sm:block">
                        <h2 className="text-lg font-bold text-slate-800 uppercase tracking-tight">
                          {reportMode === 'overview' ? 'Structural Report' : `${entityType} Audit`}
                        </h2>
                        <div className="mt-1 text-xs text-slate-600 space-y-0.5">
                          <p><strong>Ref:</strong> {new Date().getTime().toString().slice(-6)}</p>
                          <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
                        </div>
                     </div>
                  </div>

                  {/* Content */}
                  {/* Applied grid line styles manually to prose table elements */}
                  <div className="prose prose-slate max-w-none 
                    prose-h1:text-xl prose-h1:font-bold prose-h1:text-blue-900 
                    prose-h2:text-lg prose-h2:font-bold prose-h2:text-slate-800 prose-h2:mt-6 
                    prose-p:text-justify prose-p:text-sm prose-li:text-sm 
                    prose-table:text-sm prose-table:w-full prose-table:border-collapse prose-table:border prose-table:border-slate-300 prose-table:table-fixed
                    prose-th:bg-slate-100 prose-th:p-2 prose-th:border prose-th:border-slate-300 prose-th:text-slate-700 prose-th:font-bold
                    prose-td:p-2 prose-td:border prose-td:border-slate-300
                    prose-tr:even:bg-slate-50
                  ">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{aiReport}</ReactMarkdown>
                  </div>

                  {/* Formal Footer */}
                  <div className="mt-16 pt-8 border-t border-slate-200 flex justify-between items-end">
                     <div className="text-xs text-slate-400">
                       <p>Generated by VVU Asset Management System</p>
                       <p>This document is confidential and intended for administrative use only.</p>
                     </div>
                     <div className="text-center">
                        <div className="h-10 border-b border-slate-300 w-32 mb-1"></div>
                        <p className="text-xs font-semibold text-slate-500 uppercase">Authorized Signature</p>
                     </div>
                  </div>
                </div>
             </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-white/50 w-full max-w-2xl">
              <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                 <FileText className="w-8 h-8 text-slate-300" />
              </div>
              <p className="font-medium text-slate-600">No report generated yet</p>
              <p className="text-sm mt-1">Select your criteria above and click Generate to see insights.</p>
            </div>
          )}
        </div>
      </div>

       {/* Location / Office Audit Table */}
       <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-500" />
              Master Office & Location List
            </h3>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Detailed Audit</span>
          </div>
          
          <div className="overflow-auto max-h-[400px] custom-scrollbar border border-slate-200 rounded-lg">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 bg-slate-50 uppercase sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 border-b border-slate-200">Location Name</th>
                  <th className="px-4 py-3 border-b border-slate-200">Block</th>
                  <th className="px-4 py-3 border-b border-slate-200">Dept</th>
                  <th className="px-4 py-3 border-b border-slate-200 text-right">Items</th>
                  <th className="px-4 py-3 border-b border-slate-200 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {locationData.map((loc) => (
                  <tr key={loc.name} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-700">{loc.name}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{loc.block}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{loc.dept}</td>
                    <td className="px-4 py-3 text-right font-mono text-slate-600">{loc.count}</td>
                    <td className="px-4 py-3 text-right font-mono text-slate-800 font-medium">
                      ${loc.value.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
    </div>
  );
};

export default Reports;
