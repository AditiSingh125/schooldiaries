"use client";

import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Plus, Phone, Mail, MoreVertical, GraduationCap, Users, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useRoleAccess } from '@/lib/role-access';

const teachers = [
  { id: 1, name: 'Meera Krishnamurthy', subject: 'Mathematics', class: '9, 10, 11', experience: '12 years', phone: '+91 98765 11001', email: 'm.krishna@school.com', status: 'active', students: 148 },
  { id: 2, name: 'Suresh Patel', subject: 'Physics', class: '11, 12', experience: '8 years', phone: '+91 98765 11002', email: 's.patel@school.com', status: 'active', students: 96 },
  { id: 3, name: 'Anita Desai', subject: 'English Literature', class: '8, 9, 10', experience: '15 years', phone: '+91 98765 11003', email: 'a.desai@school.com', status: 'active', students: 180 },
  { id: 4, name: 'Rajan Nair', subject: 'Chemistry', class: '11, 12', experience: '6 years', phone: '+91 98765 11004', email: 'r.nair@school.com', status: 'on_leave', students: 92 },
  { id: 5, name: 'Kavitha Sundaram', subject: 'Biology', class: '9, 10, 11, 12', experience: '10 years', phone: '+91 98765 11005', email: 'k.sundaram@school.com', status: 'active', students: 204 },
  { id: 6, name: 'Amit Sharma', subject: 'History & Civics', class: '8, 9', experience: '7 years', phone: '+91 98765 11006', email: 'a.sharma@school.com', status: 'active', students: 120 },
  { id: 7, name: 'Lakshmi Iyer', subject: 'Computer Science', class: '10, 11, 12', experience: '9 years', phone: '+91 98765 11007', email: 'l.iyer@school.com', status: 'active', students: 112 },
  { id: 8, name: 'Vinod Gupta', subject: 'Physical Education', class: 'All Classes', experience: '14 years', phone: '+91 98765 11008', email: 'v.gupta@school.com', status: 'active', students: 320 },
];

export default function TeachersPage() {
  const [search, setSearch] = useState('');
  const { role, isAdmin } = useRoleAccess();
  const canAdd = isAdmin || role === 'hr_manager';
  const filtered = teachers.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Teachers</h1>
          <p className="text-muted-foreground">{canAdd ? 'Manage teaching staff and assignments' : 'Teaching staff directory'}</p>
        </div>
        {canAdd && (
          <Button className="gap-2">
            <Plus className="size-4" />
            Add Teacher
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: 'Total Teachers', value: '89', icon: GraduationCap, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Active Today', value: '82', icon: Clock, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Total Students Taught', value: '1,248', icon: Users, color: 'text-teal-600', bg: 'bg-teal-50' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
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

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder="Search teachers..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <span className="text-sm text-muted-foreground ml-auto">{filtered.length} teachers</span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((teacher, i) => (
              <motion.div
                key={teacher.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-4 p-4 rounded-xl border hover:shadow-md transition-all"
              >
                <Avatar className="size-12">
                  <AvatarFallback className="bg-gradient-to-br from-purple-500 to-teal-600 text-white">
                    {teacher.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold truncate">{teacher.name}</p>
                    <Badge variant={teacher.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                      {teacher.status === 'active' ? 'Active' : 'On Leave'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{teacher.subject}</p>
                  <p className="text-xs text-muted-foreground mt-1">Classes: {teacher.class} • {teacher.students} students • {teacher.experience}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <a href={`tel:${teacher.phone}`} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                      <Phone className="size-3" />
                      {teacher.phone}
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
