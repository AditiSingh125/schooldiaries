"use client";

import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TrendingUp, Users, Building2, IndianRupee } from 'lucide-react';

const revenueData = [
  { month: 'Jan', revenue: 38.2, schools: 480 },
  { month: 'Feb', revenue: 41.5, schools: 488 },
  { month: 'Mar', revenue: 43.1, schools: 495 },
  { month: 'Apr', revenue: 44.8, schools: 500 },
  { month: 'May', revenue: 46.2, schools: 505 },
  { month: 'Jun', revenue: 48.2, schools: 512 },
];

const planDistribution = [
  { name: 'Enterprise', value: 210, color: '#6366f1' },
  { name: 'Growth', value: 180, color: '#3b82f6' },
  { name: 'Starter', value: 122, color: '#10b981' },
];

const studentGrowth = [
  { month: 'Jan', students: 220000 },
  { month: 'Feb', students: 228000 },
  { month: 'Mar', students: 235000 },
  { month: 'Apr', students: 240000 },
  { month: 'May', students: 244000 },
  { month: 'Jun', students: 248560 },
];

const moduleUsage = [
  { module: 'Attendance', usage: 96 },
  { module: 'Fees', usage: 89 },
  { module: 'Exams', usage: 82 },
  { module: 'Timetable', usage: 78 },
  { module: 'Library', usage: 65 },
  { module: 'Transport', usage: 58 },
  { module: 'Health', usage: 44 },
  { module: 'Payroll', usage: 72 },
];

const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];

const kpis = [
  { label: 'MRR Growth', value: '+12.4%', sub: 'vs last month', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Active Schools', value: '489', sub: '23 trials', icon: Building2, color: 'text-teal-600', bg: 'bg-teal-50' },
  { label: 'Total Students', value: '2.48L', sub: '+3.2% MoM', icon: Users, color: 'text-teal-600', bg: 'bg-teal-50' },
  { label: 'Avg Revenue/School', value: '₹94K', sub: 'per month', icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Platform Analytics</h1>
        <p className="text-muted-foreground">Real-time insights across all tenant schools</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {kpis.map((k, i) => {
          const Icon = k.icon;
          return (
            <motion.div key={k.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{k.label}</p>
                      <p className="text-2xl font-bold mt-1">{k.value}</p>
                      <p className="text-xs text-muted-foreground mt-1">{k.sub}</p>
                    </div>
                    <div className={`size-10 rounded-xl ${k.bg} flex items-center justify-center`}>
                      <Icon className={`size-5 ${k.color}`} />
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
            <CardTitle>Monthly Revenue (₹ Lakhs)</CardTitle>
            <CardDescription>Platform MRR trend over 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Plan Distribution</CardTitle>
            <CardDescription>Schools by subscription plan</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={planDistribution} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" paddingAngle={4} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {planDistribution.map((entry, index) => (
                    <Cell key={`analytics-plan-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Student Growth</CardTitle>
            <CardDescription>Total students across platform</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={studentGrowth}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(v: number) => v.toLocaleString()} />
                <Line type="monotone" dataKey="students" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Module Usage %</CardTitle>
            <CardDescription>Adoption rate across all active schools</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={moduleUsage} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" domain={[0, 100]} className="text-xs" tickFormatter={(v) => `${v}%`} />
                <YAxis dataKey="module" type="category" className="text-xs" width={70} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(v: number) => `${v}%`} />
                <Bar dataKey="usage" radius={[0, 6, 6, 0]}>
                  {moduleUsage.map((_, i) => (
                    <Cell key={`module-bar-${i}`} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
