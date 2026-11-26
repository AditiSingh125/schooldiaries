"use client";

import { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, CheckCircle, XCircle, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRoleAccess } from '@/lib/role-access';

const leaveRequests = [
  { id: 1, name: 'Rajan Nair', role: 'Teacher', type: 'Sick Leave', from: 'Jun 3', to: 'Jun 5', days: 3, reason: 'Medical appointment', status: 'pending', applied: '1 hour ago' },
  { id: 2, name: 'Anita Desai', role: 'Teacher', type: 'Casual Leave', from: 'Jun 8', to: 'Jun 8', days: 1, reason: 'Personal work', status: 'approved', applied: 'Yesterday' },
  { id: 3, name: 'Vinod Gupta', role: 'PE Teacher', type: 'Earned Leave', from: 'Jun 12', to: 'Jun 14', days: 3, reason: 'Family function', status: 'pending', applied: '2 days ago' },
  { id: 4, name: 'Lakshmi Iyer', role: 'CS Teacher', type: 'Maternity Leave', from: 'Jun 20', to: 'Aug 20', days: 62, reason: 'Maternity', status: 'approved', applied: '1 week ago' },
  { id: 5, name: 'Amit Sharma', role: 'Teacher', type: 'Sick Leave', from: 'May 28', to: 'May 29', days: 2, reason: 'Fever and cold', status: 'rejected', applied: '1 week ago' },
];

const leaveBalance = [
  { type: 'Casual Leave', total: 12, used: 4, remaining: 8 },
  { type: 'Sick Leave', total: 10, used: 2, remaining: 8 },
  { type: 'Earned Leave', total: 15, used: 8, remaining: 7 },
  { type: 'Special Leave', total: 5, used: 0, remaining: 5 },
];

export default function LeavesPage() {
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const { role, isAdmin, isTeacher } = useRoleAccess();
  const canApprove = isAdmin || role === 'hr_manager' || role === 'school_chain_admin';
  const canApply = isTeacher;
  const filtered = leaveRequests.filter(r => filter === 'all' || r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{isTeacher ? 'My Leaves' : 'Leave Management'}</h1>
          <p className="text-muted-foreground">{canApprove ? 'Manage staff leave requests and balances' : 'View and apply for leaves'}</p>
        </div>
        {(canApply || canApprove) && (
          <Button className="gap-2">
            <Plus className="size-4" />
            Apply Leave
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Pending Requests', value: '2', icon: Clock, bg: 'bg-yellow-50', color: 'text-yellow-600' },
          { label: 'Approved This Month', value: '8', icon: CheckCircle, bg: 'bg-green-50', color: 'text-green-600' },
          { label: 'Rejected', value: '1', icon: XCircle, bg: 'bg-red-50', color: 'text-red-600' },
          { label: 'On Leave Today', value: '3', icon: Calendar, bg: 'bg-teal-50', color: 'text-teal-600' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{s.label}</p>
                      <p className="text-2xl font-bold mt-1">{s.value}</p>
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
        <div className="md:col-span-2 space-y-4">
          <div className="flex gap-2">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-sm capitalize transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'border hover:bg-muted'}`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filtered.map((req, i) => (
              <motion.div key={req.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                <Card>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white text-sm font-bold">
                          {req.name.split(' ').map(n => n[0]).join('').slice(0,2)}
                        </div>
                        <div>
                          <p className="font-semibold">{req.name}</p>
                          <p className="text-xs text-muted-foreground">{req.role} • Applied {req.applied}</p>
                        </div>
                      </div>
                      <Badge variant={req.status === 'approved' ? 'default' : req.status === 'pending' ? 'outline' : 'destructive'}>
                        {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                      </Badge>
                    </div>
                    <div className="mt-3 flex items-center gap-6 text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">{req.type}</span>
                      <span>{req.from} → {req.to} ({req.days} day{req.days > 1 ? 's' : ''})</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{req.reason}</p>
                    {req.status === 'pending' && canApprove && (
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" className="gap-1.5"><CheckCircle className="size-3" />Approve</Button>
                        <Button size="sm" variant="outline" className="gap-1.5"><XCircle className="size-3" />Reject</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>My Leave Balance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {leaveBalance.map((lb) => (
                <div key={lb.type}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">{lb.type}</span>
                    <span className="font-medium">{lb.remaining}/{lb.total}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-teal-500 to-teal-500 rounded-full"
                      style={{ width: `${(lb.remaining / lb.total) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{lb.used} used</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
