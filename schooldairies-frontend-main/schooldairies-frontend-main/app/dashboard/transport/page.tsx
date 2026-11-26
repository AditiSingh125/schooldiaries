"use client";

import { motion } from 'motion/react';
import { Bus, MapPin, Users, Clock, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRoleAccess } from '@/lib/role-access';

const buses = [
  { id: 1, number: 'MH-01-AB-1234', route: 'Route 1 - Bandra to School', driver: 'Mohan Yadav', phone: '+91 98765 22001', students: 42, capacity: 50, status: 'on_route', eta: '8 min', lastStop: 'Bandra West', nextStop: 'School Gate' },
  { id: 2, number: 'MH-01-CD-5678', route: 'Route 2 - Andheri to School', driver: 'Suresh Kumar', phone: '+91 98765 22002', students: 38, capacity: 50, status: 'arrived', eta: 'Arrived', lastStop: 'School Gate', nextStop: '-' },
  { id: 3, number: 'MH-01-EF-9012', route: 'Route 3 - Juhu to School', driver: 'Ramesh Patel', phone: '+91 98765 22003', students: 35, capacity: 45, status: 'on_route', eta: '22 min', lastStop: 'Juhu Beach', nextStop: 'Vile Parle' },
  { id: 4, number: 'MH-01-GH-3456', route: 'Route 4 - Malad to School', driver: 'Dinesh Sharma', phone: '+91 98765 22004', students: 28, capacity: 40, status: 'delayed', eta: '35 min', lastStop: 'Malad Station', nextStop: 'Goregaon' },
  { id: 5, number: 'MH-01-IJ-7890', route: 'Route 5 - Kandivali to School', driver: 'Prakash Verma', phone: '+91 98765 22005', students: 45, capacity: 50, status: 'arrived', eta: 'Arrived', lastStop: 'School Gate', nextStop: '-' },
];

export default function TransportPage() {
  const { role, isAdmin, isStudent, isParent } = useRoleAccess();
  const canManage = isAdmin || role === 'transport_officer';
  const isPersonal = isStudent || isParent;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{isPersonal ? 'My Bus Route' : 'Transport Management'}</h1>
        <p className="text-muted-foreground">{canManage ? 'Real-time bus tracking and transport management' : 'Track school bus routes and schedules'}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total Buses', value: '12', icon: Bus, bg: 'bg-teal-50', color: 'text-teal-600' },
          { label: 'On Route', value: '7', icon: MapPin, bg: 'bg-green-50', color: 'text-green-600' },
          { label: 'Students Using Bus', value: '482', icon: Users, bg: 'bg-teal-50', color: 'text-teal-600' },
          { label: 'Delayed', value: '1', icon: Clock, bg: 'bg-red-50', color: 'text-red-600' },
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

      {/* Mock Map */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="size-4 text-teal-600" />
            Live Bus Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48 bg-gradient-to-br from-blue-50 to-green-50 rounded-xl flex items-center justify-center border-2 border-dashed border-teal-200 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="absolute border border-gray-400" style={{ left: `${i * 12.5}%`, top: 0, bottom: 0, width: '1px' }} />
              ))}
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="absolute border border-gray-400" style={{ top: `${i * 25}%`, left: 0, right: 0, height: '1px' }} />
              ))}
            </div>
            {/* Fake bus markers */}
            {[{ x: '20%', y: '40%', label: 'RT1' }, { x: '45%', y: '60%', label: 'RT3' }, { x: '70%', y: '30%', label: 'RT4' }].map((m) => (
              <div key={m.label} className="absolute flex flex-col items-center" style={{ left: m.x, top: m.y }}>
                <div className="size-8 rounded-full bg-teal-600 flex items-center justify-center text-white text-xs font-bold shadow-lg animate-pulse">
                  {m.label}
                </div>
                <div className="size-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-blue-600" />
              </div>
            ))}
            <div className="absolute bottom-4 right-4 bg-white rounded-lg px-3 py-1.5 shadow text-xs text-muted-foreground">
              🗺 Live GPS tracking (demo mode)
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {buses.map((bus, i) => (
          <motion.div key={bus.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}>
            <Card>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`size-12 rounded-xl flex items-center justify-center ${bus.status === 'delayed' ? 'bg-red-100' : bus.status === 'arrived' ? 'bg-green-100' : 'bg-teal-100'}`}>
                      <Bus className={`size-6 ${bus.status === 'delayed' ? 'text-red-600' : bus.status === 'arrived' ? 'text-green-600' : 'text-teal-600'}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{bus.number}</p>
                        <Badge variant={bus.status === 'delayed' ? 'destructive' : bus.status === 'arrived' ? 'default' : 'secondary'}>
                          {bus.status === 'on_route' ? 'On Route' : bus.status === 'arrived' ? 'Arrived' : 'Delayed'}
                        </Badge>
                        {bus.status === 'delayed' && <AlertCircle className="size-4 text-red-500" />}
                      </div>
                      <p className="text-sm text-muted-foreground">{bus.route}</p>
                      <p className="text-xs text-muted-foreground">Driver: {bus.driver} • {bus.phone}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <Users className="size-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{bus.students}/{bus.capacity}</span>
                    </div>
                    {bus.status !== 'arrived' && (
                      <p className="text-sm font-medium text-teal-600 mt-1">ETA: {bus.eta}</p>
                    )}
                    <p className="text-xs text-muted-foreground">Next: {bus.nextStop}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
