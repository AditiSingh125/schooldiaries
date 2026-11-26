'use client';

import { motion } from 'framer-motion';
import { IndianRupee, TrendingUp, AlertCircle, FileText, CheckCircle2, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const stats = [
  { title: 'Fees Collected (Month)', value: '₹14.8L', change: '92% of target', icon: CheckCircle2, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'Outstanding Dues', value: '₹2.4L', change: '42 student accounts', icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
  { title: 'Discounts Granted', value: '₹45,000', change: 'Sibling & scholarship', icon: IndianRupee, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'Payment Success Rate', value: '98.4%', change: 'Through UPI & Cards', icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

const collectionData = [
  { term: 'Term 1', collected: 16.2, target: 16.5 },
  { term: 'Term 2', collected: 14.8, target: 15.0 },
  { term: 'Term 3 (Active)', collected: 8.4, target: 16.0 },
];

const transactions = [
  { id: 'TXN001', student: 'Ananya Sharma', class: 'Class 10-A', amount: '₹16,000', date: 'June 3, 2026', method: 'UPI', status: 'success' },
  { id: 'TXN002', student: 'Ravi Kumar', class: 'Class 10-A', amount: '₹16,000', date: 'June 2, 2026', method: 'Card', status: 'success' },
  { id: 'TXN003', student: 'Vikram Nair', class: 'Class 9-B', amount: '₹12,500', date: 'May 28, 2026', method: 'Net Banking', status: 'success' },
  { id: 'TXN004', student: 'Aditya Rao', class: 'Class 10-B', amount: '₹16,000', date: 'May 25, 2026', method: 'Cash', status: 'success' },
  { id: 'TXN005', student: 'Sneha Patel', class: 'Class 8-A', amount: '₹12,500', date: 'May 20, 2026', method: 'Cheque', status: 'pending' },
];

export default function AccountantDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Accountant Dashboard</h1>
          <p className="text-muted-foreground">Manage school accounts, billing, and fee collections</p>
        </div>
        <Button className="gap-2">
          <FileText className="size-4" /> Collect Fee
        </Button>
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
            <CardTitle>Collections vs Targets (₹ Lakhs)</CardTitle>
            <CardDescription>Term-wise collection efficiency comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={collectionData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="term" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Bar dataKey="collected" fill="#0d9488" name="Collected" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" fill="#e2e8f0" name="Target" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fee Reminders Queue</CardTitle>
            <CardDescription>Overdue collection notifications ready</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 rounded-lg border text-sm">
              <div className="flex justify-between font-semibold mb-1">
                <span>Term 3 Tuition Overdue</span>
                <span className="text-amber-600">38 Parents</span>
              </div>
              <p className="text-xs text-muted-foreground mb-3">Tuition fees for Term 3 past due date.</p>
              <Button size="sm" className="w-full">Send WhatsApp Alerts</Button>
            </div>
            <div className="p-3 rounded-lg border text-sm">
              <div className="flex justify-between font-semibold mb-1">
                <span>Transport Term 2 Overdue</span>
                <span className="text-amber-600">4 Parents</span>
              </div>
              <p className="text-xs text-muted-foreground mb-3">Bus routing service dues pending.</p>
              <Button size="sm" variant="outline" className="w-full">Send Reminders</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Fee Transactions</CardTitle>
          <CardDescription>Real-time log of received payments</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/30">
                <tr>
                  {['Txn ID', 'Student', 'Class', 'Amount', 'Date', 'Method', 'Status'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-muted-foreground font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {transactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">{txn.id}</td>
                    <td className="px-4 py-3 font-medium">{txn.student}</td>
                    <td className="px-4 py-3 text-muted-foreground">{txn.class}</td>
                    <td className="px-4 py-3 font-semibold">{txn.amount}</td>
                    <td className="px-4 py-3 text-muted-foreground">{txn.date}</td>
                    <td className="px-4 py-3 text-xs">{txn.method}</td>
                    <td className="px-4 py-3">
                      <Badge variant={txn.status === 'success' ? 'default' : 'outline'}>
                        {txn.status}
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
