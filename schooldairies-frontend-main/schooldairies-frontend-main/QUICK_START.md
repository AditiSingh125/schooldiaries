# Quick Start Guide - School ERP

> Get up and running in 10 minutes! 🚀

## Step 1: Install Dependencies (2 min)

```bash
# Using pnpm (recommended)
pnpm install

# Or using npm
npm install
```

## Step 2: Start Development Server (1 min)

```bash
pnpm dev
```

The app will open at `http://localhost:5173`

## Step 3: Login (1 min)

The login page is pre-filled with demo credentials:

- **Email:** `principal@school.com`
- **Password:** `password123`

Click **"Sign in"** to access the Principal Dashboard.

## Step 4: Explore the Dashboard (5 min)

### Navigation

- **Sidebar:** Click on different menu items (Dashboard, Students, Attendance, etc.)
- **Command Palette:** Press `Cmd+K` (Mac) or `Ctrl+K` (Windows) for quick navigation
- **Theme Toggle:** Click the sun/moon icon in the header to switch themes
- **Notifications:** Click the bell icon to see notifications

### Key Features to Try

1. **Dashboard Charts:**
   - View attendance trends
   - Check fee collection data
   - See at-risk students

2. **Role Switching (for testing):**
   - Logout from the sidebar
   - Login with different roles to see different dashboards

3. **Responsive Design:**
   - Resize your browser to see mobile/tablet layouts
   - Sidebar collapses on smaller screens

## Step 5: Understand the Code Structure (5+ min)

### Most Important Files

```
src/
├── app/
│   ├── App.tsx                           # Main entry point ⭐
│   ├── routes.tsx                        # All routes defined here ⭐
│   │
│   ├── layouts/
│   │   ├── DashboardLayout.tsx           # Main app layout ⭐
│   │   └── AuthLayout.tsx                # Login page layout
│   │
│   ├── pages/
│   │   ├── auth/
│   │   │   └── LoginPage.tsx             # Login form ⭐
│   │   └── dashboard/
│   │       └── principal/
│   │           └── PrincipalDashboard.tsx  # Principal dashboard ⭐
│   │
│   └── components/
│       ├── layout/
│       │   ├── AppSidebar.tsx            # Navigation sidebar ⭐
│       │   ├── AppHeader.tsx             # Top header bar
│       │   └── CommandPalette.tsx        # Cmd+K search
│       └── ui/                            # Reusable UI components (40+ components)
│
├── stores/
│   ├── auth.store.ts                     # Login state & permissions ⭐
│   ├── ui.store.ts                       # Sidebar, theme, modals
│   └── notification.store.ts             # Notifications
│
├── lib/
│   ├── utils.ts                          # Helper functions ⭐
│   ├── api-client.ts                     # API calls (Axios)
│   └── socket.ts                         # WebSocket connection
│
├── config/
│   └── permissions.ts                    # Who can do what ⭐
│
└── types/
    └── index.ts                          # TypeScript types ⭐
```

### Key Concepts

#### 1. Authentication (5 min to understand)

**Login Flow:**

```typescript
// LoginPage.tsx
const { login } = useAuthStore();

// On form submit:
login(user, accessToken, refreshToken);
navigate(getDefaultRoute(user.role)); // Redirects based on role
```

**Check if logged in:**

```typescript
const { isAuthenticated, user } = useAuthStore();

if (isAuthenticated) {
  // Show dashboard
} else {
  // Redirect to login
}
```

**Check permissions:**

```typescript
const { can } = useAuthStore();

if (can('create', 'attendance')) {
  // Show "Mark Attendance" button
}
```

#### 2. Routing (5 min to understand)

**All routes are defined in `src/app/routes.tsx`:**

```typescript
{
  path: 'dashboard',
  element: <DashboardLayout />,  // Protected layout
  children: [
    { path: 'principal', element: <PrincipalDashboard /> },
    { path: 'teacher', element: <TeacherDashboard /> },
    { path: 'students', element: <StudentsPage /> },
    // ...
  ]
}
```

**Navigate programmatically:**

```typescript
import { useNavigate } from 'react-router';

const navigate = useNavigate();
navigate('/dashboard/students');
```

**Get current route:**

```typescript
import { useLocation } from 'react-router';

const location = useLocation();
console.log(location.pathname); // "/dashboard/principal"
```

#### 3. State Management (10 min to understand)

**Use Zustand stores:**

```typescript
// Get user info
const { user, isAuthenticated } = useAuthStore();

// Toggle sidebar
const { toggleSidebar, sidebarOpen } = useUIStore();

// Add notification
const { addNotification } = useNotificationStore();
addNotification({
  userId: user.id,
  type: 'general',
  title: 'Test',
  body: 'This is a test notification',
  priority: 'medium',
  isRead: false,
});
```

**Use TanStack Query for server data:**

```typescript
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

const { data, isLoading, error } = useQuery({
  queryKey: ['students'],
  queryFn: () => apiClient.get('/students'),
});

if (isLoading) return <div>Loading...</div>;
if (error) return <div>Error loading students</div>;

return <div>{data.length} students</div>;
```

#### 4. API Calls (5 min to understand)

**All API calls use the configured Axios client:**

```typescript
import { apiClient } from '@/lib/api-client';

// GET request
const response = await apiClient.get('/students?class=10-A');

// POST request
const response = await apiClient.post('/attendance/mark', {
  classId: '10-A',
  date: '2026-05-26',
  attendance: [{ studentId: '123', status: 'Present' }]
});

// The apiClient automatically:
// - Adds JWT token to headers
// - Handles token refresh if expired
// - Throws errors for failed requests
```

#### 5. Using UI Components (10 min to understand)

**All UI components are in `src/app/components/ui/`:**

```typescript
// Example: Using Button
import { Button } from '@/app/components/ui/button';

<Button variant="default" size="lg">
  Click Me
</Button>

// Variants: default, destructive, outline, secondary, ghost, link
// Sizes: default, sm, lg, icon
```

```typescript
// Example: Using Card
import { Card, CardHeader, CardTitle, CardContent } from '@/app/components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Student Stats</CardTitle>
  </CardHeader>
  <CardContent>
    <p>Total: 1,248 students</p>
  </CardContent>
</Card>
```

```typescript
// Example: Using Dialog (Modal)
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';

<Dialog>
  <DialogTrigger asChild>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Are you sure?</DialogTitle>
    </DialogHeader>
    <p>This action cannot be undone.</p>
  </DialogContent>
</Dialog>
```

---

## Common Tasks

### Task 1: Add a New Page

**1. Create the page component:**

```typescript
// src/app/pages/teachers/TeachersPage.tsx
export function TeachersPage() {
  return (
    <div>
      <h1>Teachers</h1>
      <p>List of all teachers will go here.</p>
    </div>
  );
}
```

**2. Add route in `src/app/routes.tsx`:**

```typescript
import { TeachersPage } from './pages/teachers/TeachersPage';

// Inside dashboard children:
{
  path: 'teachers',
  element: <TeachersPage />,
}
```

**3. Add sidebar link in `src/app/components/layout/AppSidebar.tsx`:**

```typescript
// Add to navItems array
{
  title: 'Teachers',
  icon: GraduationCap,
  href: '/dashboard/teachers',
  keywords: ['staff', 'faculty'],
}
```

Done! Visit `/dashboard/teachers` to see your new page.

---

### Task 2: Fetch Data from API

```typescript
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function StudentsPage() {
  const { data: students, isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const response = await apiClient.get('/students');
      return response.data;
    },
  });

  if (isLoading) {
    return <div>Loading students...</div>;
  }

  return (
    <div>
      <h1>Students ({students.length})</h1>
      <ul>
        {students.map(student => (
          <li key={student.id}>{student.name}</li>
        ))}
      </ul>
    </div>
  );
}
```

---

### Task 3: Create a Form

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';

// Define validation schema
const schema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Invalid email'),
});

type FormData = z.infer<typeof schema>;

export function MyForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (data: FormData) => {
    console.log('Form submitted:', data);
    // Call API here
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register('name')} />
        {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...register('email')} />
        {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
      </div>

      <Button type="submit">Submit</Button>
    </form>
  );
}
```

---

### Task 4: Show a Toast Notification

```typescript
import { toast } from 'sonner';

// Success
toast.success('Student added successfully!');

// Error
toast.error('Failed to save student');

// Info
toast.info('Processing your request...');

// With custom options
toast.success('Saved!', {
  description: 'Your changes have been saved',
  duration: 5000,
});
```

---

### Task 5: Add a New Store (Zustand)

```typescript
// src/stores/students.store.ts
import { create } from 'zustand';

interface Student {
  id: string;
  name: string;
}

interface StudentsState {
  students: Student[];
  selectedStudent: Student | null;
  
  setStudents: (students: Student[]) => void;
  selectStudent: (student: Student) => void;
}

export const useStudentsStore = create<StudentsState>((set) => ({
  students: [],
  selectedStudent: null,
  
  setStudents: (students) => set({ students }),
  selectStudent: (student) => set({ selectedStudent: student }),
}));
```

**Usage:**

```typescript
import { useStudentsStore } from '@/stores/students.store';

const { students, setStudents } = useStudentsStore();
```

---

## Tips & Tricks

### 1. Use Command Palette

Press `Cmd+K` (or `Ctrl+K`) to quickly navigate:
- Type "dashboard" → Go to dashboard
- Type "students" → Go to students page
- Type "logout" → Logout

### 2. Check Permissions Before Rendering

```typescript
const { can } = useAuthStore();

{can('create', 'student') && (
  <Button>Add Student</Button>
)}
```

### 3. Use Path Aliases

Instead of:
```typescript
import { Button } from '../../../components/ui/button';
```

Use:
```typescript
import { Button } from '@/app/components/ui/button';
```

The `@` alias points to `src/`.

### 4. Explore Existing Components

Look at implemented pages to see examples:
- `PrincipalDashboard.tsx` - Charts, stats cards
- `TeacherDashboard.tsx` - Schedules, lists
- `StudentDashboard.tsx` - Progress bars, badges

### 5. Use TypeScript Wisely

Hover over any variable/function to see its type:
```typescript
const user = useAuthStore(state => state.user);
// Hover over 'user' to see: User | null
```

---

## Troubleshooting

### Issue: "Module not found"

**Solution:** Check if you've imported correctly:
```typescript
// ❌ Wrong
import { Button } from 'components/ui/button';

// ✅ Correct
import { Button } from '@/app/components/ui/button';
```

### Issue: "Can't read property of undefined"

**Solution:** Add null checks:
```typescript
// ❌ Risky
const userName = user.name;

// ✅ Safe
const userName = user?.name ?? 'Guest';
```

### Issue: Page not found (404)

**Solution:** Check `routes.tsx` - is your route defined?

### Issue: Permission denied

**Solution:** Check `permissions.ts` - does the user's role have permission?

```typescript
// In permissions.ts
teacher: [
  { action: 'create', resource: 'attendance' }, // ✅ Teacher can mark attendance
  { action: 'delete', resource: 'student' },    // ❌ Teacher cannot delete students
]
```

---

## Next Steps

1. ✅ **Completed this Quick Start?** Move to [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md)
2. 📚 **Need module details?** See [MODULES_SPECIFICATION.md](./MODULES_SPECIFICATION.md)
3. 🚀 **Ready to build?** Pick a module from the roadmap and start coding!
4. 🤝 **Questions?** Ask your team lead or open an issue

---

**Happy Coding! 🎉**

*Remember: The best way to learn is by building. Don't be afraid to experiment!*
