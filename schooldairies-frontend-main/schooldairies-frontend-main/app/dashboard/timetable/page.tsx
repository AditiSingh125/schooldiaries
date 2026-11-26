"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Download } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PERIODS = [
  { n: 1, time: '08:00–08:45' },
  { n: 2, time: '08:50–09:35' },
  { n: 3, time: '09:40–10:25' },
  { n: 4, time: '10:45–11:30' },
  { n: 5, time: '11:35–12:20' },
  { n: 6, time: '13:00–13:45' },
  { n: 7, time: '13:50–14:35' },
  { n: 8, time: '14:40–15:25' },
];

type Cell = { subject: string; teacher: string };
type Week = Record<string, Cell[]>;

const timetables: Record<string, Week> = {
  '10-A': {
    Monday:    [
      { subject:'Mathematics', teacher:'Mr. Rajesh'  },
      { subject:'English',     teacher:'Mrs. Priya'  },
      { subject:'Physics',     teacher:'Dr. Amit'    },
      { subject:'Chemistry',   teacher:'Dr. Sunita'  },
      { subject:'Biology',     teacher:'Ms. Kavita'  },
      { subject:'P.E.',        teacher:'Mr. Vikram'  },
      { subject:'Mathematics', teacher:'Mr. Rajesh'  },
      { subject:'Library',     teacher:'Ms. Anita'   },
    ],
    Tuesday:   [
      { subject:'English',     teacher:'Mrs. Priya'  },
      { subject:'Mathematics', teacher:'Mr. Rajesh'  },
      { subject:'Chemistry',   teacher:'Dr. Sunita'  },
      { subject:'Physics',     teacher:'Dr. Amit'    },
      { subject:'Art',         teacher:'Mr. Suresh'  },
      { subject:'Biology',     teacher:'Ms. Kavita'  },
      { subject:'English',     teacher:'Mrs. Priya'  },
      { subject:'Mathematics', teacher:'Mr. Rajesh'  },
    ],
    Wednesday: [
      { subject:'Physics',     teacher:'Dr. Amit'    },
      { subject:'Biology',     teacher:'Ms. Kavita'  },
      { subject:'Mathematics', teacher:'Mr. Rajesh'  },
      { subject:'English',     teacher:'Mrs. Priya'  },
      { subject:'Chemistry',   teacher:'Dr. Sunita'  },
      { subject:'Computer',    teacher:'Mr. Ravi'    },
      { subject:'P.E.',        teacher:'Mr. Vikram'  },
      { subject:'Chemistry',   teacher:'Dr. Sunita'  },
    ],
    Thursday:  [
      { subject:'Chemistry',   teacher:'Dr. Sunita'  },
      { subject:'Physics',     teacher:'Dr. Amit'    },
      { subject:'English',     teacher:'Mrs. Priya'  },
      { subject:'Mathematics', teacher:'Mr. Rajesh'  },
      { subject:'Computer',    teacher:'Mr. Ravi'    },
      { subject:'Biology',     teacher:'Ms. Kavita'  },
      { subject:'Mathematics', teacher:'Mr. Rajesh'  },
      { subject:'English',     teacher:'Mrs. Priya'  },
    ],
    Friday:    [
      { subject:'Biology',     teacher:'Ms. Kavita'  },
      { subject:'Chemistry',   teacher:'Dr. Sunita'  },
      { subject:'P.E.',        teacher:'Mr. Vikram'  },
      { subject:'Physics',     teacher:'Dr. Amit'    },
      { subject:'Mathematics', teacher:'Mr. Rajesh'  },
      { subject:'English',     teacher:'Mrs. Priya'  },
      { subject:'Art',         teacher:'Mr. Suresh'  },
      { subject:'Biology',     teacher:'Ms. Kavita'  },
    ],
    Saturday:  [
      { subject:'Mathematics', teacher:'Mr. Rajesh'  },
      { subject:'English',     teacher:'Mrs. Priya'  },
      { subject:'Revision',    teacher:'All Teachers'},
      { subject:'Revision',    teacher:'All Teachers'},
      { subject:'Assembly',    teacher:''            },
      { subject:'—',           teacher:''            },
      { subject:'—',           teacher:''            },
      { subject:'—',           teacher:''            },
    ],
  },
};

const subjectColors: Record<string, string> = {
  Mathematics: 'bg-teal-50 text-teal-700 border-teal-200',
  English:     'bg-emerald-50 text-emerald-700 border-emerald-200',
  Physics:     'bg-purple-50 text-purple-700 border-purple-200',
  Chemistry:   'bg-amber-50 text-amber-700 border-amber-200',
  Biology:     'bg-green-50 text-green-700 border-green-200',
  Computer:    'bg-cyan-50 text-cyan-700 border-cyan-200',
  'P.E.':      'bg-orange-50 text-orange-700 border-orange-200',
  Art:         'bg-pink-50 text-pink-700 border-pink-200',
  Library:     'bg-teal-50 text-teal-700 border-teal-200',
  Revision:    'bg-rose-50 text-rose-700 border-rose-200',
  Assembly:    'bg-slate-50 text-slate-600 border-slate-200',
  '—':         'bg-muted text-muted-foreground border-border',
};

const TODAY_SCHEDULE = [
  { period: 1, time:'08:00–08:45', subject:'English',     teacher:'Mrs. Priya',  room:'Room 105', status:'completed' },
  { period: 2, time:'08:50–09:35', subject:'Mathematics', teacher:'Mr. Rajesh',  room:'Room 201', status:'completed' },
  { period: 3, time:'09:40–10:25', subject:'Chemistry',   teacher:'Dr. Sunita',  room:'Lab 2',    status:'ongoing'   },
  { period: 4, time:'10:45–11:30', subject:'Physics',     teacher:'Dr. Amit',    room:'Lab 1',    status:'upcoming'  },
  { period: 5, time:'11:35–12:20', subject:'Art',         teacher:'Mr. Suresh',  room:'Room 108', status:'upcoming'  },
  { period: 6, time:'13:00–13:45', subject:'Biology',     teacher:'Ms. Kavita',  room:'Room 204', status:'upcoming'  },
  { period: 7, time:'13:50–14:35', subject:'English',     teacher:'Mrs. Priya',  room:'Room 105', status:'upcoming'  },
  { period: 8, time:'14:40–15:25', subject:'Mathematics', teacher:'Mr. Rajesh',  room:'Room 201', status:'upcoming'  },
];

export default function TimetablePage() {
  const [selectedClass, setSelectedClass] = useState('10-A');
  const tt = timetables[selectedClass] ?? timetables['10-A'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Timetable</h1>
          <p className="text-muted-foreground">Class {selectedClass} · Academic Year 2025–26</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm"><Download className="size-4 mr-2" />Export</Button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {Object.keys(timetables).map(cls => (
          <Button key={cls} size="sm" variant={selectedClass === cls ? 'default' : 'outline'}
            onClick={() => setSelectedClass(cls)}>Class {cls}</Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today's Schedule – Tuesday, June 3</CardTitle>
          <CardDescription>Class {selectedClass}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {TODAY_SCHEDULE.map(p => (
              <div key={p.period} className={`flex items-center justify-between p-3 rounded-lg border ${p.status === 'ongoing' ? 'bg-primary/5 border-primary' : ''}`}>
                <div className="flex items-center gap-4">
                  <div className="text-center w-8">
                    <div className="font-bold">{p.period}</div>
                    <div className="text-[10px] text-muted-foreground">Per.</div>
                  </div>
                  <div className="h-8 w-px bg-border" />
                  <div>
                    <p className="font-medium text-sm">{p.subject}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="size-3" />{p.time} · {p.teacher} · {p.room}
                    </p>
                  </div>
                </div>
                <Badge variant={p.status === 'completed' ? 'secondary' : p.status === 'ongoing' ? 'default' : 'outline'} className="capitalize">
                  {p.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Timetable</CardTitle>
          <CardDescription>Class {selectedClass}</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-[700px]">
            <thead>
              <tr>
                <th className="border p-2 bg-muted font-semibold text-left w-24">Period / Day</th>
                {DAYS.map(d => <th key={d} className="border p-2 bg-muted font-semibold">{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {PERIODS.map(period => (
                <tr key={period.n}>
                  <td className="border p-2 bg-muted/50 text-center">
                    <div className="font-bold">{period.n}</div>
                    <div className="text-muted-foreground text-[10px]">{period.time}</div>
                  </td>
                  {DAYS.map(day => {
                    const cell = tt[day]?.[period.n - 1];
                    const color = subjectColors[cell?.subject ?? '—'] ?? subjectColors['—'];
                    return (
                      <td key={day} className="border p-1.5">
                        {cell && cell.subject !== '—' ? (
                          <div className={`rounded-md p-1.5 border text-center ${color}`}>
                            <div className="font-semibold">{cell.subject}</div>
                            {cell.teacher && <div className="text-[10px] opacity-70">{cell.teacher}</div>}
                          </div>
                        ) : (
                          <div className="text-center text-muted-foreground">—</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
