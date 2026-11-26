"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Calendar, TrendingUp, Award, IndianRupee, Bell, Bus, BookOpen, Phone } from "lucide-react";

const child = {
  name: "Ananya Sharma",
  class: "Class 10-A",
  roll: "10A01",
  admission: "ADM/2024/001",
  attendance: 95.7,
  avgMarks: 91.2,
  rank: 3,
  totalStudents: 42,
};

const todayClasses = [
  { period: 1, time: "08:00–08:45", subject: "English",     teacher: "Mrs. Priya",  room: "Room 105" },
  { period: 2, time: "08:50–09:35", subject: "Mathematics", teacher: "Mr. Rajesh",  room: "Room 201" },
  { period: 3, time: "09:40–10:25", subject: "Chemistry",   teacher: "Dr. Sunita",  room: "Lab 2"    },
  { period: 4, time: "10:45–11:30", subject: "Physics",     teacher: "Dr. Amit",    room: "Lab 1"    },
  { period: 5, time: "11:35–12:20", subject: "Art",         teacher: "Mr. Suresh",  room: "Room 108" },
];

const notifications = [
  { id: 1, title: "Unit Test 2 Results Published",  body: "Mathematics – 92/100. Grade A+.",  time: "2h ago",  unread: true  },
  { id: 2, title: "Fee Reminder – Term 3",           body: "₹16,000 due by June 30, 2026.",    time: "1d ago",  unread: true  },
  { id: 3, title: "Parent-Teacher Meeting",          body: "Scheduled for June 15 at 10:00 AM.",time: "2d ago", unread: false },
  { id: 4, title: "Attendance Summary – May",        body: "Present 22/23 days. 95.6% rate.",   time: "5d ago", unread: false },
];

const recentResults = [
  { subject: "Mathematics", exam: "Unit Test 2", marks: "92/100", grade: "A+" },
  { subject: "Physics",     exam: "Unit Test 2", marks: "95/100", grade: "A+" },
  { subject: "Chemistry",   exam: "Unit Test 2", marks: "90/100", grade: "A+" },
  { subject: "English",     exam: "Unit Test 2", marks: "88/100", grade: "A"  },
];

const feeTerms = [
  { term: "Term 1 (Apr–Jun)", amount: 16000, paid: true,  date: "May 10, 2026"   },
  { term: "Term 2 (Jul–Sep)", amount: 16000, paid: true,  date: "Apr 28, 2026"   },
  { term: "Term 3 (Oct–Dec)", amount: 16000, paid: false, date: "Due Jun 30, 2026" },
];

const attendanceCalendar = [
  "P","P","P","P","P","W","W","P","P","P","P","A","W","W",
  "P","P","P","P","P","W","W","P","P","P","P","P","W","W",
  "P","P","P",
];

export default function ParentDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl p-6 bg-gradient-to-r from-teal-600 to-purple-600 text-white">
        <p className="text-teal-200 text-sm mb-1">Welcome back, parent of</p>
        <h1 className="text-2xl font-bold">{child.name}</h1>
        <p className="text-teal-200 text-sm mt-1">{child.class} · Roll {child.roll} · {child.admission}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label:"Attendance",  value:`${child.attendance}%`, sub:"This academic year",        icon:Calendar,    color:"text-teal-600"   },
          { label:"Avg Marks",   value:`${child.avgMarks}%`,   sub:"Across all subjects",        icon:TrendingUp,  color:"text-emerald-600"},
          { label:"Class Rank",  value:`${child.rank}rd`,      sub:`Out of ${child.totalStudents} students`, icon:Award, color:"text-amber-600" },
          { label:"Fee Status",  value:"2/3 Paid",             sub:"Term 3 due Jun 30",          icon:IndianRupee, color:"text-teal-600" },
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
        {/* Today's Classes */}
        <Card>
          <CardHeader>
            <CardTitle>Today's Classes</CardTitle>
            <CardDescription>Wednesday, June 3, 2026</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {todayClasses.map(c => (
                <div key={c.period} className="flex items-center gap-3 p-3 rounded-lg border">
                  <div className="text-center w-6">
                    <div className="font-bold text-sm">{c.period}</div>
                  </div>
                  <div className="h-8 w-px bg-border" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{c.subject}</p>
                    <p className="text-xs text-muted-foreground">{c.teacher} · {c.time} · {c.room}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>{notifications.filter(n => n.unread).length} unread</CardDescription>
              </div>
              <Bell className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {notifications.map(n => (
                <div key={n.id} className={`p-3 rounded-lg border space-y-1 ${n.unread ? "bg-primary/5 border-primary/20" : ""}`}>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{n.title}</p>
                    {n.unread && <span className="size-2 rounded-full bg-teal-500 flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground">{n.body}</p>
                  <p className="text-[10px] text-muted-foreground">{n.time}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Exam Results */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Results</CardTitle>
            <CardDescription>Unit Test 2 performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentResults.map(r => (
                <div key={r.subject} className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium text-sm">{r.subject}</p>
                    <p className="text-xs text-muted-foreground">{r.exam}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{r.marks}</p>
                    <Badge variant="outline">{r.grade}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Fee Status */}
        <Card>
          <CardHeader>
            <CardTitle>Fee Status</CardTitle>
            <CardDescription>Academic Year 2025–26</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {feeTerms.map(t => (
                <div key={t.term} className="p-3 rounded-lg border">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-sm">{t.term}</p>
                    <Badge variant={t.paid ? "default" : "destructive"}>{t.paid ? "Paid" : "Due"}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">₹{t.amount.toLocaleString()} · {t.date}</p>
                    {!t.paid && <Button size="sm" className="h-7 text-xs">Pay Now</Button>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Bus Tracker */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>School Bus</CardTitle>
                <CardDescription>Route 4 – Sector 12</CardDescription>
              </div>
              <Bus className="size-4 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 rounded-lg border">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Morning pickup</span>
                  <span className="text-muted-foreground">07:30 AM</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Afternoon drop</span>
                  <span className="text-muted-foreground">03:45 PM</span>
                </div>
              </div>
              <div className="p-3 rounded-lg border flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Driver: Ramesh Kumar</p>
                  <p className="text-xs text-muted-foreground">Bus No. MH 01 AB 1234</p>
                </div>
                <a href="tel:+919876543210">
                  <Button size="sm" variant="outline"><Phone className="size-4 mr-1" />Call</Button>
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Attendance Calendar */}
        <Card>
          <CardHeader>
            <CardTitle>June Attendance</CardTitle>
            <CardDescription>P = Present · A = Absent · W = Weekend</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1.5">
              {["Mo","Tu","We","Th","Fr","Sa","Su"].map(d => (
                <div key={d} className="text-center text-[10px] font-semibold text-muted-foreground py-1">{d}</div>
              ))}
              {attendanceCalendar.map((status, i) => (
                <div key={i} className={`aspect-square rounded-md flex items-center justify-center text-xs font-medium ${
                  status === "P" ? "bg-emerald-100 text-emerald-700" :
                  status === "A" ? "bg-red-100 text-red-600" :
                  "bg-muted text-muted-foreground"
                }`}>
                  {i + 1}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
