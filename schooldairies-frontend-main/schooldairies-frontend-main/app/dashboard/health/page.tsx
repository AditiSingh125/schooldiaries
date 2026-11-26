"use client";

import { motion } from 'motion/react';
import { HeartPulse, AlertCircle, Plus, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { useRoleAccess } from '@/lib/role-access';

const healthRecords = [
  { id: 1, name: 'Arjun Mehta', class: '10-A', bloodGroup: 'B+', allergies: 'Peanuts', conditions: 'None', lastCheckup: 'May 15, 2026', status: 'healthy' },
  { id: 2, name: 'Priya Sharma', class: '9-B', bloodGroup: 'O+', allergies: 'None', conditions: 'Asthma (mild)', lastCheckup: 'Apr 20, 2026', status: 'monitored' },
  { id: 3, name: 'Rohan Verma', class: '8-A', bloodGroup: 'A+', allergies: 'Dust', conditions: 'None', lastCheckup: 'May 28, 2026', status: 'healthy' },
  { id: 4, name: 'Ananya Patel', class: '11-A', bloodGroup: 'AB-', allergies: 'Penicillin', conditions: 'Diabetes Type 1', lastCheckup: 'Jun 1, 2026', status: 'monitored' },
  { id: 5, name: 'Karan Singh', class: '7-C', bloodGroup: 'B-', allergies: 'None', conditions: 'None', lastCheckup: 'Apr 10, 2026', status: 'healthy' },
];

const incidents = [
  { id: 1, student: 'Rohan Verma', class: '8-A', issue: 'Minor cut on right hand', treatment: 'First aid applied', time: 'Today, 10:30 AM', severity: 'low' },
  { id: 2, student: 'Priya Sharma', class: '9-B', issue: 'Asthma attack', treatment: 'Inhaler administered, parents notified', time: 'Yesterday, 2:15 PM', severity: 'high' },
  { id: 3, student: 'Ananya Patel', class: '11-A', issue: 'Low blood sugar', treatment: 'Glucose given, resting in sick room', time: 'Jun 1, 11:00 AM', severity: 'medium' },
];

export default function HealthPage() {
  const [search, setSearch] = useState('');
  const { role, isAdmin } = useRoleAccess();
  const canManage = isAdmin || role === 'medical_officer';
  const filtered = healthRecords.filter(r => r.name.toLowerCase().includes(search.toLowerCase()) || r.class.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Health Records</h1>
          <p className="text-muted-foreground">{canManage ? 'Student medical records and health incidents' : 'View student health information'}</p>
        </div>
        {canManage && (
          <Button className="gap-2">
            <Plus className="size-4" />
            Add Record
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total Records', value: '1,248', bg: 'bg-teal-50', color: 'text-teal-600' },
          { label: 'Under Monitoring', value: '24', bg: 'bg-yellow-50', color: 'text-yellow-600' },
          { label: 'Incidents This Month', value: '7', bg: 'bg-orange-50', color: 'text-orange-600' },
          { label: 'Vaccinations Due', value: '12', bg: 'bg-red-50', color: 'text-red-600' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="size-4 text-red-500" />
              Recent Incidents
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {incidents.map((inc) => (
              <div key={inc.id} className="p-3 rounded-lg border">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-sm">{inc.student} <span className="text-muted-foreground">({inc.class})</span></p>
                  <Badge variant={inc.severity === 'high' ? 'destructive' : inc.severity === 'medium' ? 'outline' : 'secondary'}>
                    {inc.severity.charAt(0).toUpperCase() + inc.severity.slice(1)}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{inc.issue}</p>
                <p className="text-xs text-green-600 mt-1">{inc.treatment}</p>
                <p className="text-xs text-muted-foreground mt-1">{inc.time}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <CardTitle>Health Records</CardTitle>
              <div className="relative ml-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-8 text-sm w-40" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {filtered.map((r) => (
              <div key={r.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/20 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="size-8 rounded-lg bg-gradient-to-br from-red-400 to-pink-500 flex items-center justify-center">
                    <HeartPulse className="size-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.class} • {r.bloodGroup} • Last: {r.lastCheckup}</p>
                    {r.conditions !== 'None' && <p className="text-xs text-orange-600">{r.conditions}</p>}
                    {r.allergies !== 'None' && <p className="text-xs text-red-600">⚠ Allergic to {r.allergies}</p>}
                  </div>
                </div>
                <Badge variant={r.status === 'healthy' ? 'secondary' : 'outline'}>
                  {r.status === 'healthy' ? 'Healthy' : 'Monitored'}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
