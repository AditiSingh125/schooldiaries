# System Architecture Diagram

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        SCHOOL ERP SYSTEM                         │
│                     Multi-Tenant SaaS Platform                   │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────── CLIENT SIDE ────────────────────────────┐
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │                    React Application                        │   │
│  │                  (Vite + TypeScript)                        │   │
│  │                                                              │   │
│  │  ┌──────────────────────────────────────────────────────┐ │   │
│  │  │              Presentation Layer                       │ │   │
│  │  │                                                        │ │   │
│  │  │   ┌─────────────┐  ┌─────────────┐  ┌────────────┐  │ │   │
│  │  │   │ Auth Pages  │  │  Dashboard  │  │   Module   │  │ │   │
│  │  │   │  (Login,    │  │   Layouts   │  │   Pages    │  │ │   │
│  │  │   │   Forgot)   │  │ (Sidebar,   │  │ (Students, │  │ │   │
│  │  │   └─────────────┘  │  Header)    │  │ Attendance)│  │ │   │
│  │  │                    └─────────────┘  └────────────┘  │ │   │
│  │  └────────────────────────┬───────────────────────────┘ │   │
│  │                            │                              │   │
│  │  ┌─────────────────────────┴──────────────────────────┐ │   │
│  │  │              Component Layer                        │ │   │
│  │  │                                                      │ │   │
│  │  │  ┌──────────┐  ┌──────────┐  ┌──────────────────┐ │ │   │
│  │  │  │ Shadcn/ui│  │  Custom  │  │   Layout         │ │ │   │
│  │  │  │ (40+     │  │ Business │  │   Components     │ │ │   │
│  │  │  │Components)│  │Components│  │(Sidebar, Header) │ │ │   │
│  │  │  └──────────┘  └──────────┘  └──────────────────┘ │ │   │
│  │  └──────────────────────────────────────────────────┘ │   │
│  │                            │                            │   │
│  │  ┌─────────────────────────┴──────────────────────┐   │   │
│  │  │           State Management Layer               │   │   │
│  │  │                                                  │   │   │
│  │  │  ┌──────────────┐  ┌─────────────────────────┐│   │   │
│  │  │  │   Zustand    │  │   TanStack Query        ││   │   │
│  │  │  │ (Client State)  │ (Server State + Cache)  ││   │   │
│  │  │  │              │  │                         ││   │   │
│  │  │  │ • Auth Store │  │ • Students Query       ││   │   │
│  │  │  │ • UI Store   │  │ • Attendance Query     ││   │   │
│  │  │  │ • Notif Store│  │ • Fees Query          ││   │   │
│  │  │  └──────────────┘  └─────────────────────────┘│   │   │
│  │  └────────────────────────────────────────────────┘   │   │
│  │                            │                            │   │
│  │  ┌─────────────────────────┴──────────────────────┐   │   │
│  │  │          Integration Layer                      │   │   │
│  │  │                                                  │   │   │
│  │  │  ┌──────────┐  ┌──────────┐  ┌──────────────┐ │   │   │
│  │  │  │   API    │  │ WebSocket│  │   IndexedDB  │ │   │   │
│  │  │  │  Client  │  │ (Socket  │  │   (Offline   │ │   │   │
│  │  │  │  (Axios) │  │   .io)   │  │   Storage)   │ │   │   │
│  │  │  └──────┬───┘  └────┬─────┘  └──────────────┘ │   │   │
│  │  └─────────┼───────────┼────────────────────────┘ │   │   │
│  └────────────┼───────────┼──────────────────────────┘   │   │
│               │           │                                │   │
└───────────────┼───────────┼────────────────────────────────┘
                │           │
         ┌──────┴───────┐   │
         │   HTTPS/WSS  │   │
         │  (TLS 1.3)   │   │
         └──────┬───────┘   │
                │           │
┌───────────────┴───────────┴─── SERVER SIDE ──────────────────────┐
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │               API Gateway / Load Balancer                 │   │
│  │                    (Nginx / Cloudflare)                   │   │
│  └─────────────────────────┬────────────────────────────────┘   │
│                             │                                     │
│  ┌──────────────────────────┴────────────────────────────────┐  │
│  │              Node.js Backend (Express / NestJS)           │  │
│  │                                                            │  │
│  │  ┌──────────────────────────────────────────────────────┐│  │
│  │  │                REST API Endpoints                     ││  │
│  │  │                                                        ││  │
│  │  │  • POST /api/auth/login                              ││  │
│  │  │  • GET  /api/students?page&limit&search              ││  │
│  │  │  • POST /api/attendance/mark                         ││  │
│  │  │  • POST /api/fees/payment                            ││  │
│  │  │  • ... (50+ endpoints)                               ││  │
│  │  └──────────────────────────────────────────────────────┘│  │
│  │                                                            │  │
│  │  ┌──────────────────────────────────────────────────────┐│  │
│  │  │            WebSocket Server (Socket.io)              ││  │
│  │  │                                                        ││  │
│  │  │  • Real-time notifications                           ││  │
│  │  │  • Live attendance updates                           ││  │
│  │  │  • Fee payment alerts                                ││  │
│  │  │  • Chat messages                                     ││  │
│  │  └──────────────────────────────────────────────────────┘│  │
│  │                                                            │  │
│  │  ┌──────────────────────────────────────────────────────┐│  │
│  │  │             Business Logic Layer                      ││  │
│  │  │                                                        ││  │
│  │  │  • Authentication & JWT                              ││  │
│  │  │  • RBAC with Casl.js                                ││  │
│  │  │  • Attendance calculation                           ││  │
│  │  │  • Fee calculation                                  ││  │
│  │  │  • Report generation                                ││  │
│  │  └──────────────────────────────────────────────────────┘│  │
│  │                                                            │  │
│  │  ┌──────────────────────────────────────────────────────┐│  │
│  │  │              Data Access Layer                        ││  │
│  │  │                                                        ││  │
│  │  │  • ORM (Prisma / TypeORM)                           ││  │
│  │  │  • Query builders                                    ││  │
│  │  │  • Transactions                                      ││  │
│  │  └──────────────────────────────────────────────────────┘│  │
│  └────────────────────────┬───────────────────────────────────┘  │
│                            │                                       │
│  ┌─────────────────────────┴──────────────────────────────────┐ │
│  │                    Database Layer                           │ │
│  │                                                              │ │
│  │  ┌──────────────────┐  ┌──────────────┐  ┌──────────────┐ │ │
│  │  │   PostgreSQL     │  │    Redis     │  │  MongoDB     │ │ │
│  │  │ (Primary Data)   │  │  (Cache +    │  │  (Logs,      │ │ │
│  │  │                  │  │   Sessions)  │  │  Analytics)  │ │ │
│  │  │ • Users          │  │              │  │              │ │ │
│  │  │ • Students       │  │ • Auth tokens│  │ • Audit logs │ │ │
│  │  │ • Attendance     │  │ • Rate limit │  │ • Events     │ │ │
│  │  │ • Fees           │  │ • Job queue  │  │              │ │ │
│  │  └──────────────────┘  └──────────────┘  └──────────────┘ │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                External Services                          │   │
│  │                                                            │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌────────────────┐   │   │
│  │  │  Payment    │  │   SMS/Email │  │   Cloud        │   │   │
│  │  │  Gateway    │  │   Service   │  │   Storage      │   │   │
│  │  │             │  │             │  │                │   │   │
│  │  │ • Razorpay  │  │ • Twilio    │  │ • AWS S3       │   │   │
│  │  │ • Stripe    │  │ • SendGrid  │  │ • Cloudinary   │   │   │
│  │  └─────────────┘  └─────────────┘  └────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

---

## Component Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER INTERACTION FLOW                        │
└─────────────────────────────────────────────────────────────────┘

User Action
    │
    ▼
┌─────────────────┐
│  React Component│  (e.g., StudentListPage)
└────────┬────────┘
         │
         ▼
    ┌────────────────┐
    │  Event Handler │  (e.g., onClick, onSubmit)
    └────────┬───────┘
             │
             ▼
        ┌──────────────────┐
        │ Is it UI state?  │
        └────┬─────────┬───┘
             │         │
        YES  │         │  NO
             │         │
             ▼         ▼
    ┌──────────────┐  ┌────────────────┐
    │ Zustand Store│  │ TanStack Query │
    │  (instant)   │  │  (API call)    │
    └──────┬───────┘  └────────┬───────┘
           │                   │
           │                   ▼
           │          ┌──────────────────┐
           │          │   API Client     │
           │          │   (Axios)        │
           │          └────────┬─────────┘
           │                   │
           │                   ▼
           │          ┌──────────────────┐
           │          │  HTTP Request    │
           │          │  (with JWT)      │
           │          └────────┬─────────┘
           │                   │
           │                   ▼
           │          ┌──────────────────┐
           │          │   Backend API    │
           │          └────────┬─────────┘
           │                   │
           │                   ▼
           │          ┌──────────────────┐
           │          │    Database      │
           │          └────────┬─────────┘
           │                   │
           │                   ▼
           │          ┌──────────────────┐
           │          │   Response       │
           │          └────────┬─────────┘
           │                   │
           │                   ▼
           │          ┌──────────────────┐
           │          │ TanStack Query   │
           │          │  Cache Update    │
           │          └────────┬─────────┘
           │                   │
           └───────────────────┘
                     │
                     ▼
            ┌──────────────────┐
            │  Component       │
            │  Re-renders      │
            └────────┬─────────┘
                     │
                     ▼
            ┌──────────────────┐
            │  UI Updates      │
            │  (User sees)     │
            └──────────────────┘
```

---

## Authentication Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    LOGIN FLOW                                 │
└──────────────────────────────────────────────────────────────┘

User enters credentials
         │
         ▼
┌─────────────────────┐
│   LoginPage.tsx     │
│                     │
│  • Email input      │
│  • Password input   │
│  • Form validation  │
│    (Zod schema)     │
└──────────┬──────────┘
           │
           ▼ (onSubmit)
┌─────────────────────┐
│  POST /api/auth/    │
│       login         │
│                     │
│  Body:              │
│  { email, password }│
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Backend validates  │
│                     │
│  • Check password   │
│  • Verify user      │
│  • Generate JWT     │
│  • Build permission │
│    array            │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Returns:          │
│                     │
│  {                  │
│    user: { ... },   │
│    accessToken,     │
│    refreshToken     │
│  }                  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  useAuthStore       │
│   .login()          │
│                     │
│  • Saves user       │
│  • Saves tokens     │
│  • Builds Casl      │
│    ability          │
│  • Persists to      │
│    localStorage     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Navigate to        │
│  role-specific      │
│  dashboard          │
│                     │
│  Principal → /dash- │
│  board/principal    │
└─────────────────────┘
```

---

## RBAC Permission Check Flow

```
┌──────────────────────────────────────────────────────────────┐
│              PERMISSION CHECK FLOW                            │
└──────────────────────────────────────────────────────────────┘

Component renders
         │
         ▼
┌─────────────────────┐
│  const { can }      │
│   = useAuthStore()  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  can('create',      │
│      'attendance')  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Checks Casl.js     │
│  ability object     │
│                     │
│  Built from:        │
│  ROLE_PERMISSIONS   │
│  [user.role]        │
└──────────┬──────────┘
           │
      ┌────┴─────┐
      │          │
   TRUE        FALSE
      │          │
      ▼          ▼
┌──────────┐  ┌──────────┐
│  Render  │  │   Hide   │
│  Button  │  │  Button  │
└──────────┘  └──────────┘

Example:
  Teacher: can('create', 'attendance') → TRUE
  Student: can('create', 'attendance') → FALSE
  Teacher: can('delete', 'student')    → FALSE
```

---

## Real-time WebSocket Flow

```
┌──────────────────────────────────────────────────────────────┐
│                WEBSOCKET CONNECTION FLOW                      │
└──────────────────────────────────────────────────────────────┘

User logs in
     │
     ▼
┌────────────────┐
│  initSocket()  │
│                │
│  • Connects to │
│    Socket.io   │
│  • Sends JWT   │
└────────┬───────┘
         │
         ▼
┌────────────────┐
│  Backend       │
│  validates JWT │
│  and joins     │
│  user to rooms │
└────────┬───────┘
         │
         ▼
┌────────────────┐
│  socket.on()   │
│  listeners set │
│                │
│  • notif:new   │
│  • fee:payment │
│  • attendance  │
│  • dashboard   │
└────────┬───────┘
         │
         ▼
    ┌───────────────────┐
    │   Events happen   │
    │   on backend      │
    └────────┬──────────┘
             │
             ▼
    ┌───────────────────┐
    │  Backend emits:   │
    │                   │
    │  socket.emit(     │
    │   'notif:new',    │
    │   { ... }         │
    │  )                │
    └────────┬──────────┘
             │
             ▼
    ┌───────────────────┐
    │  Frontend         │
    │  receives event   │
    └────────┬──────────┘
             │
             ▼
    ┌───────────────────┐
    │  useNotification  │
    │  Store.add        │
    │  Notification()   │
    └────────┬──────────┘
             │
             ▼
    ┌───────────────────┐
    │  Bell icon        │
    │  shows badge      │
    │  with count       │
    └───────────────────┘
```

---

## Module Interaction Diagram

```
┌──────────────────────────────────────────────────────────────┐
│              MODULE DEPENDENCIES                              │
└──────────────────────────────────────────────────────────────┘

┌─────────────────────┐
│  Student Management │ ←───────────────┐
└──────────┬──────────┘                 │
           │                             │
           │ Provides student            │
           │ data to:                    │
           │                             │
           ├─────────────────────┐       │
           │                     │       │
           ▼                     ▼       │
┌─────────────────┐     ┌──────────────────┐
│   Attendance    │     │  Fee Management  │
│   Management    │     └────────┬─────────┘
└──────────┬──────┘              │
           │                     │
           │                     │ Depends on
           │ Affects             │ student data
           │ attendance          │
           │ percentage          │
           │                     │
           ▼                     ▼
┌─────────────────┐     ┌──────────────────┐
│   Examinations  │     │   Communication  │
│   & Results     │     │     Module       │
└──────────┬──────┘     └──────────────────┘
           │
           │ Uses data from
           │ students & attendance
           │
           ▼
┌─────────────────┐
│   Reports &     │
│   Analytics     │
└─────────────────┘

All modules interact with:
  • Authentication (RBAC checks)
  • Notification system
  • API client
  • Theme system
```

---

## State Management Hierarchy

```
┌──────────────────────────────────────────────────────────────┐
│                  STATE ARCHITECTURE                           │
└──────────────────────────────────────────────────────────────┘

                    React App
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌──────────────┐ ┌────────────┐ ┌──────────────┐
│   Zustand    │ │  TanStack  │ │   React      │
│   (Client    │ │   Query    │ │   Router     │
│   State)     │ │  (Server   │ │   (Nav       │
│              │ │   State)   │ │   State)     │
└──────┬───────┘ └─────┬──────┘ └──────┬───────┘
       │               │               │
       │               │               │
   ┌───┼───────────────┼───────────┐   │
   │   │               │           │   │
   ▼   ▼               ▼           ▼   ▼
┌──────────┐  ┌──────────────┐  ┌──────────┐
│ Auth     │  │ Students     │  │ Current  │
│ • user   │  │ • list       │  │ Route    │
│ • tokens │  │ • detail     │  │          │
│ • ability│  │              │  │          │
└──────────┘  └──────────────┘  └──────────┘

┌──────────┐  ┌──────────────┐
│ UI       │  │ Attendance   │
│ • sidebar│  │ • records    │
│ • theme  │  │ • analytics  │
│ • modals │  │              │
└──────────┘  └──────────────┘

┌──────────┐  ┌──────────────┐
│ Notif    │  │ Fees         │
│ • list   │  │ • payments   │
│ • count  │  │ • structure  │
└──────────┘  └──────────────┘

             ┌──────────────┐
             │ Exams        │
             │ • results    │
             │ • schedules  │
             └──────────────┘

Each TanStack Query:
  • Auto-cached
  • Auto-refetched
  • Optimistic updates
  • Pagination support
```

---

## Deployment Architecture

```
┌──────────────────────────────────────────────────────────────┐
│              PRODUCTION DEPLOYMENT                            │
└──────────────────────────────────────────────────────────────┘

                      Internet
                         │
                         ▼
              ┌───────────────────┐
              │   Cloudflare      │
              │   • CDN           │
              │   • DDoS protect  │
              │   • SSL/TLS       │
              └─────────┬─────────┘
                        │
          ┌─────────────┴─────────────┐
          │                           │
          ▼                           ▼
┌───────────────────┐       ┌──────────────────┐
│  Vercel (Frontend)│       │  Backend Server  │
│                   │       │  (AWS/GCP)       │
│  • Static assets  │       │                  │
│  • React SPA      │       │  • Node.js API   │
│  • Edge functions │       │  • WebSocket     │
│  • Preview deploys│       │  • Background    │
│                   │       │    jobs          │
└───────────────────┘       └────────┬─────────┘
                                     │
                    ┌────────────────┴────────────┐
                    │                             │
                    ▼                             ▼
          ┌──────────────────┐         ┌──────────────────┐
          │   PostgreSQL     │         │   Redis Cache    │
          │   (Primary DB)   │         │   + Queue        │
          │                  │         │                  │
          │  • RDS/Cloud SQL │         │  • ElastiCache   │
          │  • Auto backups  │         │  • Pub/Sub       │
          └──────────────────┘         └──────────────────┘
```

---

**Document Version:** 1.0  
**Last Updated:** May 26, 2026
