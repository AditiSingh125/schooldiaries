"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { IndianRupee, TrendingUp, AlertCircle, Download, Search, CheckCircle2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useRoleAccess } from '@/lib/role-access';

const feeRecords = [
  { id: 1, name: 'Ananya Sharma',  class: 'Class 10-A', total: 48000, paid: 48000, status: 'paid',    lastDate: '2026-05-10' },
  { id: 2, name: 'Ravi Kumar',     class: 'Class 10-B', total: 48000, paid: 24000, status: 'partial',  lastDate: '2026-04-15' },
  { id: 3, name: 'Priya Singh',    class: 'Class 9-A',  total: 45000, paid: 0,     status: 'unpaid',   lastDate: '-'          },
  { id: 4, name: 'Amit Patel',     class: 'Class 9-B',  total: 45000, paid: 45000, status: 'paid',    lastDate: '2026-05-22' },
  { id: 5, name: 'Sunita Mehta',   class: 'Class 8-A',  total: 42000, paid: 21000, status: 'partial',  lastDate: '2026-03-30' },
  { id: 6, name: 'Deepak Joshi',   class: 'Class 10-C', total: 48000, paid: 48000, status: 'paid',    lastDate: '2026-05-05' },
  { id: 7, name: 'Neha Gupta',     class: 'Class 7-A',  total: 40000, paid: 0,     status: 'unpaid',   lastDate: '-'          },
  { id: 8, name: 'Kiran Verma',    class: 'Class 10-A', total: 48000, paid: 48000, status: 'paid',    lastDate: '2026-05-18' },
  { id: 9, name: 'Mohit Sharma',   class: 'Class 9-A',  total: 45000, paid: 30000, status: 'partial',  lastDate: '2026-04-28' },
  { id: 10, name: 'Anjali Reddy',  class: 'Class 8-B',  total: 42000, paid: 42000, status: 'paid',    lastDate: '2026-05-01' },
];

const feeHeads = [
  { name: 'Tuition Fee',  collected: 1820000, total: 2000000 },
  { name: 'Transport',    collected:  380000, total:  420000  },
  { name: 'Lab Fee',      collected:  145000, total:  160000  },
  { name: 'Library Fee',  collected:   92000, total:  100000  },
  { name: 'Hostel',       collected:  560000, total:  600000  },
];

const fmt = (n: number) => `₹${(n/1000).toFixed(0)}K`;

export default function FeesPage() {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');
  const { role, isAdmin, isStudent, isParent, can } = useRoleAccess();

  const canManage = can('manage', 'fee') || isAdmin;
  const canExport = isAdmin || role === 'accountant';
  const isPersonal = isStudent || isParent;

  // Students/parents see only their own fee record
  const visibleRecords = isPersonal ? [feeRecords[0]] : feeRecords;

  const totalBilled    = visibleRecords.reduce((s, r) => s + r.total, 0);
  const totalCollected = visibleRecords.reduce((s, r) => s + r.paid, 0);
  const outstanding    = totalBilled - totalCollected;
  const rate           = ((totalCollected / totalBilled) * 100).toFixed(1);

  const filtered = visibleRecords.filter(r =>
    (filterStatus === 'all' || r.status === filterStatus) &&
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = (s: string) =>
    s === 'paid' ? 'default' : s === 'partial' ? 'secondary' : 'destructive';

  const pageTitle = isPersonal ? 'My Fees' : 'Fee Management';
  const pageDesc = isPersonal ? 'Your fee payment status' : 'Academic Year 2025–26';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{pageTitle}</h1>
          <p className="text-muted-foreground">{pageDesc}</p>
        </div>
        {canExport && (
          <Button variant="outline" size="sm">
            <Download className="size-4 mr-2" /> Export
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: isPersonal ? 'Total Fee' : 'Total Billed', value: fmt(totalBilled), sub: isPersonal ? 'This year' : 'This academic year', icon: IndianRupee, color: 'text-teal-600' },
          { label: isPersonal ? 'Paid' : 'Collected', value: fmt(totalCollected), sub: `${rate}% ${isPersonal ? 'paid' : 'collection rate'}`, icon: CheckCircle2, color: 'text-emerald-600' },
          { label: isPersonal ? 'Balance' : 'Outstanding', value: fmt(outstanding), sub: isPersonal ? 'Remaining to pay' : 'Pending from students', icon: AlertCircle, color: 'text-red-500' },
          { label: isPersonal ? 'Payment Rate' : 'Collection Rate', value: `${rate}%`, sub: isPersonal ? 'Your payment progress' : 'vs 88% last year', icon: TrendingUp, color: 'text-teal-600' },
        ].map(s => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{s.label}</CardTitle>
              <s.icon className={`size-4 ${s.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{s.value}</div>
              <p className="text-xs text-muted-foreground">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Fee heads breakdown — admin/accountant only */}
      {canManage && (
        <Card>
          <CardHeader>
            <CardTitle>Fee Heads Collection</CardTitle>
            <CardDescription>Breakup by fee category</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {feeHeads.map(h => {
              const pct = Math.round((h.collected / h.total) * 100);
              return (
                <div key={h.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{h.name}</span>
                    <span className="text-muted-foreground">{fmt(h.collected)} / {fmt(h.total)} ({pct}%)</span>
                  </div>
                  <Progress value={pct} className="h-2" />
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>{isPersonal ? 'Fee Details' : 'Fee Records'}</CardTitle>
              <CardDescription>{isPersonal ? 'Your payment history' : 'Student-wise fee status'}</CardDescription>
            </div>
            {!isPersonal && (
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
                    className="pl-9 pr-4 py-2 text-sm border rounded-lg bg-background outline-none focus:ring-2 focus:ring-primary/20 w-44" />
                </div>
                {['all', 'paid', 'partial', 'unpaid'].map(s => (
                  <Button key={s} size="sm" variant={filterStatus === s ? 'default' : 'outline'}
                    onClick={() => setFilterStatus(s)} className="capitalize">{s}</Button>
                ))}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  {!isPersonal && <th className="text-left py-3 px-4 font-semibold">Student</th>}
                  {!isPersonal && <th className="text-left py-3 px-4 font-semibold">Class</th>}
                  <th className="text-right py-3 px-4 font-semibold">Total</th>
                  <th className="text-right py-3 px-4 font-semibold">Paid</th>
                  <th className="text-right py-3 px-4 font-semibold">Balance</th>
                  <th className="text-center py-3 px-4 font-semibold">Status</th>
                  <th className="text-right py-3 px-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id} className="border-b hover:bg-muted/40 transition-colors">
                    {!isPersonal && <td className="py-3 px-4 font-medium">{r.name}</td>}
                    {!isPersonal && <td className="py-3 px-4 text-muted-foreground">{r.class}</td>}
                    <td className="py-3 px-4 text-right">₹{r.total.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right text-emerald-600">₹{r.paid.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right text-red-500">₹{(r.total - r.paid).toLocaleString()}</td>
                    <td className="py-3 px-4 text-center">
                      <Badge variant={statusColor(r.status)} className="capitalize">{r.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {r.status === 'paid' ? (
                        <Button size="sm" variant="outline">Receipt</Button>
                      ) : isParent ? (
                        <Button size="sm">Pay Now</Button>
                      ) : canManage ? (
                        <Button size="sm" variant="outline">Collect</Button>
                      ) : (
                        <Button size="sm" variant="outline">Receipt</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
