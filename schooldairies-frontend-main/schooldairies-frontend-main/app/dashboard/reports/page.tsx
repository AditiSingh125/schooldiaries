"use client";

import { motion } from 'motion/react';
import { FileText, Download, TrendingUp, Users, IndianRupee, ClipboardCheck, Calendar, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const reportCategories = [
  {
    category: 'Academic Reports',
    icon: TrendingUp,
    color: 'bg-teal-500',
    reports: [
      { name: 'Student Performance Summary', desc: 'Class-wise results & grade distribution', format: 'PDF/Excel' },
      { name: 'Subject-wise Analysis', desc: 'Detailed subject performance metrics', format: 'Excel' },
      { name: 'Topper\'s Report', desc: 'Rank holders per class and section', format: 'PDF' },
      { name: 'Progress Card', desc: 'Individual student progress cards', format: 'PDF' },
    ],
  },
  {
    category: 'Attendance Reports',
    icon: ClipboardCheck,
    color: 'bg-green-500',
    reports: [
      { name: 'Daily Attendance Register', desc: 'Class-wise daily attendance', format: 'PDF/Excel' },
      { name: 'Monthly Absentee Report', desc: 'Students with <75% attendance', format: 'Excel' },
      { name: 'Teacher Attendance', desc: 'Staff attendance summary', format: 'Excel' },
      { name: 'Leave Summary', desc: 'Leave applications by category', format: 'PDF' },
    ],
  },
  {
    category: 'Financial Reports',
    icon: IndianRupee,
    color: 'bg-emerald-500',
    reports: [
      { name: 'Fee Collection Report', desc: 'Term-wise fee collection status', format: 'Excel' },
      { name: 'Outstanding Dues', desc: 'Students with pending fees', format: 'PDF/Excel' },
      { name: 'Concession Report', desc: 'Fee waivers and scholarship summary', format: 'Excel' },
      { name: 'Income Statement', desc: 'Monthly revenue & expense summary', format: 'PDF' },
    ],
  },
  {
    category: 'HR Reports',
    icon: Users,
    color: 'bg-purple-500',
    reports: [
      { name: 'Staff Directory', desc: 'Complete staff information', format: 'Excel' },
      { name: 'Payroll Summary', desc: 'Monthly payroll with deductions', format: 'PDF/Excel' },
      { name: 'Increment Report', desc: 'Annual salary increment history', format: 'Excel' },
      { name: 'Experience Report', desc: 'Staff experience & qualification', format: 'Excel' },
    ],
  },
];

const recentReports = [
  { name: 'May 2026 Fee Collection', generated: '2 hours ago', by: 'Rajesh Accountant', status: 'ready' },
  { name: 'Q1 Academic Performance', generated: 'Yesterday', by: 'Meera Teacher', status: 'ready' },
  { name: 'April Attendance Summary', generated: '2 days ago', by: 'Principal Office', status: 'ready' },
  { name: 'Staff Payroll - May 2026', generated: '3 days ago', by: 'Sunil HR', status: 'ready' },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">Generate and download comprehensive school reports</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Calendar className="size-4" />Recent Reports</CardTitle>
            <CardDescription>Recently generated reports ready for download</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentReports.map((r, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/20 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-teal-50 flex items-center justify-center">
                      <FileText className="size-4 text-teal-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{r.name}</p>
                      <p className="text-xs text-muted-foreground">by {r.by} • {r.generated}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="gap-1.5">
                    <Download className="size-3" />
                    Download
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart3 className="size-4" />Quick Stats</CardTitle>
            <CardDescription>Report generation activity this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: 'Reports Generated', value: '142', bar: 85 },
                { label: 'PDF Downloads', value: '98', bar: 68 },
                { label: 'Excel Downloads', value: '44', bar: 32 },
                { label: 'Scheduled Reports', value: '12', bar: 15 },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">{s.label}</span>
                    <span className="font-medium">{s.value}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${s.bar}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="h-full bg-gradient-to-r from-teal-500 to-teal-500 rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {reportCategories.map((cat, i) => {
          const Icon = cat.icon;
          return (
            <motion.div key={cat.category} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className={`size-8 rounded-lg ${cat.color} flex items-center justify-center`}>
                      <Icon className="size-4 text-white" />
                    </div>
                    {cat.category}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {cat.reports.map((r) => (
                      <div key={r.name} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/20 transition-colors group">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{r.name}</p>
                          <p className="text-xs text-muted-foreground">{r.desc}</p>
                        </div>
                        <div className="flex items-center gap-2 ml-3">
                          <Badge variant="outline" className="text-xs">{r.format}</Badge>
                          <Button size="sm" variant="ghost" className="size-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Download className="size-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
