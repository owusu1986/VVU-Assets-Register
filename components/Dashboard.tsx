
import React, { useMemo } from 'react';
import { Asset, AssetStatus, ViewState, StaffMember } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, TooltipProps } from 'recharts';
import { DollarSign, Package, AlertTriangle, TrendingUp, Plus, Users, Building2, FileBarChart, MapPin, ArrowRightLeft, Download, Grid } from 'lucide-react';
import { STATUS_COLORS } from '../constants';

interface DashboardProps {
  assets: Asset[];
  blocks: string[];
  departments: string[];
  offices: string[];
  staff: StaffMember[];
  onNavigate?: (view: ViewState) => void;
  onOpenAddModal?: () => void;
}

const KPICard: React.FC<{ title: string; value: string; icon: React.ReactNode; trend?: string; color: string }> = ({ title, value, icon, trend, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      {trend && <p className="text-xs text-green-600 mt-2 font-medium">{trend}</p>}
    </div>
    <div className={`p-3 rounded-lg ${color} bg-opacity-10 text-opacity-100`}>
      {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: `w-6 h-6 ${color.replace('bg-', 'text-')}` })}
    </div>
  </div>
);

const EntitySummaryCard: React.FC<{ title: string; count: number; icon: React.ReactNode; color: string; onExport: () => void }> = ({ title, count, icon, color, onExport }) => (
  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-blue-300 transition-colors">
    <div className="flex items-center gap-4">
      <div className={`p-3 rounded-lg ${color} bg-opacity-10 text-opacity-100`}>
         {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: `w-5 h-5 ${color.replace('bg-', 'text-')}` })}
      </div>
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
        <p className="text-xl font-bold text-slate-800">{count}</p>
      </div>
    </div>
    <button 
      onClick={onExport}
      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
      title={`Export ${title} List`}
    >
      <Download className="w-5 h-5" />
    </button>
  </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-slate-200 shadow-lg rounded-lg text-sm">
        <p className="font-semibold text-slate-900">{label}</p>
        <p className="text-blue-600">
          {payload[0].name === 'Value' ? `$${payload[0].value?.toLocaleString()}` : payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

const Dashboard: React.FC<DashboardProps> = ({ assets, blocks, departments, offices, staff, onNavigate, onOpenAddModal }) => {
  // Calculations
  const totalValue = useMemo(() => assets.reduce((sum, a) => sum + a.cost, 0), [assets]);
  const totalAssets = assets.length;
  const maintenanceCount = assets.filter(a => a.status === AssetStatus.MAINTENANCE || a.condition === 'Poor' || a.condition === 'Critical').length;
  
  // Chart Data Preparation
  const statusData = useMemo(() => {
    const counts = assets.reduce((acc, curr) => {
      acc[curr.status] = (acc[curr.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [assets]);

  const departmentValueData = useMemo(() => {
    const values = assets.reduce((acc, curr) => {
      acc[curr.department] = (acc[curr.department] || 0) + curr.cost;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(values)
      .map(([name, value]) => ({ name: name.split(' ')[0], value })) // Shorten name for chart
      .sort((a, b) => (b.value as number) - (a.value as number));
  }, [assets]);

  // Export Handlers
  const downloadCSV = (filename: string, rows: string[][]) => {
    const csvContent = rows.map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportBlocks = () => {
    const header = ["Block Name"];
    const data = blocks.map(b => [`"${b}"`]);
    downloadCSV("VVU_Blocks.csv", [header, ...data]);
  };

  const handleExportDepartments = () => {
    const header = ["Department Name"];
    const data = departments.map(d => [`"${d}"`]);
    downloadCSV("VVU_Departments.csv", [header, ...data]);
  };

  const handleExportOffices = () => {
    const header = ["Office Name"];
    const data = offices.map(o => [`"${o}"`]);
    downloadCSV("VVU_Offices.csv", [header, ...data]);
  };

  const handleExportStaff = () => {
    const header = ["ID", "Name", "Role", "Department", "Email", "Status", "Date Joined", "Date Exit"];
    const data = staff.map(s => [
      `"${s.id}"`, 
      `"${s.name}"`, 
      `"${s.role}"`, 
      `"${s.department}"`, 
      `"${s.email}"`, 
      `"${s.status}"`,
      `"${s.dateJoined || ''}"`,
      `"${s.dateExit || ''}"`
    ]);
    downloadCSV("VVU_Staff.csv", [header, ...data]);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Quick Actions Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center gap-4">
        <h3 className="text-sm font-semibold text-slate-500 mr-2 uppercase tracking-wide">Quick Actions</h3>
        
        <button 
          onClick={onOpenAddModal}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Asset
        </button>

        <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

        <button 
          onClick={() => onNavigate?.('handover')}
          className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-100 transition-colors border border-indigo-200"
        >
          <ArrowRightLeft className="w-4 h-4" />
          Handover / Move
        </button>

        <button 
          onClick={() => onNavigate?.('staff')}
          className="flex items-center gap-2 bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors border border-slate-200"
        >
          <Users className="w-4 h-4 text-blue-500" />
          Staff
        </button>

        <button 
          onClick={() => onNavigate?.('departments')}
          className="flex items-center gap-2 bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors border border-slate-200"
        >
          <Building2 className="w-4 h-4 text-purple-500" />
          Departments
        </button>
        
        <button 
          onClick={() => onNavigate?.('offices')}
          className="flex items-center gap-2 bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors border border-slate-200"
        >
          <MapPin className="w-4 h-4 text-emerald-500" />
          Offices
        </button>

        <button 
          onClick={() => onNavigate?.('reports')}
          className="flex items-center gap-2 bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors border border-slate-200"
        >
          <FileBarChart className="w-4 h-4 text-orange-500" />
          Reports
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          title="Total Asset Value" 
          value={`$${totalValue.toLocaleString()}`} 
          icon={<DollarSign />} 
          trend="+12% vs last year"
          color="bg-blue-600 text-blue-600"
        />
        <KPICard 
          title="Total Assets" 
          value={totalAssets.toString()} 
          icon={<Package />} 
          color="bg-indigo-600 text-indigo-600"
        />
        <KPICard 
          title="Maintenance Required" 
          value={maintenanceCount.toString()} 
          icon={<AlertTriangle />} 
          trend="Action needed"
          color="bg-amber-500 text-amber-500"
        />
        <KPICard 
          title="Avg Asset Cost" 
          value={`$${Math.round(totalValue / totalAssets || 0).toLocaleString()}`} 
          icon={<TrendingUp />} 
          color="bg-emerald-600 text-emerald-600"
        />
      </div>

      {/* Entity Summaries */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <EntitySummaryCard 
          title="Blocks" 
          count={blocks.length} 
          icon={<Grid />} 
          color="bg-slate-600 text-slate-600"
          onExport={handleExportBlocks}
        />
        <EntitySummaryCard 
          title="Departments" 
          count={departments.length} 
          icon={<Building2 />} 
          color="bg-purple-600 text-purple-600"
          onExport={handleExportDepartments}
        />
        <EntitySummaryCard 
          title="Offices" 
          count={offices.length} 
          icon={<MapPin />} 
          color="bg-emerald-600 text-emerald-600"
          onExport={handleExportOffices}
        />
        <EntitySummaryCard 
          title="Staff Members" 
          count={staff.length} 
          icon={<Users />} 
          color="bg-blue-600 text-blue-600"
          onExport={handleExportStaff}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Asset Status Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name as AssetStatus] || '#cbd5e1'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-4 flex-wrap">
            {statusData.map((entry) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: STATUS_COLORS[entry.name as AssetStatus] || '#cbd5e1' }} />
                <span className="text-xs text-slate-600 font-medium">{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>

        {/* Department Value */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Asset Value by Department</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentValueData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(value) => `$${value/1000}k`} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
