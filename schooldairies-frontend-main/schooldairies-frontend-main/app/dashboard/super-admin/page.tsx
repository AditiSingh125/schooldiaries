"use client";

import { motion } from 'motion/react';
import { Building2, Users, IndianRupee, TrendingUp, Globe, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area } from 'recharts';

const stats = [
  { title: 'Total Schools', value: '512', change: '+14 this month', icon: Building2, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'Total Students', value: '2,48,560', change: '+3.2% MoM', icon: Users, color: 'text-green-600', bg: 'bg-green-50' },
  { title: 'Monthly Revenue', value: '₹48.2L', change: '+12.4% MoM', icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { title: 'Platform Uptime', value: '99.97%', change: 'Last 30 days', icon: TrendingUp, color: 'text-teal-600', bg: 'bg-teal-50' },
];

const revenueData = [
  { month: 'Jan', revenue: 38.2 }, { month: 'Feb', revenue: 41.5 },
  { month: 'Mar', revenue: 43.1 }, { month: 'Apr', revenue: 44.8 },
  { month: 'May', revenue: 46.2 }, { month: 'Jun', revenue: 48.2 },
];

const planData = [
  { name: 'Enterprise', value: 210, color: '#6366f1' },
  { name: 'Growth', value: 180, color: '#3b82f6' },
  { name: 'Starter', value: 122, color: '#10b981' },
];

const regionData = [
  { region: 'Maharashtra', schools: 145 },
  { region: 'Delhi', schools: 98 },
  { region: 'Karnataka', schools: 82 },
  { region: 'Tamil Nadu', schools: 71 },
  { region: 'Gujarat', schools: 64 },
  { region: 'Others', schools: 52 },
];

const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function SuperAdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform-wide overview across all tenant schools</p>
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
            <CardTitle>Revenue Growth (₹ Lakhs)</CardTitle>
            <CardDescription>Monthly recurring revenue trend</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="saRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} fill="url(#saRevGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Plan Distribution</CardTitle>
            <CardDescription>Schools by subscription</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={planData} cx="50%" cy="45%" outerRadius={80} innerRadius={40} dataKey="value" paddingAngle={3}>
                  {planData.map((entry, index) => (
                    <Cell key={`plan-slice-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Schools by Region</CardTitle>
          <CardDescription>Geographic distribution of tenant schools</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={regionData} id="region-bar">
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="region" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
              <Bar dataKey="schools" name="Schools" radius={[6, 6, 0, 0]}>
                {regionData.map((_, i) => (
                  <Cell key={`region-bar-${i}`} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
