"use client";

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Calendar, TrendingUp, Award, IndianRupee } from 'lucide-react';

const studentData: Record<string, {
  name: string; class: string; roll: string; admission: string; gender: string;
  dob: string; contact: string; parentName: string;
  attendance: number; avgMarks: number; rank: number; feeStatus: string;
  subjects: { name: string; marks: number; total: number }[];
  feeTerms: { term: string; amount: number; paid: boolean }[];
  activities: { date: string; event: string }[];
}> = {
  '1': {
    name: 'Ananya Sharma', class: 'Class 10-A', roll: '10A01', admission: 'ADM/2024/001',
    gender: 'Female', dob: '2010-03-14', contact: '+91 98765 43210', parentName: 'Rajesh Sharma',
    attendance: 95.7, avgMarks: 91.2, rank: 3, feeStatus: 'paid',
    subjects: [
      { name: 'Mathematics', marks: 92, total: 100 },
      { name: 'English',     marks: 88, total: 100 },
      { name: 'Physics',     marks: 95, total: 100 },
      { name: 'Chemistry',   marks: 90, total: 100 },
      { name: 'Biology',     marks: 91, total: 100 },
    ],
    feeTerms: [
      { term: 'Term 1 (Apr–Jun)', amount: 16000, paid: true  },
      { term: 'Term 2 (Jul–Sep)', amount: 16000, paid: true  },
      { term: 'Term 3 (Oct–Dec)', amount: 16000, paid: false },
    ],
    activities: [
      { date: '2026-06-03', event: 'Attendance marked – Present' },
      { date: '2026-05-28', event: 'Unit Test 2 result published – 92/100' },
      { date: '2026-05-15', event: 'Fee Term 2 paid – ₹16,000' },
    ],
  },
  '2': {
    name: 'Ravi Kumar', class: 'Class 10-A', roll: '10A15', admission: 'ADM/2024/002',
    gender: 'Male', dob: '2010-07-22', contact: '+91 91234 56789', parentName: 'Suresh Kumar',
    attendance: 88.2, avgMarks: 76.4, rank: 18, feeStatus: 'partial',
    subjects: [
      { name: 'Mathematics', marks: 78, total: 100 },
      { name: 'English',     marks: 74, total: 100 },
      { name: 'Physics',     marks: 80, total: 100 },
      { name: 'Chemistry',   marks: 72, total: 100 },
      { name: 'Biology',     marks: 78, total: 100 },
    ],
    feeTerms: [
      { term: 'Term 1 (Apr–Jun)', amount: 16000, paid: true  },
      { term: 'Term 2 (Jul–Sep)', amount: 16000, paid: false },
      { term: 'Term 3 (Oct–Dec)', amount: 16000, paid: false },
    ],
    activities: [
      { date: '2026-06-03', event: 'Attendance marked – Present' },
      { date: '2026-05-28', event: 'Unit Test 2 result published – 78/100' },
      { date: '2026-04-30', event: 'Fee Term 1 paid – ₹16,000' },
    ],
  },
};

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const student = id ? studentData[id] : null;

  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-2xl font-bold">Student not found</p>
        <Link href="/dashboard/students"><Button variant="outline"><ArrowLeft className="size-4 mr-2" />Back to Students</Button></Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/students"><Button variant="ghost" size="sm"><ArrowLeft className="size-4 mr-2" />Students</Button></Link>
        <h1 className="text-2xl font-bold">{student.name}</h1>
        <Badge variant="secondary">{student.class}</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-3 mb-6">
              <div className="size-20 rounded-full bg-gradient-to-br from-teal-400 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                {student.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="text-center">
                <p className="font-bold text-lg">{student.name}</p>
                <p className="text-sm text-muted-foreground">{student.class} · Roll {student.roll}</p>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              {[
                ['Admission No.', student.admission],
                ['Gender',        student.gender],
                ['Date of Birth', student.dob],
                ['Parent',        student.parentName],
                ['Contact',       student.contact],
              ].map(([l, v]) => (
                <div key={l as string} className="flex justify-between">
                  <span className="text-muted-foreground">{l}</span>
                  <span className="font-medium">{v}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Attendance',  value: `${student.attendance}%`, icon: Calendar,    color: 'text-teal-600'   },
              { label: 'Avg Marks',   value: `${student.avgMarks}%`,   icon: TrendingUp,  color: 'text-emerald-600'},
              { label: 'Class Rank',  value: `#${student.rank}`,       icon: Award,       color: 'text-amber-600'  },
              { label: 'Fee Status',  value: student.feeStatus,        icon: IndianRupee, color: 'text-teal-600' },
            ].map(s => (
              <Card key={s.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{s.label}</CardTitle>
                  <s.icon className={`size-4 ${s.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-bold capitalize">{s.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader><CardTitle>Subject Marks</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {student.subjects.map(s => (
                <div key={s.name} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-muted-foreground">{s.marks}/{s.total}</span>
                  </div>
                  <Progress value={(s.marks / s.total) * 100} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Fee Status</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {student.feeTerms.map(t => (
              <div key={t.term} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-medium text-sm">{t.term}</p>
                  <p className="text-xs text-muted-foreground">₹{t.amount.toLocaleString()}</p>
                </div>
                <Badge variant={t.paid ? 'default' : 'destructive'}>{t.paid ? 'Paid' : 'Pending'}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {student.activities.map((a, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <div className="size-2 rounded-full bg-teal-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p>{a.event}</p>
                  <p className="text-xs text-muted-foreground">{a.date}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
