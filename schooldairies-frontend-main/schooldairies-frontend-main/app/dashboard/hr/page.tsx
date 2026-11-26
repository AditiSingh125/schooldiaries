'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Calendar, Award, IndianRupee, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const stats = [
  { title: 'Total Staff', value: '142', change: '89 Teachers · 53 Ops', icon: Users, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'On Leave Today', value: '5', change: '3 approved · 2 emergency', icon: Calendar, color: 'text-amber-600', bg: 'bg-amber-50' },
  { title: 'Leaves Processing', value: '2', change: 'Awaiting approvals', icon: Clock, color: 'text-teal-600', bg: 'bg-teal-50' },
  { title: 'Monthly Payroll', value: '₹34.6L', change: 'YTD processed correctly', icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

const initialLeaveRequests = [
  { id: 1, name: 'Mrs. Priya Sharma', role: 'Mathematics Teacher', type: 'Casual Leave', from: 'Jun 8', to: 'Jun 9', days: 2, reason: 'Family engagement out of state', status: 'pending' },
  { id: 2, name: 'Mr. Rajesh Nair', role: 'Physics Teacher', type: 'Sick Leave', from: 'Jun 12', to: 'Jun 12', days: 1, reason: 'Dental appointment schedule', status: 'pending' },
  { id: 3, name: 'Mrs. Sunita Patel', role: 'HOD Science', type: 'Casual Leave', from: 'Jun 3', to: 'Jun 3', days: 1, reason: 'Personal document work', status: 'approved' },
];

export default function HRDashboard() {
  const [requests, setRequests] = useState(initialLeaveRequests);

  const handleApprove = (id: number) => {
    setRequests(requests.map(r => r.id === id ? { ...r, status: 'approved' } : r));
    toast.success('Leave request approved');
  };

  const handleReject = (id: number) => {
    setRequests(requests.map(r => r.id === id ? { ...r, status: 'rejected' } : r));
    toast.error('Leave request rejected');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">HR & Payroll Dashboard</h1>
        <p className="text-muted-foreground">Manage employee directory, leave applications, and monthly salaries</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{s.title}</p>
                      <p className="text-2xl font-bold mt-1">{s.value}</p>
                      <p className="text-xs text-muted-foreground mt-1">{s.change}</p>
                    </div>
                    <div className={`size-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                      <Icon className={`size-5 ${s.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Leave Requests</CardTitle>
            <CardDescription>Review and approve pending leave requests</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {requests.map((req) => (
              <div key={req.id} className="p-4 rounded-lg border space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-sm">{req.name}</h3>
                    <p className="text-xs text-muted-foreground">{req.role}</p>
                  </div>
                  <Badge variant={req.status === 'approved' ? 'default' : req.status === 'pending' ? 'outline' : 'destructive'}>
                    {req.status}
                  </Badge>
                </div>
                <div className="flex justify-between items-center text-xs text-muted-foreground bg-muted/30 p-2 rounded">
                  <span>Type: <strong>{req.type}</strong></span>
                  <span>Duration: <strong>{req.from} → {req.to} ({req.days} days)</strong></span>
                </div>
                <p className="text-xs text-muted-foreground">Reason: {req.reason}</p>
                {req.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button size="xs" onClick={() => handleApprove(req.id)} className="gap-1"><CheckCircle className="size-3" /> Approve</Button>
                    <Button size="xs" variant="outline" onClick={() => handleReject(req.id)} className="gap-1"><XCircle className="size-3" /> Reject</Button>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payroll Cycle</CardTitle>
            <CardDescription>Salary execution for the active month</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 rounded-lg border text-sm space-y-2">
              <div className="flex justify-between">
                <span>Month</span>
                <strong className="font-medium">June 2026</strong>
              </div>
              <div className="flex justify-between">
                <span>Status</span>
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Processing</Badge>
              </div>
              <div className="flex justify-between text-xs">
                <span>Expected payout date</span>
                <span>June 30, 2026</span>
              </div>
              <Button size="sm" className="w-full mt-2">Generate Payslips</Button>
            </div>
            <div className="p-3 rounded-lg border text-sm space-y-2">
              <div className="font-semibold mb-1">Employee Appraisals</div>
              <p className="text-xs text-muted-foreground">4 employees are due for their appraisals this month.</p>
              <Button size="sm" variant="outline" className="w-full">Open Appraisals Tracker</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
