'use client';

import { motion } from 'framer-motion';
import { Building2, Users, IndianRupee, TrendingUp, CheckCircle, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const stats = [
  { title: 'Total Branches', value: '12', change: '+2 since Jan', icon: Building2, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'Total Students', value: '14,820', change: '+5.4% Year-over-Year', icon: Users, color: 'text-green-600', bg: 'bg-green-50' },
  { title: 'Chain MRR', value: '₹24.8L', change: '+8.2% MoM', icon: IndianRupee, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'Platform Status', value: '99.98% Uptime', change: 'All systems operational', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

const revenueData = [
  { month: 'Jan', revenue: 18.2 },
  { month: 'Feb', revenue: 19.5 },
  { month: 'Mar', revenue: 21.1 },
  { month: 'Apr', revenue: 22.8 },
  { month: 'May', revenue: 23.9 },
  { month: 'Jun', revenue: 24.8 },
];

const branchData = [
  { name: 'Greenwood Int. School', city: 'Mumbai', students: 1248, fees: '95%', status: 'active' },
  { name: 'Sunrise Academy', city: 'Delhi', students: 870, fees: '92%', status: 'active' },
  { name: 'Vidya Bharati High School', city: 'Pune', students: 540, fees: '88%', status: 'active' },
  { name: 'St. Xavier\'s School', city: 'Kolkata', students: 980, fees: '91%', status: 'active' },
  { name: 'Mount Carmel School', city: 'Chennai', students: 720, fees: '76%', status: 'warning' },
];

export default function SchoolChainDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">School Chain Admin Dashboard</h1>
        <p className="text-muted-foreground">Unified operations overview across all regional branches</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{s.title}</CardTitle>
                  <div className={`size-9 rounded-xl ${s.bg} flex items-center justify-center`}>
                    <Icon className={`size-4 ${s.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{s.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">{s.change}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Unified Revenue Growth (₹ Lakhs)</CardTitle>
            <CardDescription>Aggregate monthly collection trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="scRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="revenue" stroke="#0d9488" strokeWidth={2.5} fill="url(#scRevGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Security</CardTitle>
            <CardDescription>Platform safety audit status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg border">
              <Shield className="size-8 text-teal-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-sm">Data Encryption</p>
                <p className="text-xs text-muted-foreground">AES-256 active on all nodes</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border">
              <CheckCircle className="size-8 text-emerald-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-sm">90-Day Backups</p>
                <p className="text-xs text-muted-foreground">Successfully archived today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Branch Status Matrix</CardTitle>
          <CardDescription>Performance tracking across active school campuses</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/30">
                <tr>
                  {['School Name', 'City', 'Students', 'Fee Collection Rate', 'Status'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-muted-foreground font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {branchData.map((branch) => (
                  <tr key={branch.name} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-medium">{branch.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{branch.city}</td>
                    <td className="px-4 py-3">{branch.students.toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold">{branch.fees}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        branch.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        <span className={`size-1.5 rounded-full ${branch.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                        {branch.status.charAt(0).toUpperCase() + branch.status.slice(1)}
                      </span>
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
