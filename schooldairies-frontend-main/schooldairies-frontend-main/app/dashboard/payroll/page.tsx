"use client";

import { motion } from 'motion/react';
import { IndianRupee, Download, Users, TrendingUp, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useRoleAccess } from '@/lib/role-access';

const payrollData = [
  { month: 'Jan', amount: 48.2 },
  { month: 'Feb', amount: 49.1 },
  { month: 'Mar', amount: 48.8 },
  { month: 'Apr', amount: 50.2 },
  { month: 'May', amount: 51.0 },
  { month: 'Jun', amount: 51.4 },
];

const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const staffPayroll = [
  { id: 1, name: 'Meera Krishnamurthy', role: 'Senior Teacher', department: 'Mathematics', basic: 52000, hra: 15600, da: 10400, gross: 78000, deductions: 9360, net: 68640, status: 'paid' },
  { id: 2, name: 'Suresh Patel', role: 'Teacher', department: 'Physics', basic: 45000, hra: 13500, da: 9000, gross: 67500, deductions: 8100, net: 59400, status: 'paid' },
  { id: 3, name: 'Anita Desai', role: 'Senior Teacher', department: 'English', basic: 55000, hra: 16500, da: 11000, gross: 82500, deductions: 9900, net: 72600, status: 'paid' },
  { id: 4, name: 'Rajan Nair', role: 'Teacher', department: 'Chemistry', basic: 40000, hra: 12000, da: 8000, gross: 60000, deductions: 7200, net: 52800, status: 'pending' },
  { id: 5, name: 'Kavitha Sundaram', role: 'HOD', department: 'Biology', basic: 62000, hra: 18600, da: 12400, gross: 93000, deductions: 11160, net: 81840, status: 'paid' },
];

export default function PayrollPage() {
  const { role, isAdmin } = useRoleAccess();
  const canManage = isAdmin || role === 'hr_manager';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">HR & Payroll</h1>
          <p className="text-muted-foreground">{canManage ? 'May 2026 payroll — manage staff salaries' : 'May 2026 payroll overview'}</p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2"><Download className="size-4" />Export</Button>
            <Button className="gap-2"><IndianRupee className="size-4" />Process Payroll</Button>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total Staff', value: '89', sub: '82 active', icon: Users, bg: 'bg-teal-50', color: 'text-teal-600' },
          { label: 'Gross Payroll', value: '₹51.4L', sub: 'May 2026', icon: IndianRupee, bg: 'bg-emerald-50', color: 'text-emerald-600' },
          { label: 'Net Payroll', value: '₹45.2L', sub: 'After deductions', icon: TrendingUp, bg: 'bg-teal-50', color: 'text-teal-600' },
          { label: 'Pending', value: '4', sub: 'staff payments', icon: Calendar, bg: 'bg-orange-50', color: 'text-orange-600' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{s.label}</p>
                      <p className="text-2xl font-bold mt-1">{s.value}</p>
                      <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
                    </div>
                    <div className={`size-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                      <Icon className={`size-5 ${s.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Payroll Trend (₹ Lakhs)</CardTitle>
            <CardDescription>Monthly gross payroll over 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={payrollData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {payrollData.map((_, i) => <Cell key={`payroll-bar-${i}`} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Salary Breakdown</CardTitle>
            <CardDescription>Average salary components</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mt-2">
              {[
                { label: 'Basic Salary', value: '60%', amount: '₹30.8L', color: 'bg-teal-500' },
                { label: 'HRA', value: '18%', amount: '₹9.3L', color: 'bg-teal-500' },
                { label: 'Dearness Allowance', value: '12%', amount: '₹6.2L', color: 'bg-green-500' },
                { label: 'Other Allowances', value: '10%', amount: '₹5.1L', color: 'bg-orange-500' },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`size-2.5 rounded-full ${s.color}`} />
                      <span className="text-muted-foreground">{s.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground text-xs">{s.value}</span>
                      <span className="font-medium">{s.amount}</span>
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: s.value }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className={`h-full ${s.color} rounded-full`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Staff Payroll — May 2026</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/30">
                <tr>
                  {['Staff Member', 'Department', 'Basic', 'HRA', 'DA', 'Gross', 'Deductions', 'Net Pay', 'Status'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-muted-foreground font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {staffPayroll.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{s.role}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{s.department}</td>
                    <td className="px-4 py-3">₹{s.basic.toLocaleString()}</td>
                    <td className="px-4 py-3">₹{s.hra.toLocaleString()}</td>
                    <td className="px-4 py-3">₹{s.da.toLocaleString()}</td>
                    <td className="px-4 py-3 font-medium">₹{s.gross.toLocaleString()}</td>
                    <td className="px-4 py-3 text-red-600">-₹{s.deductions.toLocaleString()}</td>
                    <td className="px-4 py-3 font-bold text-green-600">₹{s.net.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <Badge variant={s.status === 'paid' ? 'default' : 'outline'}>
                        {s.status === 'paid' ? 'Paid' : 'Pending'}
                      </Badge>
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
