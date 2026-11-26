"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Search, UserPlus, Download } from 'lucide-react';
import { useRoleAccess } from '@/lib/role-access';

const students = [
  { id: '1',  name: 'Ananya Sharma',  class: 'Class 10-A', roll: '10A01', gender: 'F', attendance: 95.7, status: 'active' },
  { id: '2',  name: 'Ravi Kumar',     class: 'Class 10-A', roll: '10A15', gender: 'M', attendance: 88.2, status: 'active' },
  { id: '3',  name: 'Priya Singh',    class: 'Class 10-B', roll: '10B07', gender: 'F', attendance: 92.1, status: 'active' },
  { id: '4',  name: 'Amit Patel',     class: 'Class 10-B', roll: '10B22', gender: 'M', attendance: 74.0, status: 'active' },
  { id: '5',  name: 'Sunita Mehta',   class: 'Class 10-C', roll: '10C11', gender: 'F', attendance: 96.8, status: 'active' },
  { id: '6',  name: 'Deepak Joshi',   class: 'Class 9-A',  roll: '9A03',  gender: 'M', attendance: 80.5, status: 'active' },
  { id: '7',  name: 'Anjali Gupta',   class: 'Class 9-A',  roll: '9A31',  gender: 'F', attendance: 91.4, status: 'active' },
  { id: '8',  name: 'Mohit Verma',    class: 'Class 9-B',  roll: '9B14',  gender: 'M', attendance: 70.2, status: 'active' },
  { id: '9',  name: 'Kiran Joshi',    class: 'Class 9-B',  roll: '9B28',  gender: 'F', attendance: 98.3, status: 'active' },
  { id: '10', name: 'Neha Reddy',     class: 'Class 8-A',  roll: '8A05',  gender: 'F', attendance: 85.0, status: 'active' },
  { id: '11', name: 'Vikram Nair',    class: 'Class 8-A',  roll: '8A19',  gender: 'M', attendance: 93.2, status: 'active' },
  { id: '12', name: 'Pooja Iyer',     class: 'Class 8-B',  roll: '8B02',  gender: 'F', attendance: 89.7, status: 'active' },
  { id: '13', name: 'Arjun Reddy',    class: 'Class 7-A',  roll: '7A11',  gender: 'M', attendance: 77.4, status: 'active' },
  { id: '14', name: 'Riya Desai',     class: 'Class 7-A',  roll: '7A25',  gender: 'F', attendance: 94.1, status: 'active' },
  { id: '15', name: 'Suresh Bansal',  class: 'Class 7-B',  roll: '7B08',  gender: 'M', attendance: 66.3, status: 'active' },
];

const classes = [...new Set(students.map(s => s.class))].sort();

function attBadge(pct: number) {
  if (pct < 75) return 'destructive';
  if (pct < 85) return 'secondary';
  return 'default';
}

export default function StudentsPage() {
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState<string | null>(null);
  const { role, isAdmin, isTeacher, isStudent, isParent, can } = useRoleAccess();

  // Students/parents see only their own mock record
  const visibleStudents = (isStudent || isParent)
    ? [students[0]] // Mock: show first student as "own"
    : students;

  const filtered = visibleStudents.filter(s =>
    (!classFilter || s.class === classFilter) &&
    (s.name.toLowerCase().includes(search.toLowerCase()) || s.roll.toLowerCase().includes(search.toLowerCase()))
  );

  const canAdd = can('create', 'student') || isAdmin;
  const canExport = isAdmin || role === 'accountant';
  const showClassFilter = !isStudent && !isParent;
  const pageTitle = isParent ? 'Ward Details' : isStudent ? 'My Profile' : 'Students';
  const pageDesc = isParent
    ? 'Your ward\'s academic information'
    : isStudent
      ? 'Your academic profile and attendance'
      : `${visibleStudents.length} students enrolled`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{pageTitle}</h1>
          <p className="text-muted-foreground">{pageDesc}</p>
        </div>
        <div className="flex gap-2">
          {canExport && (
            <Button variant="outline" size="sm"><Download className="size-4 mr-2" />Export</Button>
          )}
          {canAdd && (
            <Button size="sm" asChild>
              <Link href="/dashboard/students/admission">
                <UserPlus className="size-4 mr-2" />Add Student
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total Students', value: visibleStudents.length, sub: isStudent ? 'Your profile' : 'All classes', icon: Users, color: 'text-teal-600' },
          { label: 'Active', value: visibleStudents.filter(s => s.status === 'active').length, sub: 'Currently enrolled', icon: Users, color: 'text-emerald-600' },
          { label: 'Low Attendance', value: visibleStudents.filter(s => s.attendance < 75).length, sub: 'Below 75%', icon: Users, color: 'text-red-500' },
          { label: 'Avg Attendance', value: `${(visibleStudents.reduce((a, s) => a + s.attendance, 0) / visibleStudents.length).toFixed(1)}%`, sub: isStudent ? 'Your rate' : 'School-wide', icon: Users, color: 'text-teal-600' },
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>{isStudent || isParent ? 'Profile' : 'Student Directory'}</CardTitle>
              <CardDescription>
                {isStudent || isParent ? 'Academic and attendance details' : 'Click a student to view their full profile'}
              </CardDescription>
            </div>
            {showClassFilter && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or roll..."
                    className="pl-9 pr-4 py-2 text-sm border rounded-lg bg-background outline-none focus:ring-2 focus:ring-primary/20 w-48" />
                </div>
                <Button size="sm" variant={classFilter === null ? 'default' : 'outline'} onClick={() => setClassFilter(null)}>All</Button>
                {classes.map(c => (
                  <Button key={c} size="sm" variant={classFilter === c ? 'default' : 'outline'} onClick={() => setClassFilter(c)}>{c}</Button>
                ))}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold">Student</th>
                  <th className="text-left py-3 px-4 font-semibold">Class</th>
                  <th className="text-left py-3 px-4 font-semibold">Roll No.</th>
                  <th className="text-center py-3 px-4 font-semibold">Gender</th>
                  <th className="text-center py-3 px-4 font-semibold">Attendance</th>
                  <th className="text-center py-3 px-4 font-semibold">Status</th>
                  <th className="text-right py-3 px-4 font-semibold">Profile</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id} className="border-b hover:bg-muted/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-gradient-to-br from-teal-400 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {s.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="font-medium">{s.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{s.class}</td>
                    <td className="py-3 px-4 font-mono text-xs">{s.roll}</td>
                    <td className="py-3 px-4 text-center">{s.gender === 'F' ? 'Female' : 'Male'}</td>
                    <td className="py-3 px-4 text-center">
                      <Badge variant={attBadge(s.attendance)}>{s.attendance}%</Badge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge variant="secondary" className="capitalize">{s.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link href={`/dashboard/students/${s.id}`}>
                        <Button size="sm" variant="outline">View</Button>
                      </Link>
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
