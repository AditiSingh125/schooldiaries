"use client";

import { motion } from 'motion/react';
import { Building2, Users, TrendingUp, Plus, Search, MoreVertical, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const schools = [
  { id: 1, name: 'Greenwood International School', city: 'Mumbai', students: 1248, teachers: 89, status: 'active', plan: 'Enterprise', revenue: '₹4.2L/mo' },
  { id: 2, name: 'Sunrise Academy', city: 'Delhi', students: 870, teachers: 62, status: 'active', plan: 'Growth', revenue: '₹2.1L/mo' },
  { id: 3, name: 'Delhi Public School - R.K. Puram', city: 'Delhi', students: 2100, teachers: 140, status: 'active', plan: 'Enterprise', revenue: '₹6.8L/mo' },
  { id: 4, name: 'Vidya Bharati High School', city: 'Pune', students: 540, teachers: 38, status: 'trial', plan: 'Starter', revenue: '₹0/mo' },
  { id: 5, name: 'St. Xavier\'s College School', city: 'Kolkata', students: 980, teachers: 71, status: 'active', plan: 'Growth', revenue: '₹2.4L/mo' },
  { id: 6, name: 'Kendriya Vidyalaya No. 1', city: 'Bangalore', students: 1540, teachers: 103, status: 'active', plan: 'Enterprise', revenue: '₹5.1L/mo' },
  { id: 7, name: 'Mount Carmel High School', city: 'Chennai', students: 720, teachers: 52, status: 'inactive', plan: 'Growth', revenue: '₹0/mo' },
  { id: 8, name: 'Ryan International School', city: 'Hyderabad', students: 1100, teachers: 80, status: 'active', plan: 'Enterprise', revenue: '₹3.6L/mo' },
];

const stats = [
  { label: 'Total Schools', value: '512', icon: Building2, color: 'text-teal-600', bg: 'bg-teal-50' },
  { label: 'Total Students', value: '2,48,560', icon: Users, color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'MRR', value: '₹48.2L', icon: TrendingUp, color: 'text-teal-600', bg: 'bg-teal-50' },
  { label: 'Active Schools', value: '489', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

export default function SchoolsPage() {
  const [search, setSearch] = useState('');
  const filtered = schools.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.city.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Schools</h1>
          <p className="text-muted-foreground">Manage all tenant schools across the platform</p>
        </div>
        <Button className="gap-2">
          <Plus className="size-4" />
          Add School
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{s.label}</p>
                      <p className="text-2xl font-bold mt-1">{s.value}</p>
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

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search schools..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <CardTitle className="ml-auto text-sm text-muted-foreground">{filtered.length} schools</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/30">
                <tr>
                  {['School Name', 'City', 'Students', 'Teachers', 'Plan', 'Revenue', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-muted-foreground font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((school) => (
                  <tr key={school.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {school.name.charAt(0)}
                        </div>
                        <span className="font-medium">{school.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{school.city}</td>
                    <td className="px-4 py-3">{school.students.toLocaleString()}</td>
                    <td className="px-4 py-3">{school.teachers}</td>
                    <td className="px-4 py-3">
                      <Badge variant={school.plan === 'Enterprise' ? 'default' : school.plan === 'Growth' ? 'secondary' : 'outline'}>
                        {school.plan}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-medium">{school.revenue}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        school.status === 'active' ? 'bg-green-100 text-green-700' :
                        school.status === 'trial' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        <span className={`size-1.5 rounded-full ${school.status === 'active' ? 'bg-green-500' : school.status === 'trial' ? 'bg-yellow-500' : 'bg-red-500'}`} />
                        {school.status.charAt(0).toUpperCase() + school.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button className="p-1 hover:bg-muted rounded">
                        <MoreVertical className="size-4 text-muted-foreground" />
                      </button>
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
