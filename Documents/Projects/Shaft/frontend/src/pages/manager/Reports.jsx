import { useEffect, useState, useCallback } from 'react';
import { getDailyReports, getWeeklyReports } from '../../api/reports';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { Calendar, Download, Filter } from 'lucide-react';

export default function ManagerReports() {
  const [tab, setTab] = useState('daily');
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
  const [daily, setDaily] = useState([]);
  const [weekly, setWeekly] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    const params = { from, to };
    if (tab === 'daily') {
      getDailyReports(params).then(setDaily).finally(() => setLoading(false));
    } else {
      getWeeklyReports(params).then(setWeekly).finally(() => setLoading(false));
    }
  }, [from, to, tab]);

  useEffect(() => {
    load();
  }, [load]);

  const reportData = tab === 'daily' ? daily : weekly;

  const totals = reportData.reduce(
    (acc, r) => ({
      registered: acc.registered + (r.registered || 0),
      delivered: acc.delivered + (r.delivered || 0),
      issues: acc.issues + (r.issues || 0),
    }),
    { registered: 0, delivered: 0, issues: 0 }
  );

  const maxVal = Math.max(...reportData.map(r => Math.max(r.registered || 0, r.delivered || 0, r.issues || 0)), 5);
  const getH = (val) => `${Math.max(5, (val / maxVal) * 100)}%`;

  const handlePrint = () => window.print();

  const exportCSV = () => {
    if (!reportData.length) return;
    const headers = tab === 'daily' 
      ? ['Date', 'Branch', 'Registered', 'Delivered', 'Issues']
      : ['Branch', 'Registered', 'Delivered', 'Issues'];
    const rows = reportData.map(r => tab === 'daily' 
      ? [r.date, r.branch_name, r.registered, r.delivered, r.issues]
      : [r.branch_name, r.registered, r.delivered, r.issues]
    );
    const csv = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `shaft_report_${tab}_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Analytics"
        title="Operations reports"
        subtitle="Detailed breakdown of registration, delivery, and issue volume."
        action={
          <div className="flex gap-2 no-print">
            <Button variant="secondary" className="gap-2" onClick={exportCSV}>
              <Download size={16} /> Export CSV
            </Button>
            <Button className="gap-2" onClick={handlePrint}>
              <Calendar size={16} /> Print PDF
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
        <Card className="!p-4 bg-blue-50/50 border-blue-100 flex flex-col justify-between">
           <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 mb-1">Total Registered</p>
           <p className="text-2xl sm:text-3xl font-display font-black text-navy">{totals.registered}</p>
        </Card>
        <Card className="!p-4 bg-emerald-50/50 border-emerald-100 flex flex-col justify-between">
           <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 mb-1">Total Delivered</p>
           <p className="text-2xl sm:text-3xl font-display font-black text-navy">{totals.delivered}</p>
        </Card>
        <Card className="!p-4 bg-red-50/50 border-red-100 flex flex-col justify-between">
           <p className="text-[10px] font-bold uppercase tracking-wider text-red-600 mb-1">Total Issues</p>
           <p className="text-2xl sm:text-3xl font-display font-black text-navy">{totals.issues}</p>
        </Card>
      </div>

      <div className="flex flex-col gap-6 xl:flex-row">
        <div className="w-full xl:w-72 space-y-6 no-print shrink-0">
          <Card title="Report type" className="!p-4">
             <div className="flex flex-row xl:flex-col gap-2">
                <button onClick={() => setTab('daily')} className={`flex-1 flex items-center justify-between rounded-xl px-4 py-3 text-xs sm:text-sm font-bold transition-all ${tab === 'daily' ? 'bg-accent text-white shadow-lg' : 'text-text-secondary bg-slate-50'}`}>Daily</button>
                <button onClick={() => setTab('weekly')} className={`flex-1 flex items-center justify-between rounded-xl px-4 py-3 text-xs sm:text-sm font-bold transition-all ${tab === 'weekly' ? 'bg-accent text-white shadow-lg' : 'text-text-secondary bg-slate-50'}`}>Weekly</button>
             </div>
          </Card>
          <Card title="Date filters" className="!p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
              <Input type="date" label="Start Date" value={from} onChange={(e) => setFrom(e.target.value)} />
              <Input type="date" label="End Date" value={to} onChange={(e) => setTo(e.target.value)} />
              <Button className="w-full" onClick={load}><Filter size={14} className="mr-2" /> Apply Filters</Button>
            </div>
          </Card>
        </div>

        <div className="flex-1 min-w-0 space-y-6">
          {loading ? <SkeletonCard /> : reportData.length > 0 && (
            <Card title="Volume Trends" className="no-print overflow-visible">
               <div className="h-64 w-full flex items-end justify-between gap-1 sm:gap-2 px-1 sm:px-4 pt-8 pb-4 border-b border-border-subtle mb-4">
                  {reportData.slice(-14).map((r, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center group relative h-full min-w-[24px]">
                       <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-20 bg-navy text-white text-[10px] p-2 rounded shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                          {tab === 'daily' ? r.date : r.branch_name}<br/>Reg: {r.registered} | Del: {r.delivered} | Iss: {r.issues}
                       </div>
                       <div className="w-full h-full flex items-end justify-center gap-0.5 sm:gap-1">
                          <div className="bg-accent/40 rounded-t-sm w-1/3 transition-all group-hover:bg-accent" style={{ height: getH(r.registered) }} />
                          <div className="bg-emerald-500/40 rounded-t-sm w-1/3 transition-all group-hover:bg-emerald-500" style={{ height: getH(r.delivered) }} />
                          <div className="bg-red-500/40 rounded-t-sm w-1/3 transition-all group-hover:bg-red-500" style={{ height: getH(r.issues) }} />
                       </div>
                    </div>
                  ))}
               </div>
            </Card>
          )}
          <Card title={tab === 'daily' ? 'Operational history' : 'Weekly performance'} padding={false}>
            <div className="overflow-x-auto">
              <table className="table-premium w-full min-w-[500px] text-sm">
                <thead>
                  <tr className="bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                    {tab === 'daily' && <th className="px-6 py-4 text-left">Log Date</th>}
                    <th className="px-6 py-4 text-left">Branch</th>
                    <th className="px-6 py-4 text-right">Registered</th>
                    <th className="px-6 py-4 text-right">Delivered</th>
                    <th className="px-6 py-4 text-right">Issues</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {reportData.map((r, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/30 transition-colors">
                      {tab === 'daily' && <td className="px-6 py-4 font-mono font-medium text-text-secondary"><div className="flex items-center gap-2"><Calendar size={14} />{r.date}</div></td>}
                      <td className="px-6 py-4 font-bold text-navy">{r.branch_name}</td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-accent">{r.registered}</td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-emerald-600">{r.delivered}</td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-red-500">{r.issues}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}