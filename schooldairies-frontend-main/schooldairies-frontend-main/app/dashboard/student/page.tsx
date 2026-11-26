"use client";

/**
 * Student Dashboard
 * My attendance, results, timetable, upcoming events
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar, BookOpen, TrendingUp, Award } from 'lucide-react';

const studentInfo = {
  name: 'Ananya Sharma',
  class: 'Class 10-A',
  rollNumber: '2024001',
  admissionNumber: 'ADM/2024/001',
};

const todayClasses = [
  { period: 1, time: '08:00 - 08:45', subject: 'Mathematics', teacher: 'Mr. Rajesh Kumar', room: 'Room 201' },
  { period: 2, time: '08:50 - 09:35', subject: 'English', teacher: 'Mrs. Priya Singh', room: 'Room 105' },
  { period: 3, time: '09:40 - 10:25', subject: 'Physics', teacher: 'Dr. Amit Patel', room: 'Lab 1' },
  { period: 4, time: '10:45 - 11:30', subject: 'Chemistry', teacher: 'Dr. Sunita Desai', room: 'Lab 2' },
];

const recentResults = [
  { exam: 'Unit Test 2', subject: 'Mathematics', marks: '92/100', grade: 'A+', rank: 3 },
  { exam: 'Unit Test 2', subject: 'English', marks: '88/100', grade: 'A', rank: 5 },
  { exam: 'Unit Test 2', subject: 'Physics', marks: '95/100', grade: 'A+', rank: 1 },
  { exam: 'Unit Test 2', subject: 'Chemistry', marks: '90/100', grade: 'A+', rank: 2 },
];

const attendanceBySubject = [
  { subject: 'Mathematics', present: 85, total: 90, percentage: 94.4 },
  { subject: 'English', present: 88, total: 90, percentage: 97.8 },
  { subject: 'Physics', present: 82, total: 85, percentage: 96.5 },
  { subject: 'Chemistry', present: 80, total: 85, percentage: 94.1 },
];

export default function StudentDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {studentInfo.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">{studentInfo.class} • Roll No. {studentInfo.rollNumber}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Admission Number</p>
          <p className="font-mono font-medium">{studentInfo.admissionNumber}</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Attendance</CardTitle>
            <Calendar className="size-4 text-teal-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">95.7%</div>
            <p className="text-xs text-muted-foreground">335 of 350 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Marks</CardTitle>
            <TrendingUp className="size-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">91.2%</div>
            <p className="text-xs text-muted-foreground">Excellent performance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Class Rank</CardTitle>
            <Award className="size-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3rd</div>
            <p className="text-xs text-muted-foreground">Out of 42 students</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books Issued</CardTitle>
            <BookOpen className="size-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">2 due this week</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Today's Classes */}
        <Card>
          <CardHeader>
            <CardTitle>Today's Classes</CardTitle>
            <CardDescription>Tuesday, May 26, 2026</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todayClasses.map((cls) => (
                <div key={cls.period} className="flex items-center gap-4 p-3 rounded-lg border">
                  <div className="text-center">
                    <div className="font-bold">{cls.period}</div>
                    <div className="text-xs text-muted-foreground">Period</div>
                  </div>
                  <div className="h-10 w-px bg-border" />
                  <div className="flex-1">
                    <div className="font-medium">{cls.subject}</div>
                    <div className="text-sm text-muted-foreground">{cls.teacher}</div>
                    <div className="text-xs text-muted-foreground">{cls.time} • {cls.room}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Results */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Results</CardTitle>
            <CardDescription>Latest exam performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentResults.map((result, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">{result.subject}</p>
                    <p className="text-sm text-muted-foreground">{result.exam}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">{result.marks}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{result.grade}</Badge>
                      <span className="text-xs text-muted-foreground">Rank {result.rank}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Attendance by Subject */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Attendance by Subject</CardTitle>
            <CardDescription>Your attendance record for each subject</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {attendanceBySubject.map((attendance) => (
                <div key={attendance.subject} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{attendance.subject}</span>
                    <span className="text-sm text-muted-foreground">
                      {attendance.present}/{attendance.total} classes • {attendance.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={attendance.percentage} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
