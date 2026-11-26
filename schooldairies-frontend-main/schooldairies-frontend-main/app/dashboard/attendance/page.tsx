"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ClipboardCheck, Users, AlertCircle, CheckCircle2, Search, Download } from 'lucide-react';
import { useRoleAccess } from '@/lib/role-access';

const classes = [
  { id: 1, name: 'Class 10-A', total: 42, present: 40, absent: 2, late: 0 },
  { id: 2, name: 'Class 10-B', total: 38, present: 35, absent: 2, late: 1 },
  { id: 3, name: 'Class 10-C', total: 40, present: 38, absent: 1, late: 1 },
  { id: 4, name: 'Class 9-A',  total: 45, present: 43, absent: 2, late: 0 },
  { id: 5, name: 'Class 9-B',  total: 43, present: 40, absent: 3, late: 0 },
  { id: 6, name: 'Class 8-A',  total: 44, present: 42, absent: 2, late: 0 },
];

const absentStudents = [
  { id: 1, name: 'Ravi Sharma',    class: 'Class 10-A', roll: '10A01', parentNotified: true  },
  { id: 2, name: 'Priya Mehta',    class: 'Class 10-A', roll: '10A15', parentNotified: false },
  { id: 3, name: 'Amit Kumar',     class: 'Class 10-B', roll: '10B07', parentNotified: true  },
  { id: 4, name: 'Sunita Patel',   class: 'Class 10-B', roll: '10B22', parentNotified: true  },
  { id: 5, name: 'Kiran Joshi',    class: 'Class 10-C', roll: '10C11', parentNotified: false },
  { id: 6, name: 'Deepak Singh',   class: 'Class 9-A',  roll: '9A03',  parentNotified: true  },
  { id: 7, name: 'Anjali Gupta',   class: 'Class 9-A',  roll: '9A31',  parentNotified: true  },
  { id: 8, name: 'Mohit Verma',    class: 'Class 9-B',  roll: '9B14',  parentNotified: false },
];

// Mock own attendance for students/parents
const ownAttendance = {
  totalDays: 120, present: 114, absent: 4, late: 2, percentage: 95.0,
  monthly: [
    { month: 'Apr', present: 22, total: 22 },
    { month: 'May', present: 20, total: 22 },
    { month: 'Jun', present: 18, total: 20 },
    { month: 'Jul', present: 21, total: 22 },
    { month: 'Aug', present: 19, total: 20 },
    { month: 'Sep', present: 14, total: 14 },
  ],
};

export default function AttendancePage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string | null>(null);
  const { role, isAdmin, isTeacher, isStudent, isParent, can } = useRoleAccess();

  const isPersonal = isStudent || isParent;
  const canMark = can('create', 'attendance') || can('update', 'attendance') || isAdmin;
  const canExport = isAdmin;

  // Teachers see only their assigned classes (mock: first 2 classes)
  const visibleClasses = isTeacher ? classes.slice(0, 2) : classes;

  const totalStudents = visibleClasses.reduce((s, c) => s + c.total, 0);
  const totalPresent  = visibleClasses.reduce((s, c) => s + c.present, 0);
  const totalAbsent   = visibleClasses.reduce((s, c) => s + c.absent, 0);

  const filtered = absentStudents.filter(s =>
    (!filter || s.class === filter) &&
    (s.name.toLowerCase().includes(search.toLowerCase()) || s.roll.toLowerCase().includes(search.toLowerCase()))
  );

  const pageTitle = isPersonal ? 'My Attendance' : 'Attendance';

  // Personal attendance view for students/parents
  if (isPersonal) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{pageTitle}</h1>
          <p className="text-muted-foreground">
            {isParent ? 'Your ward\'s attendance record' : 'Your attendance record'} · Academic Year 2025–26
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: 'Total Days', value: ownAttendance.totalDays, sub: 'Working days', icon: ClipboardCheck, color: 'text-teal-600' },
            { label: 'Present', value: ownAttendance.present, sub: `${ownAttendance.percentage}% rate`, icon: CheckCircle2, color: 'text-emerald-600' },
            { label: 'Absent', value: ownAttendance.absent, sub: 'Days missed', icon: AlertCircle, color: 'text-red-500' },
            { label: 'Late', value: ownAttendance.late, sub: 'Late arrivals', icon: Users, color: 'text-amber-600' },
          ].map(s => (
            <Card key={s.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{s.label}</CardTitle>
                <s.icon className={`size-4 ${s.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{s.value}</div>
                <p className="text-xs text-muted-foreground">{s.sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Attendance</CardTitle>
            <CardDescription>Your attendance month by month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {ownAttendance.monthly.map(m => {
                const pct = Math.round((m.present / m.total) * 100);
                return (
                  <div key={m.month} className="flex items-center gap-4">
                    <span className="w-10 text-sm font-medium">{m.month}</span>
                    <div className="flex-1 h-8 bg-muted rounded-lg overflow-hidden relative">
                      <div
                        className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-lg transition-all"
                        style={{ width: `${pct}%` }}
                      />
                      <span className="absolute inset-0 flex items-center justify-center text-xs font-medium">
                        {m.present}/{m.total} ({pct}%)
                      </span>
                    </div>
                    <Badge variant={pct >= 90 ? 'default' : pct >= 75 ? 'secondary' : 'destructive'}>
                      {pct}%
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Admin / Teacher / Principal view
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{pageTitle}</h1>
          <p className="text-muted-foreground">
            {isTeacher ? 'Your assigned classes' : 'Wednesday, June 4, 2026'}
          </p>
        </div>
        {canExport && (
          <Button variant="outline" size="sm">
            <Download className="size-4 mr-2" /> Export Report
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="size-4 text-teal-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">Across {visibleClasses.length} classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present Today</CardTitle>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPresent}</div>
            <p className="text-xs text-muted-foreground">{((totalPresent/totalStudents)*100).toFixed(1)}% attendance rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absent Today</CardTitle>
            <AlertCircle className="size-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{totalAbsent}</div>
            <p className="text-xs text-muted-foreground">{absentStudents.filter(s => !s.parentNotified).length} parents not yet notified</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <ClipboardCheck className="size-4 text-teal-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{((totalPresent/totalStudents)*100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">{isTeacher ? 'Your classes today' : 'School-wide today'}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Class-wise Attendance</CardTitle>
          <CardDescription>{isTeacher ? 'Your assigned classes today' : 'Today\'s attendance summary by class'}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold">Class</th>
                  <th className="text-center py-3 px-4 font-semibold">Total</th>
                  <th className="text-center py-3 px-4 font-semibold">Present</th>
                  <th className="text-center py-3 px-4 font-semibold">Absent</th>
                  <th className="text-center py-3 px-4 font-semibold">Late</th>
                  <th className="text-center py-3 px-4 font-semibold">Rate</th>
                  {canMark && <th className="text-right py-3 px-4 font-semibold">Action</th>}
                </tr>
              </thead>
              <tbody>
                {visibleClasses.map(cls => {
                  const rate = ((cls.present / cls.total) * 100).toFixed(1);
                  return (
                    <tr key={cls.id} className="border-b hover:bg-muted/40 transition-colors">
                      <td className="py-3 px-4 font-medium">{cls.name}</td>
                      <td className="py-3 px-4 text-center">{cls.total}</td>
                      <td className="py-3 px-4 text-center text-emerald-600 font-medium">{cls.present}</td>
                      <td className="py-3 px-4 text-center text-red-500 font-medium">{cls.absent}</td>
                      <td className="py-3 px-4 text-center text-amber-500 font-medium">{cls.late}</td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant={parseFloat(rate) >= 95 ? 'default' : parseFloat(rate) >= 85 ? 'secondary' : 'destructive'}>
                          {rate}%
                        </Badge>
                      </td>
                      {canMark && (
                        <td className="py-3 px-4 text-right">
                          <Button size="sm" variant="outline">Mark</Button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle>Absent Students</CardTitle>
              <CardDescription>Students marked absent today</CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search students..."
                  className="pl-9 pr-4 py-2 text-sm border rounded-lg bg-background outline-none focus:ring-2 focus:ring-primary/20 w-48"
                />
              </div>
              <Button variant={filter === null ? 'default' : 'outline'} size="sm" onClick={() => setFilter(null)}>All</Button>
              {visibleClasses.map(c => (
                <Button key={c.name} variant={filter === c.name ? 'default' : 'outline'} size="sm" onClick={() => setFilter(c.name)}>
                  {c.name}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {filtered.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No students found</p>
            ) : filtered.map(s => (
              <div key={s.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-full bg-gradient-to-br from-red-400 to-rose-600 flex items-center justify-center text-white text-xs font-bold">
                    {s.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.class} · Roll {s.roll}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={s.parentNotified ? 'secondary' : 'destructive'}>
                    {s.parentNotified ? 'Parent Notified' : 'Not Notified'}
                  </Badge>
                  {!s.parentNotified && canMark && <Button size="sm" variant="outline">Notify</Button>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
