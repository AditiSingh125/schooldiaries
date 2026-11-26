# School ERP Management System - Architecture Documentation

## 🚀 Project Overview

A comprehensive, enterprise-grade School ERP system built with React, TypeScript, and modern web technologies. This system manages all school operations from a single adaptive dashboard with multi-tenant support and role-based access control for 11 different user roles.

## 📋 Table of Contents

1. [Technology Stack](#technology-stack)
2. [Project Structure](#project-structure)
3. [Authentication & Authorization](#authentication--authorization)
4. [State Management](#state-management)
5. [Routing Architecture](#routing-architecture)
6. [Core Modules Status](#core-modules-status)
7. [Development Roadmap](#development-roadmap)
8. [Getting Started](#getting-started)
9. [API Integration](#api-integration)
10. [Testing Strategy](#testing-strategy)

---

## Technology Stack

### Core Framework
- **React 18** - UI library with concurrent features
- **TypeScript 5.4** - Type-safe development
- **Vite 6** - Next-generation build tool
- **Tailwind CSS v4** - Utility-first CSS framework

### UI Components
- **Shadcn/ui** - Accessible, customizable component library
- **Radix UI** - Headless UI primitives
- **Lucide React** - Icon library
- **Recharts** - Chart and analytics

### State Management
- **Zustand** - Lightweight state management
- **TanStack Query v5** - Server state & caching
- **React Hook Form + Zod** - Form validation

### Routing & Navigation
- **React Router 7** - Client-side routing
- **cmdk** - Command palette (Cmd+K)

### Real-time & API
- **Socket.io Client** - WebSocket for real-time updates
- **Axios** - HTTP client with interceptors
- **Casl.js** - Permission-based access control

### Additional Libraries
- **date-fns** - Date manipulation
- **motion** - Animations (Framer Motion)
- **sonner** - Toast notifications
- **react-dnd** - Drag and drop
- **TanStack Table** - Advanced data tables
- **TanStack Virtual** - Virtualization for large lists

---

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── layout/              # Sidebar, Header, CommandPalette
│   │   └── ui/                  # Shadcn/ui components
│   ├── layouts/
│   │   ├── RootLayout.tsx       # Top-level with providers
│   │   ├── AuthLayout.tsx       # Login/signup pages
│   │   └── DashboardLayout.tsx  # Protected app layout
│   ├── pages/
│   │   ├── auth/                # Login, ForgotPassword
│   │   ├── dashboard/           # Role-based dashboards
│   │   │   ├── principal/
│   │   │   ├── teacher/
│   │   │   ├── student/
│   │   │   └── parent/
│   │   ├── students/            # Student management
│   │   ├── attendance/          # Attendance module
│   │   ├── fees/                # Fee management
│   │   ├── examinations/        # Exams & results
│   │   └── timetable/           # Timetable module
│   ├── providers/
│   │   └── Providers.tsx        # Global providers wrapper
│   ├── routes.tsx               # React Router configuration
│   └── App.tsx                  # Main entry point
│
├── stores/
│   ├── auth.store.ts            # Authentication & RBAC
│   ├── ui.store.ts              # UI state (sidebar, theme, modals)
│   └── notification.store.ts    # Notifications & alerts
│
├── lib/
│   ├── utils.ts                 # Utility functions
│   ├── api-client.ts            # Axios instance with interceptors
│   └── socket.ts                # Socket.io client
│
├── config/
│   └── permissions.ts           # RBAC permission matrix
│
├── types/
│   └── index.ts                 # TypeScript type definitions
│
└── styles/
    ├── index.css                # Global styles
    ├── theme.css                # Design tokens & theme
    └── fonts.css                # Font imports
```

---

## Authentication & Authorization

### RBAC Implementation

The system uses **Casl.js** for fine-grained, permission-based access control.

#### 11 User Roles

1. **Super Admin** - Platform owner, manages all schools
2. **School Chain Admin** - Manages multiple branches
3. **Principal** - School-wide management
4. **Teacher** - Teaching and classroom management
5. **Student** - Self-service portal
6. **Parent** - Ward monitoring and fee payment
7. **Accountant** - Fee and financial management
8. **Receptionist** - Visitor and front-desk management
9. **HR Manager** - Staff and payroll management
10. **Medical Officer** - Health records
11. **Transport Officer** - Transport and vehicle management

#### Permission Structure

```typescript
type Action = 'create' | 'read' | 'update' | 'delete' | 'approve' | 'manage';
type Resource = 'student' | 'teacher' | 'fee' | 'exam' | 'attendance' | ...;

// Example: Check permission
const { can } = useAuthStore();
if (can('create', 'attendance')) {
  // Show mark attendance button
}
```

#### Authentication Flow

1. User submits credentials on `/auth/login`
2. API returns user object + JWT tokens (access + refresh)
3. `useAuthStore.login()` stores user, tokens, and builds Casl ability
4. User redirected to role-specific dashboard
5. Protected routes check `isAuthenticated`
6. API interceptor auto-refreshes expired tokens

---

## State Management

### Zustand Stores

#### 1. Auth Store (`useAuthStore`)
```typescript
{
  user: User | null,
  accessToken: string | null,
  refreshToken: string | null,
  ability: MongoAbility | null,
  isAuthenticated: boolean,
  
  // Actions
  login(user, accessToken, refreshToken),
  logout(),
  can(action, resource) → boolean,
  cannot(action, resource) → boolean
}
```

#### 2. UI Store (`useUIStore`)
```typescript
{
  sidebarOpen: boolean,
  sidebarCollapsed: boolean,
  theme: 'light' | 'dark' | 'system',
  activeModal: string | null,
  commandPaletteOpen: boolean,
  
  // Actions
  toggleSidebar(),
  setTheme(theme),
  openModal(id, data),
  closeModal(),
  toggleCommandPalette()
}
```

#### 3. Notification Store (`useNotificationStore`)
```typescript
{
  notifications: Notification[],
  unreadCount: number,
  
  // Actions
  addNotification(notification),
  markAsRead(id),
  markAllAsRead(),
  clearAll()
}
```

### Server State (TanStack Query)

- Use for all server data (students, fees, attendance, etc.)
- Automatic caching, background refetching
- Optimistic updates for better UX

```typescript
// Example
const { data, isLoading } = useQuery({
  queryKey: ['students', classId],
  queryFn: () => apiClient.get('/students', { params: { classId } }),
  staleTime: 5 * 60 * 1000, // 5 minutes
});
```

---

## Routing Architecture

### Route Structure

```
/                                      → Redirect to /auth/login
/auth/login                            → Login page
/auth/forgot-password                  → Password reset

/dashboard/principal                   → Principal dashboard
/dashboard/teacher                     → Teacher dashboard
/dashboard/student                     → Student dashboard
/dashboard/parent                      → Parent dashboard

/dashboard/students                    → Student list (filtered by permissions)
/dashboard/students/:id                → Student profile
/dashboard/attendance                  → Attendance management
/dashboard/fees                        → Fee management
/dashboard/examinations                → Exams and results
/dashboard/timetable                   → Timetable view
```

### Protected Routes

All routes under `/dashboard/*` are protected:

```typescript
// DashboardLayout.tsx
if (!isAuthenticated) {
  return <Navigate to="/auth/login" replace />;
}
```

### Role-Based Redirects

After login, users are redirected based on their role:

```typescript
const defaultRoutes = {
  principal: '/dashboard/principal',
  teacher: '/dashboard/teacher',
  student: '/dashboard/student',
  parent: '/dashboard/parent',
  // ...
};
```

---

## Core Modules Status

### ✅ Phase 1 - Implemented (Foundation)

- [x] Authentication & Login
- [x] RBAC with Casl.js
- [x] Role-based routing
- [x] Dashboard layouts (Sidebar, Header, Command Palette)
- [x] Principal Dashboard (with charts)
- [x] Teacher Dashboard
- [x] Student Dashboard
- [x] Theme system (light/dark mode)
- [x] Notification system
- [x] WebSocket integration
- [x] API client with auto-refresh

### 🚧 Phase 2 - In Progress (Core Modules)

- [ ] **Student Management**
  - Multi-step admission form
  - Student profile with timeline
  - Bulk CSV import
  - QR ID card generation
  - Document vault

- [ ] **Attendance Management**
  - Period-wise & day-wise marking
  - Offline PWA support with sync
  - Calendar heatmap view
  - AI absence risk detection
  - Bulk SMS on absence

- [ ] **Fees Management**
  - Fee structure builder
  - Payment gateway integration (Razorpay/Stripe)
  - Receipt PDF generation
  - Demand letters & reminders
  - Sibling discounts

### 📋 Phase 3 - Planned (Extended Modules)

- [ ] Examination Module
- [ ] Timetable Module (drag-drop builder)
- [ ] HR & Payroll
- [ ] Accounts Module
- [ ] Communication Module
- [ ] Library Management
- [ ] Transport Management

### 📋 Phase 4-6 - Roadmap

See [Development Roadmap](#development-roadmap) section below.

---

## Development Roadmap

### Phase 1: Foundation (Weeks 1-2) ✅ COMPLETED

**Team: 2 Frontend + 1 Backend**

- [x] Project setup, routing, authentication
- [x] RBAC implementation
- [x] Layout components (Sidebar, Header)
- [x] Dashboard shells for all roles
- [x] State management setup
- [x] API client & WebSocket integration

**Deliverables:**
- ✅ Working login with role-based redirect
- ✅ Protected routes
- ✅ Command palette (Cmd+K)
- ✅ Theme switcher
- ✅ Notification bell

---

### Phase 2: Core Modules (Weeks 3-6)

**Team: 4 Frontend + 2 Backend**

#### Module 1: Student Management (Week 3-4)
- Multi-step admission form (Personal → Academic → Documents → Review)
- Student list with TanStack Table (sort, filter, pagination)
- Student profile page
- AI duplicate detection UI
- Bulk CSV import with preview grid
- QR ID card generation

#### Module 2: Attendance Management (Week 4-5)
- Period-wise and day-wise marking interface
- Calendar heatmap view (react-heat-map)
- Offline PWA marking with IndexedDB
- Background sync on reconnect
- AI at-risk student detection UI
- Bulk SMS trigger modal

#### Module 3: Fees Management (Week 5-6)
- Fee structure builder
- Payment gateway integration UI
- Receipt PDF generation (React PDF)
- Defaulter list with AI prediction
- Demand letter generator
- Parent payment portal

**Deliverables:**
- 3 fully functional core modules
- TanStack Table component library
- Form wizard component
- PDF generation templates
- Offline-first PWA features

---

### Phase 3: Academic & HR Modules (Weeks 7-10)

**Team: 4 Frontend + 2 Backend + 1 QA**

#### Module 4: Examination (Week 7-8)
- Exam scheduling
- Marks entry grid (bulk Excel import)
- Result generation with AI insights
- Report card designer (drag-drop)
- Comparative analytics charts
- Hall ticket generation

#### Module 5: Timetable (Week 8-9)
- Visual drag-drop timetable builder (react-dnd)
- Conflict detection engine
- Substitute teacher assignment
- Room utilization heatmap
- Export to PDF & shareable link

#### Module 6: HR & Payroll (Week 9-10)
- Employee management
- PF/ESI/TDS calculator
- Payslip PDF generation
- Leave management workflow
- Performance appraisal cycle

**Deliverables:**
- Exam results with AI performance insights
- Interactive timetable builder
- Payroll automation
- Drag-drop component library

---

### Phase 4: Communication & Operations (Weeks 11-14)

#### Module 7: Communication (Week 11-12)
- Rich text announcement composer (Tiptap)
- SMS blast with templates
- Email campaigns
- Parent-teacher real-time chat (Socket.io)
- Push notification management

#### Module 8: Library (Week 12-13)
- ISBN auto-lookup (Open Library API)
- Barcode scanner input
- Issue/return with QR codes
- Overdue tracking
- Reading analytics

#### Module 9: Transport (Week 13-14)
- Live GPS tracking (Google Maps)
- Route builder
- Driver document tracking
- RFID boarding log
- Parent tracking widget

**Deliverables:**
- Real-time chat system
- SMS/Email automation
- GPS tracking dashboard
- QR/Barcode scanning

---

### Phase 5: Extended Modules (Weeks 15-20)

- Hostel Management
- Inventory & Assets
- Reports & Analytics
- LMS (Learning Management System)
- Virtual Classroom integration
- Health & Medical Records
- Alumni Management
- Canteen Management
- Visitor Management
- Sports & Activities
- Grievance Management
- School Store

---

### Phase 6: Polish & Launch (Weeks 21-24)

**Team: Full team + DevOps**

- Performance optimization (Lighthouse 90+)
- PWA manifest & service worker
- i18n implementation (6 languages + RTL)
- Accessibility audit (WCAG 2.1 AA)
- E2E testing (Playwright)
- Storybook documentation
- Visual regression testing (Chromatic)
- Security audit
- Load testing
- Production deployment
- User training materials
- Go-live support

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build
```

### Demo Login Credentials

The login page is pre-filled with demo credentials:

- **Email:** principal@school.com
- **Password:** password123
- **Role:** Principal

### Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

---

## API Integration

### API Client Setup

The project uses Axios with interceptors for:
- Auto-attaching JWT tokens
- Auto-refreshing expired tokens
- Error handling
- Request retries

```typescript
// Example API call
import { apiClient } from '@/lib/api-client';

const response = await apiClient.get('/students', {
  params: { classId: '10-A' }
});
```

### Backend API Requirements

Your backend must provide the following endpoints:

#### Auth Endpoints
```
POST /api/auth/login
  Body: { email, password }
  Returns: { user, accessToken, refreshToken }

POST /api/auth/refresh
  Body: { refreshToken }
  Returns: { accessToken, refreshToken }

POST /api/auth/logout
  Body: { refreshToken }
```

#### WebSocket Events

**Client → Server:**
- `attendance:mark` - Mark attendance
- `chat:message` - Send chat message

**Server → Client:**
- `notification:new` - New notification
- `dashboard:stats_update` - Real-time stats
- `fee:payment_received` - Fee payment alert
- `announcement:broadcast` - School announcement

---

## Testing Strategy

### Unit Tests (Vitest)
- All utility functions
- Store actions and selectors
- Custom hooks

### Integration Tests
- Form submissions
- API interactions (mocked with MSW)
- Navigation flows

### E2E Tests (Playwright)
- Critical user journeys:
  - Login → Dashboard
  - Mark attendance
  - Create student
  - Make fee payment
  - Generate report

### Visual Regression (Chromatic)
- All Storybook stories
- Component variants

### Accessibility Testing
- @axe-core/playwright for automated checks
- Manual screen reader testing

---

## Design System

### Color Tokens

Already configured in `/src/styles/theme.css`:

```css
--primary: School brand color
--secondary: Accent color
--destructive: Error/danger
--muted: Subtle backgrounds
--accent: Highlights
```

### Typography

Default HTML elements have predefined styles:
- `h1` - 2xl, medium weight
- `h2` - xl, medium weight
- `h3` - lg, medium weight
- `h4` - base, medium weight

Override with Tailwind utilities as needed.

### Spacing

Use Tailwind's default spacing scale (4px base unit).

---

## Next Steps for Your Team

### Immediate (This Week)

1. **Review this architecture document**
2. **Set up local development environment**
3. **Test the login flow and explore the dashboards**
4. **Familiarize with the codebase structure**
5. **Set up backend API endpoints**

### Week 1 Tasks

1. **Frontend Team:**
   - Start building Student Management module
   - Create TanStack Table component template
   - Build multi-step form wizard component

2. **Backend Team:**
   - Implement auth endpoints
   - Set up database schema
   - Create student CRUD APIs
   - Configure WebSocket server

3. **DevOps:**
   - Set up CI/CD pipeline
   - Configure staging environment
   - Set up error tracking (Sentry)

### Week 2 Tasks

1. Complete student admission form
2. Implement student list with filters
3. Build student profile page
4. Start attendance module
5. Conduct first sprint review

---

## Team Structure Recommendation

### Phase 1-2 (Weeks 1-6)
- **2-3 Frontend Developers**
- **1-2 Backend Developers**
- **1 UI/UX Designer** (part-time)

### Phase 3-4 (Weeks 7-14)
- **4 Frontend Developers**
- **2 Backend Developers**
- **1 QA Engineer**
- **1 DevOps Engineer** (part-time)

### Phase 5-6 (Weeks 15-24)
- **Full team + additional QA/Testing resources**
- **Technical writer for documentation**
- **Customer success for training**

---

## Support & Resources

### Key Files to Understand

1. `/src/app/routes.tsx` - Routing configuration
2. `/src/stores/auth.store.ts` - Authentication logic
3. `/src/config/permissions.ts` - RBAC matrix
4. `/src/lib/api-client.ts` - API integration
5. `/src/types/index.ts` - Type definitions

### External Documentation

- [React Router v7](https://reactrouter.com/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Casl.js](https://casl.js.org/v6/en/)
- [Shadcn/ui](https://ui.shadcn.com/)
- [Recharts](https://recharts.org/)

---

## Success Metrics

### Performance Targets
- LCP < 2.5s
- FID < 100ms
- CLS < 0.1
- Lighthouse Score > 90

### Business Metrics
- User onboarding < 5 minutes
- Daily Active Users (DAU) > 80%
- Fee collection automation > 95%
- Parent satisfaction > 4.5/5

---

**Document Version:** 1.0  
**Last Updated:** May 26, 2026  
**Maintainer:** Development Team Lead

---

## Appendix: Quick Reference Commands

```bash
# Development
pnpm dev                    # Start dev server
pnpm build                  # Production build
pnpm preview                # Preview production build

# Code Quality
pnpm lint                   # Lint code (when configured)
pnpm format                 # Format code (when configured)
pnpm test                   # Run tests (when configured)

# Deployment
pnpm build                  # Build for deployment
# Deploy to Vercel, Netlify, or your hosting platform
```
