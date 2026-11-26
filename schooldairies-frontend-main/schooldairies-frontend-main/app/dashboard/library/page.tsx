"use client";

import { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Search, Plus, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRoleAccess } from '@/lib/role-access';

const books = [
  { id: 1, title: 'Mathematics for Class 12', author: 'R.D. Sharma', category: 'Textbook', available: 3, total: 8, rating: 4.8 },
  { id: 2, title: 'Physics Concepts & Applications', author: 'H.C. Verma', category: 'Textbook', available: 0, total: 5, rating: 4.9 },
  { id: 3, title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', available: 2, total: 4, rating: 4.7 },
  { id: 4, title: 'The Discovery of India', author: 'Jawaharlal Nehru', category: 'History', available: 1, total: 3, rating: 4.5 },
  { id: 5, title: 'Wings of Fire', author: 'A.P.J. Abdul Kalam', category: 'Biography', available: 4, total: 6, rating: 4.9 },
  { id: 6, title: 'Organic Chemistry', author: 'Morrison & Boyd', category: 'Textbook', available: 2, total: 5, rating: 4.6 },
  { id: 7, title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', available: 3, total: 4, rating: 4.8 },
  { id: 8, title: 'Computer Networks', author: 'Tanenbaum', category: 'Technology', available: 1, total: 3, rating: 4.4 },
];

const myBorrowings = [
  { id: 1, title: 'Physics Concepts & Applications', dueDate: 'June 10, 2026', status: 'overdue' },
  { id: 2, title: 'The Alchemist', dueDate: 'June 15, 2026', status: 'due_soon' },
  { id: 3, title: 'Wings of Fire', dueDate: 'June 25, 2026', status: 'ok' },
];

export default function LibraryPage() {
  const [search, setSearch] = useState('');
  const { isAdmin, isStudent } = useRoleAccess();
  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase()) ||
    b.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Library</h1>
          <p className="text-muted-foreground">{isAdmin ? 'Manage the school library catalogue' : 'Browse and borrow books from the school library'}</p>
        </div>
        {isAdmin && (
          <Button className="gap-2">
            <Plus className="size-4" />
            Add Book
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total Books', value: '2,840', color: 'bg-teal-50 text-teal-600' },
          { label: 'Available Now', value: '1,920', color: 'bg-green-50 text-green-600' },
          { label: 'Issued Out', value: '920', color: 'bg-orange-50 text-orange-600' },
          { label: 'My Borrowings', value: '3', color: 'bg-teal-50 text-teal-600' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card>
              <CardContent className="pt-5">
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {myBorrowings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>My Borrowings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {myBorrowings.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-lg bg-teal-50 flex items-center justify-center">
                      <BookOpen className="size-4 text-teal-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{b.title}</p>
                      <p className="text-xs text-muted-foreground">Due: {b.dueDate}</p>
                    </div>
                  </div>
                  <Badge variant={b.status === 'overdue' ? 'destructive' : b.status === 'due_soon' ? 'outline' : 'secondary'}>
                    {b.status === 'overdue' ? 'Overdue' : b.status === 'due_soon' ? 'Due Soon' : 'On Time'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder="Search books, authors..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {filtered.map((book, i) => (
              <motion.div key={book.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                <div className="p-4 border rounded-xl hover:shadow-md transition-all flex flex-col gap-3">
                  <div className="aspect-[3/4] bg-gradient-to-br from-blue-100 to-teal-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="size-10 text-teal-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm leading-tight">{book.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{book.author}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="size-3 text-yellow-400 fill-yellow-400" />
                      <span className="text-xs text-muted-foreground">{book.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant={book.available === 0 ? 'destructive' : 'secondary'} className="text-xs">
                      {book.available === 0 ? 'Unavailable' : `${book.available} avail.`}
                    </Badge>
                    <Button size="sm" variant="outline" className="h-7 text-xs" disabled={book.available === 0}>
                      {book.available === 0 ? 'Reserve' : 'Borrow'}
                    </Button>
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
