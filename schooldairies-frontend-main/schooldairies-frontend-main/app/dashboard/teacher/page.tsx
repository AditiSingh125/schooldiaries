"use client";

/**
 * Teacher Dashboard
 * My classes, today's schedule, pending tasks
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, ClipboardCheck, FileText, Clock, Users } from 'lucide-react';

const todaySchedule = [
  { period: 1, time: '08:00 - 08:45', class: 'Class 10-A', subject: 'Mathematics', room: 'Room 201', status: 'completed' },
  { period: 2, time: '08:50 - 09:35', class: 'Class 10-B', subject: 'Mathematics', room: 'Room 201', status: 'completed' },
  { period: 3, time: '09:40 - 10:25', class: 'Class 9-A', subject: 'Algebra', room: 'Room 201', status: 'ongoing' },
  { period: 4, time: '10:45 - 11:30', class: 'Class 9-B', subject: 'Algebra', room: 'Room 201', status: 'upcoming' },
  { period: 5, time: '11:35 - 12:20', class: 'Class 10-C', subject: 'Mathematics', room: 'Room 201', status: 'upcoming' },
];

const pendingTasks = [
  { id: 1, task: 'Grade Unit Test 2 papers', class: 'Class 10-A', count: 42, dueDate: 'Due today' },
  { id: 2, task: 'Submit lesson plan', class: 'All classes', count: null, dueDate: 'Due tomorrow' },
  { id: 3, task: 'Mark attendance', class: 'Class 9-A, Period 3', count: null, dueDate: 'Pending' },
];

const myClasses = [
  { id: 1, name: 'Class 10-A', students: 42, subject: 'Mathematics', attendanceToday: 40 },
  { id: 2, name: 'Class 10-B', students: 38, subject: 'Mathematics', attendanceToday: 36 },
  { id: 3, name: 'Class 10-C', students: 40, subject: 'Mathematics', attendanceToday: 38 },
  { id: 4, name: 'Class 9-A', students: 45, subject: 'Algebra', attendanceToday: 43 },
  { id: 5, name: 'Class 9-B', students: 43, subject: 'Algebra', attendanceToday: 41 },
];

export default function TeacherDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Teacher Dashboard</h1>
        <p className="text-muted-foreground">Good morning! Ready for today's classes?</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Classes Today</CardTitle>
            <Calendar className="size-4 text-teal-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">2 completed, 1 ongoing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="size-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">208</div>
            <p className="text-xs text-muted-foreground">Across 5 classes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <ClipboardCheck className="size-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">95.2%</div>
            <p className="text-xs text-muted-foreground">198 present today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            <FileText className="size-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">1 due today</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Today's Schedule */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Today's Schedule</CardTitle>
                <CardDescription>Tuesday, May 26, 2026</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Calendar className="size-4 mr-2" />
                View Full Timetable
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todaySchedule.map((period) => (
                <div
                  key={period.period}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    period.status === 'ongoing' ? 'bg-primary/5 border-primary' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="font-bold text-lg">{period.period}</div>
                      <div className="text-xs text-muted-foreground">Period</div>
                    </div>
                    <div className="h-10 w-px bg-border" />
                    <div>
                      <div className="font-medium">{period.subject}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <Clock className="size-3" />
                        {period.time}
                        <span className="mx-1">•</span>
                        {period.class}
                        <span className="mx-1">•</span>
                        {period.room}
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant={
                      period.status === 'completed'
                        ? 'secondary'
                        : period.status === 'ongoing'
                        ? 'default'
                        : 'outline'
                    }
                  >
                    {period.status === 'completed' ? 'Completed' : period.status === 'ongoing' ? 'Ongoing' : 'Upcoming'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pending Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Tasks</CardTitle>
            <CardDescription>Items requiring your attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingTasks.map((task) => (
                <div key={task.id} className="p-3 rounded-lg border space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="font-medium">{task.task}</p>
                      <p className="text-sm text-muted-foreground">{task.class}</p>
                      {task.count && (
                        <Badge variant="secondary">{task.count} items</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-amber-600">{task.dueDate}</span>
                    <Button size="sm" variant="outline">
                      Complete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* My Classes */}
        <Card>
          <CardHeader>
            <CardTitle>My Classes</CardTitle>
            <CardDescription>Quick overview of your assigned classes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {myClasses.map((cls) => (
                <div key={cls.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">{cls.name}</p>
                    <p className="text-sm text-muted-foreground">{cls.subject}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{cls.attendanceToday}/{cls.students}</p>
                    <p className="text-xs text-muted-foreground">Present today</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
