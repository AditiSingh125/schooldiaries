"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Award, TrendingUp, Users, Download, Plus } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useRoleAccess } from '@/lib/role-access';

const exams = [
  { id: 1, name: 'Unit Test 1',    class: 'Class 10-A', subject: 'Mathematics', date: '2026-04-05', total: 50,  avg: 41.2, highest: 50,  lowest: 28, status: 'completed' },
  { id: 2, name: 'Unit Test 1',    class: 'Class 10-A', subject: 'English',     date: '2026-04-07', total: 50,  avg: 39.5, highest: 49,  lowest: 22, status: 'completed' },
  { id: 3, name: 'Unit Test 2',    class: 'Class 10-A', subject: 'Mathematics', date: '2026-05-12', total: 100, avg: 84.1, highest: 98,  lowest: 52, status: 'completed' },
  { id: 4, name: 'Unit Test 2',    class: 'Class 10-A', subject: 'Physics',     date: '2026-05-14', total: 100, avg: 79.3, highest: 95,  lowest: 44, status: 'completed' },
  { id: 5, name: 'Unit Test 2',    class: 'Class 10-B', subject: 'Mathematics', date: '2026-05-13', total: 100, avg: 76.8, highest: 97,  lowest: 41, status: 'completed' },
  { id: 6, name: 'Term 1 Exam',    class: 'All Classes', subject: 'All Subjects', date: '2026-07-15', total: 100, avg: 0,  highest: 0,   lowest: 0,  status: 'upcoming'  },
  { id: 7, name: 'Pre-board',      class: 'Class 10',   subject: 'All Subjects', date: '2026-09-10', total: 100, avg: 0,  highest: 0,   lowest: 0,  status: 'upcoming'  },
];

const topStudents = [
  { rank: 1, name: 'Ananya Sharma', marks: '478/500', percentage: 95.6, grade: 'A+' },
  { rank: 2, name: 'Vikram Nair',   marks: '465/500', percentage: 93.0, grade: 'A+' },
  { rank: 3, name: 'Riya Desai',    marks: '459/500', percentage: 91.8, grade: 'A+' },
  { rank: 4, name: 'Arjun Reddy',   marks: '451/500', percentage: 90.2, grade: 'A'  },
  { rank: 5, name: 'Pooja Iyer',    marks: '447/500', percentage: 89.4, grade: 'A'  },
];

const subjectPerf = [
  { subject: 'Mathematics', avg: 84.1, highest: 98, lowest: 52 },
  { subject: 'English',     avg: 79.6, highest: 95, lowest: 48 },
  { subject: 'Physics',     avg: 79.3, highest: 95, lowest: 44 },
  { subject: 'Chemistry',   avg: 81.5, highest: 97, lowest: 50 },
  { subject: 'Biology',     avg: 83.2, highest: 96, lowest: 55 },
];

// Mock own results for student/parent view
const ownResults = [
  { subject: 'Mathematics', marks: 92, total: 100, grade: 'A+' },
  { subject: 'English',     marks: 88, total: 100, grade: 'A'  },
  { subject: 'Physics',     marks: 85, total: 100, grade: 'A'  },
  { subject: 'Chemistry',   marks: 90, total: 100, grade: 'A+' },
  { subject: 'Biology',     marks: 87, total: 100, grade: 'A'  },
];

export default function ExaminationsPage() {
  const [filter, setFilter] = useState<string>('all');
  const { role, isAdmin, isTeacher, isStudent, isParent, can } = useRoleAccess();

  const isPersonal = isStudent || isParent;
  const canCreate = can('create', 'exam') || isAdmin;
  const canExport = isAdmin;

  const filtered = exams.filter(e => filter === 'all' || e.status === filter);

  const pageTitle = isPersonal ? 'My Results' : 'Examinations';

  // Student/Parent personal results view
  if (isPersonal) {
    const totalObtained = ownResults.reduce((s, r) => s + r.marks, 0);
    const totalMarks = ownResults.reduce((s, r) => s + r.total, 0);
    const overallPct = ((totalObtained / totalMarks) * 100).toFixed(1);

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{pageTitle}</h1>
          <p className="text-muted-foreground">
            {isParent ? 'Your ward\'s examination results' : 'Your examination results'} · Unit Test 2
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: 'Subjects', value: ownResults.length, sub: 'Total subjects', icon: FileText, color: 'text-teal-600' },
            { label: 'Total Marks', value: `${totalObtained}/${totalMarks}`, sub: 'Marks obtained', icon: Award, color: 'text-emerald-600' },
            { label: 'Percentage', value: `${overallPct}%`, sub: 'Overall score', icon: TrendingUp, color: 'text-amber-600' },
            { label: 'Class Rank', value: '#3', sub: 'Out of 42 students', icon: Users, color: 'text-teal-600' },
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
            <CardTitle>Subject-wise Results</CardTitle>
            <CardDescription>Your marks and grades for each subject</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {ownResults.map(r => (
                <div key={r.subject} className="flex items-center gap-4 p-3 rounded-lg border">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-medium text-sm">{r.subject}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{r.marks}/{r.total}</span>
                        <Badge variant="outline">{r.grade}</Badge>
                      </div>
                    </div>
                    <Progress value={r.marks} className="h-2" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Admin/Teacher/Principal view
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{pageTitle}</h1>
          <p className="text-muted-foreground">Academic Year 2025–26</p>
        </div>
        <div className="flex gap-2">
          {canExport && (
            <Button variant="outline" size="sm">
              <Download className="size-4 mr-2" /> Export Results
            </Button>
          )}
          {canCreate && (
            <Button size="sm">
              <Plus className="size-4 mr-2" /> Create Exam
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Exams Conducted', value: exams.filter(e => e.status === 'completed').length, sub: 'This year', icon: FileText, color: 'text-teal-600' },
          { label: 'School Average',  value: '82.4%', sub: '+3.2% vs last year', icon: TrendingUp, color: 'text-emerald-600' },
          { label: 'Top Scorer',      value: '95.6%', sub: 'Ananya Sharma 10-A',  icon: Award,     color: 'text-amber-600'  },
          { label: 'Students Graded', value: '208',   sub: 'Across all classes',   icon: Users,     color: 'text-teal-600' },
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

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Students – Class 10-A</CardTitle>
            <CardDescription>Based on Unit Test 2 aggregate</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topStudents.map(s => (
                <div key={s.rank} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <span className="size-7 rounded-full bg-gradient-to-br from-teal-400 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                      {s.rank}
                    </span>
                    <div>
                      <p className="font-medium text-sm">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.marks}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{s.percentage}%</p>
                    <Badge variant="outline">{s.grade}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Subject Performance</CardTitle>
            <CardDescription>Class 10-A · Unit Test 2</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {subjectPerf.map(s => (
              <div key={s.subject} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.subject}</span>
                  <span className="text-muted-foreground">Avg {s.avg}% · Hi {s.highest} · Lo {s.lowest}</span>
                </div>
                <Progress value={s.avg} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Exam Schedule</CardTitle>
              <CardDescription>All exams for this academic year</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {['all', 'completed', 'upcoming'].map(f => (
                <Button key={f} size="sm" variant={filter === f ? 'default' : 'outline'}
                  onClick={() => setFilter(f)} className="capitalize">{f}</Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold">Exam</th>
                  <th className="text-left py-3 px-4 font-semibold">Class</th>
                  <th className="text-left py-3 px-4 font-semibold">Subject</th>
                  <th className="text-center py-3 px-4 font-semibold">Date</th>
                  <th className="text-center py-3 px-4 font-semibold">Max Marks</th>
                  <th className="text-center py-3 px-4 font-semibold">Avg</th>
                  <th className="text-center py-3 px-4 font-semibold">Status</th>
                  {isTeacher && <th className="text-right py-3 px-4 font-semibold">Action</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map(e => (
                  <tr key={e.id} className="border-b hover:bg-muted/40 transition-colors">
                    <td className="py-3 px-4 font-medium">{e.name}</td>
                    <td className="py-3 px-4 text-muted-foreground">{e.class}</td>
                    <td className="py-3 px-4">{e.subject}</td>
                    <td className="py-3 px-4 text-center">{e.date}</td>
                    <td className="py-3 px-4 text-center">{e.total}</td>
                    <td className="py-3 px-4 text-center">{e.avg > 0 ? `${e.avg}%` : '—'}</td>
                    <td className="py-3 px-4 text-center">
                      <Badge variant={e.status === 'completed' ? 'secondary' : 'outline'} className="capitalize">
                        {e.status}
                      </Badge>
                    </td>
                    {isTeacher && (
                      <td className="py-3 px-4 text-right">
                        <Button size="sm" variant="outline">
                          {e.status === 'completed' ? 'View Marks' : 'Enter Marks'}
                        </Button>
                      </td>
                    )}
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
