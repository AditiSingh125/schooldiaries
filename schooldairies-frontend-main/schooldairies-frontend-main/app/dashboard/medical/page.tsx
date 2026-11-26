'use client';

import { motion } from 'framer-motion';
import { HeartPulse, Users, ClipboardCheck, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const stats = [
  { title: 'Checkups Today', value: '14', change: '8 routine · 6 complains', icon: ClipboardCheck, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'Active Health Alerts', value: '2', change: 'Asthma alert in 10-A', icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50' },
  { title: 'Medical Records Logs', value: '1,248', change: '99% student profiles complete', icon: HeartPulse, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'Medicines Inventory', value: '94%', change: 'Stock levels healthy', icon: Users, color: 'text-green-600', bg: 'bg-green-50' },
];

const checkups = [
  { id: 1, student: 'Ananya Sharma', class: 'Class 10-A', complaint: 'Mild headache', vitals: 'Temp: 98.6°F · BP: Normal', action: 'Rested for 30 mins, given paracetamol', status: 'resolved' },
  { id: 2, student: 'Ravi Kumar', class: 'Class 10-A', complaint: 'Scrap knee during PE', vitals: 'Heart rate: Normal', action: 'Wound cleaned and bandaged', status: 'resolved' },
  { id: 3, student: 'Sneha Patel', class: 'Class 8-A', complaint: 'Asthma breathing issue', vitals: 'SpO2: 96% · Inhaler used', action: 'Parents contacted, resting in sick bay', status: 'under_observation' },
  { id: 4, student: 'Arjun Reddy', class: 'Class 9-B', complaint: 'Stomach pain', vitals: 'Temp: 99.1°F · BP: Normal', action: 'Resting in sick bay', status: 'under_observation' },
];

export default function MedicalDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Medical Officer Dashboard</h1>
          <p className="text-muted-foreground">Manage student health records, sick bay check-ups, and medical inventory</p>
        </div>
        <Button className="gap-2">
          <HeartPulse className="size-4" /> Log Checkup
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{s.title}</p>
                      <p className="text-2xl font-bold mt-1">{s.value}</p>
                      <p className="text-xs text-muted-foreground mt-1">{s.change}</p>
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

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Sick Bay Activity Log</CardTitle>
            <CardDescription>Daily checkups and treatments log</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/30">
                  <tr>
                    {['Student', 'Class', 'Complaint', 'Vitals', 'Treatment', 'Status'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs text-muted-foreground font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {checkups.map((c) => (
                    <tr key={c.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-semibold">{c.student}</td>
                      <td className="px-4 py-3 text-muted-foreground">{c.class}</td>
                      <td className="px-4 py-3 text-destructive">{c.complaint}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{c.vitals}</td>
                      <td className="px-4 py-3 text-xs">{c.action}</td>
                      <td className="px-4 py-3">
                        <Badge variant={c.status === 'resolved' ? 'default' : 'secondary'}>
                          {c.status.replace('_', ' ')}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sick Bay Inventory Alert</CardTitle>
            <CardDescription>Medicine levels checkups</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 rounded-lg border text-sm space-y-1">
              <div className="flex justify-between font-semibold">
                <span>Paracetamol (500mg)</span>
                <span className="text-red-500">12 Tablets left</span>
              </div>
              <p className="text-xs text-muted-foreground">Threshold: 50 tablets. Low stock alert.</p>
              <Button size="sm" variant="outline" className="w-full mt-2">Request Re-order</Button>
            </div>
            <div className="p-3 rounded-lg border text-sm space-y-1">
              <div className="flex justify-between font-semibold">
                <span>First Aid Bandages</span>
                <span className="text-teal-600">8 Rolls left</span>
              </div>
              <p className="text-xs text-muted-foreground">Threshold: 5 rolls. Inventory status normal.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
