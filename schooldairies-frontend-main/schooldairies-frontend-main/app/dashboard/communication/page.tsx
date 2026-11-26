"use client";

import { useState } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, Send, Bell, Users, Search, Plus, Circle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';

const conversations = [
  { id: 1, name: 'Kavita Mehta (Parent)', last: 'Thank you for the update on Arjun\'s progress.', time: '2m', unread: 0, avatar: 'KM', online: true },
  { id: 2, name: 'Class 10-A Group', last: 'Tomorrow\'s math exam will be in Hall 3', time: '15m', unread: 3, avatar: '10A', online: false },
  { id: 3, name: 'Suresh Patel (Teacher)', last: 'The lab equipment has been ordered.', time: '1h', unread: 0, avatar: 'SP', online: true },
  { id: 4, name: 'Rajesh Kumar (Parent)', last: 'Can we schedule a meeting this week?', time: '3h', unread: 1, avatar: 'RK', online: false },
  { id: 5, name: 'All Staff', last: 'Staff meeting on Friday at 3 PM.', time: 'Yesterday', unread: 0, avatar: 'AS', online: false },
  { id: 6, name: 'Priya Sharma (Parent)', last: 'Fee receipt received, thank you!', time: 'Yesterday', unread: 0, avatar: 'PS', online: false },
];

const messages = [
  { id: 1, sender: 'Kavita Mehta', text: 'Good morning! I wanted to ask about Arjun\'s recent performance in Mathematics.', time: '09:12', isMe: false },
  { id: 2, sender: 'Me', text: 'Good morning! Arjun has been performing well. His last test score was 87/100.', time: '09:15', isMe: true },
  { id: 3, sender: 'Kavita Mehta', text: 'That\'s great to hear! Is there anything he needs to improve on?', time: '09:16', isMe: false },
  { id: 4, sender: 'Me', text: 'He should focus more on algebra. I\'ve shared some practice worksheets with him.', time: '09:18', isMe: true },
  { id: 5, sender: 'Kavita Mehta', text: 'Thank you for the update on Arjun\'s progress.', time: '09:20', isMe: false },
];

const announcements = [
  { id: 1, title: 'Annual Sports Day - June 15', audience: 'All Students & Parents', sent: '2 hours ago', reach: 1248 },
  { id: 2, title: 'Exam Schedule Published', audience: 'Class 10, 11, 12', sent: 'Yesterday', reach: 480 },
  { id: 3, title: 'Parent-Teacher Meeting', audience: 'All Parents', sent: '2 days ago', reach: 890 },
  { id: 4, title: 'Library Holiday Closure', audience: 'All Students', sent: '1 week ago', reach: 1248 },
];

export default function CommunicationPage() {
  const [selected, setSelected] = useState(conversations[0]);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'messages' | 'announcements'>('messages');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Communication</h1>
          <p className="text-muted-foreground">Messages and announcements</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Bell className="size-4" />
            Send Notification
          </Button>
          <Button className="gap-2">
            <Plus className="size-4" />
            New Message
          </Button>
        </div>
      </div>

      <div className="flex gap-2 border-b">
        {(['messages', 'announcements'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${activeTab === tab ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'messages' ? (
        <div className="grid grid-cols-12 gap-4 h-[600px]">
          {/* Conversation list */}
          <Card className="col-span-4 overflow-hidden flex flex-col">
            <CardHeader className="p-3 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input placeholder="Search..." className="pl-9 h-9" />
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-y-auto">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelected(conv)}
                  className={`w-full flex items-center gap-3 px-3 py-3 hover:bg-muted/40 transition-colors text-left border-b last:border-0 ${selected.id === conv.id ? 'bg-muted/50' : ''}`}
                >
                  <div className="relative">
                    <Avatar className="size-9">
                      <AvatarFallback className="text-xs bg-gradient-to-br from-teal-500 to-teal-600 text-white">{conv.avatar}</AvatarFallback>
                    </Avatar>
                    {conv.online && <Circle className="absolute bottom-0 right-0 size-2.5 fill-green-500 text-green-500" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium truncate">{conv.name}</span>
                      <span className="text-xs text-muted-foreground flex-shrink-0 ml-1">{conv.time}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{conv.last}</p>
                  </div>
                  {conv.unread > 0 && (
                    <span className="size-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center flex-shrink-0">
                      {conv.unread}
                    </span>
                  )}
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Chat */}
          <Card className="col-span-8 flex flex-col overflow-hidden">
            <CardHeader className="p-4 border-b">
              <div className="flex items-center gap-3">
                <Avatar className="size-9">
                  <AvatarFallback className="bg-gradient-to-br from-teal-500 to-teal-600 text-white text-xs">{selected.avatar}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-sm">{selected.name}</p>
                  <p className="text-xs text-muted-foreground">{selected.online ? 'Online' : 'Offline'}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${msg.isMe ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-muted rounded-bl-sm'}`}>
                    <p>{msg.text}</p>
                    <p className={`text-xs mt-1 ${msg.isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>{msg.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Type a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="resize-none min-h-[40px] max-h-[120px]"
                  rows={1}
                />
                <Button className="size-10 p-0 flex-shrink-0">
                  <Send className="size-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Send Announcement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input placeholder="Announcement title..." />
              <Textarea placeholder="Write your announcement..." rows={4} />
              <div className="flex items-center gap-3">
                <select className="border rounded-lg px-3 py-2 text-sm bg-background flex-1">
                  <option>All Students</option>
                  <option>All Parents</option>
                  <option>All Teachers</option>
                  <option>All Staff</option>
                  <option>Class 10</option>
                  <option>Class 11</option>
                  <option>Class 12</option>
                </select>
                <Button className="gap-2"><Send className="size-4" />Send</Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {announcements.map((ann, i) => (
              <motion.div key={ann.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <Card>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-lg bg-teal-50 flex items-center justify-center">
                          <Bell className="size-4 text-teal-600" />
                        </div>
                        <div>
                          <p className="font-medium">{ann.title}</p>
                          <p className="text-xs text-muted-foreground">{ann.audience} • Sent {ann.sent}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="gap-1">
                          <Users className="size-3" />
                          {ann.reach.toLocaleString()} reached
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
