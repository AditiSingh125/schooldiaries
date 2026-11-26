'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { useRoleAccess } from '@/lib/role-access';

const initialVisitors = [
  { id: 1, name: 'Sandeep Sharma', parent: 'Parent', student: 'Ananya Sharma (10-A)', purpose: 'PTM Followup', timeIn: '09:15 AM', timeOut: '09:45 AM', status: 'checked_out' },
  { id: 2, name: 'Vikash Gupta', parent: 'Vendor', student: 'N/A', purpose: 'IT Support Service', timeIn: '10:00 AM', timeOut: '—', status: 'checked_in' },
  { id: 3, name: 'Megha Nair', parent: 'Parent', student: 'Rahul Nair (8-B)', purpose: 'Late pickup permissions', timeIn: '10:30 AM', timeOut: '—', status: 'checked_in' },
  { id: 4, name: 'Dr. Ramesh Kumar', parent: 'Inspector', student: 'N/A', purpose: 'Health inspection check', timeIn: '11:00 AM', timeOut: '—', status: 'checked_in' },
];

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState(initialVisitors);
  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [student, setStudent] = useState('');
  const [visitorType, setVisitorType] = useState('Parent');
  const { role, isAdmin } = useRoleAccess();
  const canManage = role === 'receptionist' || isAdmin;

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
      <div className="flex items-center gap-4">
        <Link href={role === 'receptionist' ? '/dashboard/receptionist' : '/dashboard/principal'}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="size-4 mr-2" /> Dashboard
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Visitor Management</h1>
          <p className="text-muted-foreground">{canManage ? 'Log and audit visitor check-ins across school premises' : 'View visitor log'}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Visitor Database Log</CardTitle>
            <CardDescription>Audited visitor lists for today</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/30">
                  <tr>
                    {['Visitor Name', 'Classification', 'Ward/Host', 'Reason', 'Time In', 'Time Out', 'Status'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs text-muted-foreground font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {visitors.map((v) => (
                    <tr key={v.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-semibold">{v.name}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{v.parent}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{v.student}</td>
                      <td className="px-4 py-3 text-xs">{v.purpose}</td>
                      <td className="px-4 py-3 font-mono text-xs">{v.timeIn}</td>
                      <td className="px-4 py-3 font-mono text-xs">{v.timeOut}</td>
                      <td className="px-4 py-3">
                        {v.status === 'checked_in' && canManage ? (
                          <Button size="xs" variant="destructive" onClick={() => handleCheckOut(v.id)}>Check Out</Button>
                        ) : v.status === 'checked_in' ? (
                          <Badge variant="default">Checked In</Badge>
                        ) : (
                          <Badge variant="secondary">Checked Out</Badge>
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

      {/* Check-in form - only for receptionist */}
      {canManage && (
        <Card>
          <CardHeader>
            <CardTitle>Visitor Check-In</CardTitle>
            <CardDescription>Register a new visitor at the front desk</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCheckIn} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Full Name</label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Sandeep Sharma" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Classification</label>
                <select value={visitorType} onChange={e => setVisitorType(e.target.value)} className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <option>Parent</option>
                  <option>Vendor</option>
                  <option>Inspector</option>
                  <option>Applicant</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Ward Name (If parent)</label>
                <Input value={student} onChange={e => setStudent(e.target.value)} placeholder="e.g. Ananya Sharma" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Purpose of Visit</label>
                <Input value={purpose} onChange={e => setPurpose(e.target.value)} placeholder="e.g. PTM meeting" />
              </div>
              <Button type="submit" className="w-full gap-2 mt-2">
                <UserPlus className="size-4" /> Check In
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
