"use client";

/**
 * Principal Dashboard - Overview with KPIs, colorful charts, and recent activity
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, ClipboardCheck, IndianRupee, GraduationCap, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { motion } from 'motion/react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts';

const statsCards = [
  { title: 'Total Students', value: '1,248', change: '+12', changeType: 'increase' as const, icon: Users, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'Present Today', value: '1,187', change: '95.1%', changeType: 'increase' as const, icon: ClipboardCheck, color: 'text-green-600', bg: 'bg-green-50' },
  { title: 'Fee Collected', value: '₹45.2L', change: '+8.2%', changeType: 'increase' as const, icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { title: 'Total Teachers', value: '89', change: '+3', changeType: 'increase' as const, icon: GraduationCap, color: 'text-purple-600', bg: 'bg-purple-50' },
];

const attendanceData = [
  { day: 'Mon', present: 1180, absent: 68 },
  { day: 'Tue', present: 1195, absent: 53 },
  { day: 'Wed', present: 1187, absent: 61 },
  { day: 'Thu', present: 1202, absent: 46 },
  { day: 'Fri', present: 1190, absent: 58 },
];

const feeData = [
  { name: 'Collected', value: 75, color: '#10b981' },
  { name: 'Pending', value: 18, color: '#f59e0b' },
  { name: 'Waived', value: 7, color: '#6366f1' },
];

const subjectPerformance = [
  { subject: 'Math', avg: 78, color: '#3b82f6' },
  { subject: 'Science', avg: 82, color: '#10b981' },
  { subject: 'English', avg: 85, color: '#8b5cf6' },
  { subject: 'History', avg: 74, color: '#f59e0b' },
  { subject: 'Computer', avg: 90, color: '#06b6d4' },
  { subject: 'PE', avg: 95, color: '#ec4899' },
];

const feeMonthlyData = [
  { month: 'Jan', collected: 38, pending: 12 },
  { month: 'Feb', collected: 42, pending: 8 },
  { month: 'Mar', collected: 45, pending: 5 },
  { month: 'Apr', collected: 43, pending: 7 },
  { month: 'May', collected: 45, pending: 5 },
];

const atRiskStudents = [
  { id: 1, name: 'Rahul Kumar', class: 'Class 10-A', issue: 'Attendance < 75%', severity: 'high' },
  { id: 2, name: 'Priya Sharma', class: 'Class 9-B', issue: '3 consecutive absences', severity: 'medium' },
  { id: 3, name: 'Amit Patel', class: 'Class 8-A', issue: 'Fee overdue 30+ days', severity: 'high' },
];

const recentActivity = [
  { id: 1, action: 'New admission approved', user: 'Rajesh Admin', time: '10 minutes ago', dot: 'bg-teal-500' },
  { id: 2, action: 'Exam schedule published', user: 'Meera Teacher', time: '1 hour ago', dot: 'bg-green-500' },
  { id: 3, action: 'Leave request approved', user: 'Sunil HR', time: '2 hours ago', dot: 'bg-yellow-500' },
  { id: 4, action: 'Fee payment received', user: 'Kavita Parent', time: '3 hours ago', dot: 'bg-emerald-500' },
];

const RADIAN = Math.PI / 180;
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
  if (percent < 0.08) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight="bold">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function PrincipalDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Principal Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your school overview for today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <div className={`size-9 rounded-xl ${stat.bg} flex items-center justify-center`}>
                    <Icon className={`size-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    {stat.changeType === 'increase' ? (
                      <TrendingUp className="size-3 text-green-500" />
                    ) : (
                      <TrendingDown className="size-3 text-red-500" />
                    )}
                    <span className={stat.changeType === 'increase' ? 'text-green-500' : 'text-red-500'}>
                      {stat.change}
                    </span>
                    <span>from last month</span>
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Weekly Attendance Bar Chart */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Weekly Attendance</CardTitle>
            <CardDescription>Student presence vs absence this week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={attendanceData} id="attendance-bar-chart">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="day" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="present" name="Present" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="absent" name="Absent" fill="#f87171" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Fee Distribution Pie */}
        <Card>
          <CardHeader>
            <CardTitle>Fee Status</CardTitle>
            <CardDescription>Current term collection breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={feeData}
                  cx="50%"
                  cy="45%"
                  outerRadius={90}
                  innerRadius={45}
                  dataKey="value"
                  paddingAngle={3}
                  labelLine={false}
                  label={renderCustomLabel}
                >
                  {feeData.map((entry, index) => (
                    <Cell key={`fee-slice-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                  formatter={(v: number) => `${v}%`}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Subject Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Subject Performance</CardTitle>
            <CardDescription>Average scores across all classes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={subjectPerformance} id="subject-perf-chart" layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} className="text-xs" tickFormatter={(v) => `${v}%`} />
                <YAxis dataKey="subject" type="category" className="text-xs" width={60} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(v: number) => `${v}%`} />
                <Bar dataKey="avg" name="Avg Score" radius={[0, 6, 6, 0]}>
                  {subjectPerformance.map((entry, index) => (
                    <Cell key={`subj-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Fee Collection Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Fee Collection Trend</CardTitle>
            <CardDescription>Monthly collection vs pending (in lakhs)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={feeMonthlyData} id="fee-line-chart">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Legend />
                <Line type="monotone" dataKey="collected" name="Collected" stroke="#10b981" strokeWidth={2.5} dot={{ r: 5, fill: '#10b981' }} />
                <Line type="monotone" dataKey="pending" name="Pending" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 5, fill: '#f59e0b' }} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* At-Risk Students */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="size-5 text-amber-500" />
              At-Risk Students (AI-Detected)
            </CardTitle>
            <CardDescription>Students requiring immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {atRiskStudents.map((student) => (
                <div key={student.id} className="flex items-start justify-between p-3 rounded-lg border hover:bg-muted/20 transition-colors">
                  <div className="space-y-1">
                    <p className="font-medium">{student.name}</p>
                    <p className="text-sm text-muted-foreground">{student.class}</p>
                    <p className="text-sm">{student.issue}</p>
                  </div>
                  <Badge variant={student.severity === 'high' ? 'destructive' : 'outline'}>
                    {student.severity === 'high' ? 'High Risk' : 'Medium'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates across the school</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex gap-3">
                  <div className={`size-2 rounded-full ${activity.dot} mt-2 flex-shrink-0`} />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">
                      by {activity.user} • {activity.time}
                    </p>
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
