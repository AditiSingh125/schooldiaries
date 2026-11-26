'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, Clock, BookOpen, Search, UserPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const stats = [
  { title: 'Visitors Today', value: '18', change: 'Avg: 14 per day', icon: Users, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'Currently In School', value: '4', change: 'Checked-in guests', icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
  { title: 'Pending Meetings', value: '2', change: 'Scheduled for today', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
  { title: 'Packages Received', value: '6', change: 'Awaiting delivery', icon: BookOpen, color: 'text-teal-600', bg: 'bg-teal-50' },
];

const initialVisitors = [
  { id: 1, name: 'Sandeep Sharma', parent: 'Parent', student: 'Ananya Sharma (10-A)', purpose: 'PTM Followup', timeIn: '09:15 AM', timeOut: '09:45 AM', status: 'checked_out' },
  { id: 2, name: 'Vikash Gupta', parent: 'Vendor', student: 'N/A', purpose: 'IT Support Service', timeIn: '10:00 AM', timeOut: '—', status: 'checked_in' },
  { id: 3, name: 'Megha Nair', parent: 'Parent', student: 'Rahul Nair (8-B)', purpose: 'Late pickup permissions', timeIn: '10:30 AM', timeOut: '—', status: 'checked_in' },
  { id: 4, name: 'Dr. Ramesh Kumar', parent: 'Inspector', student: 'N/A', purpose: 'Health inspection check', timeIn: '11:00 AM', timeOut: '—', status: 'checked_in' },
];

export default function ReceptionistDashboard() {
  const [visitors, setVisitors] = useState(initialVisitors);
  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [student, setStudent] = useState('');
  const [visitorType, setVisitorType] = useState('Parent');

  const handleCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !purpose) {
      toast.error('Please enter name and purpose');
      return;
    }
    const newVisitor = {
      id: visitors.length + 1,
      name,
      parent: visitorType,
      student: student || 'N/A',
      purpose,
      timeIn: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timeOut: '—',
      status: 'checked_in',
    };
    setVisitors([newVisitor, ...visitors]);
    setName('');
    setPurpose('');
    setStudent('');
    toast.success(`${name} checked in successfully!`);
  };

  const handleCheckOut = (id: number) => {
    setVisitors(visitors.map(v => v.id === id ? {
      ...v,
      timeOut: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'checked_out'
    } : v));
    toast.success('Visitor checked out successfully!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Receptionist Dashboard</h1>
        <p className="text-muted-foreground">Front desk check-ins, visitor logs, and package trackings</p>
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
            <CardTitle>Visitor Log</CardTitle>
            <CardDescription>Daily check-in/check-out logs</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/30">
                  <tr>
                    {['Name', 'Type', 'Ward', 'Purpose', 'In', 'Out', 'Action'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs text-muted-foreground font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {visitors.map((v) => (
                    <tr key={v.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-semibold">{v.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{v.parent}</td>
                      <td className="px-4 py-3 text-muted-foreground">{v.student}</td>
                      <td className="px-4 py-3">{v.purpose}</td>
                      <td className="px-4 py-3 font-mono text-xs">{v.timeIn}</td>
                      <td className="px-4 py-3 font-mono text-xs">{v.timeOut}</td>
                      <td className="px-4 py-3">
                        {v.status === 'checked_in' ? (
                          <Button size="xs" variant="destructive" onClick={() => handleCheckOut(v.id)}>Check Out</Button>
                        ) : (
                          <Badge variant="outline">Done</Badge>
                        )}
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
            <CardTitle>Visitor Registration</CardTitle>
            <CardDescription>Check in a new visitor</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCheckIn} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Name</label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ramesh Chandra" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Type</label>
                  <select value={visitorType} onChange={e => setVisitorType(e.target.value)} className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                    <option>Parent</option>
                    <option>Vendor</option>
                    <option>Applicant</option>
                    <option>Inspector</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Ward (Optional)</label>
                  <Input value={student} onChange={e => setStudent(e.target.value)} placeholder="e.g. Class 10-A" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Purpose</label>
                <Input value={purpose} onChange={e => setPurpose(e.target.value)} placeholder="e.g. PTM meeting" />
              </div>
              <Button type="submit" className="w-full gap-2 mt-2">
                <UserPlus className="size-4" /> Check In
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
