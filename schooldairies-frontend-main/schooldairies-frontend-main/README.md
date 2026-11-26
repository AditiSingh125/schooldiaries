# School ERP Management System 🎓

> A comprehensive, enterprise-grade School ERP system built with React, TypeScript, and modern web technologies.

[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-38B2AC.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## 🚀 Features

- **11 User Roles** with fine-grained RBAC (Casl.js)
- **24 Comprehensive Modules** covering all school operations
- **Real-time Updates** via WebSocket (Socket.io)
- **Offline-First PWA** with background sync
- **AI-Powered Insights** for attendance, fees, and performance
- **Multi-Tenant Architecture** supporting multiple schools
- **Dark Mode** with system preference detection
- **Responsive Design** from mobile to desktop
- **Accessibility** WCAG 2.1 AA compliant

## 📋 Modules

### Core Modules (Phase 1-2) ✅
- [x] Smart Dashboard (role-specific)
- [x] Authentication & Authorization
- [x] Student Management (in progress)
- [x] Attendance Management (in progress)
- [x] Fees Management (in progress)

### Academic Modules (Phase 3)
- [ ] Examination & Results
- [ ] Timetable Management
- [ ] Learning Management System (LMS)
- [ ] Virtual Classroom Integration

### Operations (Phase 4-5)
- [ ] HR & Payroll
- [ ] Library Management
- [ ] Transport Management
- [ ] Communication (SMS/Email/Chat)
- [ ] Health & Medical Records
- [ ] And 15 more modules...

## 🛠️ Tech Stack

**Frontend:**
- React 18 + TypeScript 5.4
- Vite 6 (build tool)
- Tailwind CSS v4
- Shadcn/ui + Radix UI

**State Management:**
- Zustand (client state)
- TanStack Query v5 (server state)
- React Hook Form + Zod (forms)

**Routing & Navigation:**
- React Router 7
- cmdk (Command Palette)

**Real-time & API:**
- Socket.io Client
- Axios with interceptors
- Casl.js (RBAC)

**UI & Charts:**
- Recharts
- Motion (Framer Motion)
- react-dnd (Drag & Drop)
- Sonner (Toasts)

## 📦 Installation

### Prerequisites

- Node.js 18+ (LTS recommended)
- pnpm (recommended) or npm

### Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd school-erp

# Install dependencies
pnpm install

# Start development server
pnpm dev

# Open browser at http://localhost:5173
```

### Demo Login

The login page comes pre-filled with demo credentials:

- **Email:** `principal@school.com`
- **Password:** `password123`
- **Role:** Principal

Click "Sign in" to explore the dashboard.

## 🏗️ Project Structure

```
src/
├── app/
│   ├── components/          # Reusable UI components
│   ├── layouts/             # Layout components (Root, Auth, Dashboard)
│   ├── pages/               # Page components
│   │   ├── auth/            # Login, Forgot Password
│   │   └── dashboard/       # Role-based dashboards
│   ├── providers/           # Context providers
│   └── routes.tsx           # React Router config
│
├── stores/                  # Zustand stores
│   ├── auth.store.ts        # Authentication & RBAC
│   ├── ui.store.ts          # UI state
│   └── notification.store.ts
│
├── lib/                     # Utilities
│   ├── utils.ts             # Helper functions
│   ├── api-client.ts        # Axios instance
│   └── socket.ts            # Socket.io client
│
├── config/                  # Configuration
│   └── permissions.ts       # RBAC matrix
│
├── types/                   # TypeScript types
│   └── index.ts
│
└── styles/                  # Global styles
    ├── theme.css            # Design tokens
    └── index.css
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root:

```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

### Backend Requirements

Your backend must implement:

1. **Auth Endpoints:**
   - `POST /api/auth/login` - User login
   - `POST /api/auth/refresh` - Token refresh
   - `POST /api/auth/logout` - Logout

2. **WebSocket Events:**
   - `notification:new` - New notification
   - `dashboard:stats_update` - Real-time stats
   - `fee:payment_received` - Payment alert
   - `attendance:confirmed` - Attendance sync

See [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md) for full API specification.

## 📚 Documentation

- **[PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md)** - Complete system architecture, state management, routing, and 6-month roadmap
- **[MODULES_SPECIFICATION.md](./MODULES_SPECIFICATION.md)** - Detailed specifications for all 24 modules with API contracts and UI mockups

## 🚦 Development Workflow

### Available Scripts

```bash
# Development
pnpm dev              # Start dev server with hot reload
pnpm build            # Build for production
pnpm preview          # Preview production build

# Code Quality (to be configured)
pnpm lint             # Lint with ESLint
pnpm format           # Format with Prettier
pnpm test             # Run tests with Vitest
```

### Git Workflow

```bash
# Feature branch
git checkout -b feature/student-management

# Commit with conventional commits
git commit -m "feat: add student admission form"
git commit -m "fix: resolve attendance sync issue"

# Push and create PR
git push origin feature/student-management
```

### Conventional Commit Types

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `style:` - Code style (formatting, no logic change)
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Build/tooling changes

## 🎯 Roadmap

### Phase 1: Foundation (Weeks 1-2) ✅ COMPLETED
- [x] Project setup
- [x] Authentication & RBAC
- [x] Layout components
- [x] Role-based dashboards
- [x] State management

### Phase 2: Core Modules (Weeks 3-6) 🚧 IN PROGRESS
- [ ] Student Management (Week 3-4)
- [ ] Attendance Management (Week 4-5)
- [ ] Fees Management (Week 5-6)

### Phase 3: Academic Modules (Weeks 7-10)
- [ ] Examination Module
- [ ] Timetable Module
- [ ] HR & Payroll

### Phase 4-6: Extended Features (Weeks 11-24)
- [ ] Communication Module
- [ ] Library & Transport
- [ ] LMS & Virtual Classroom
- [ ] 15+ additional modules
- [ ] Performance optimization
- [ ] Testing & QA
- [ ] Production deployment

See [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md) for the full 6-month roadmap.

## 🧪 Testing

### Unit Tests (Vitest)
```bash
pnpm test
```

### E2E Tests (Playwright)
```bash
pnpm test:e2e
```

### Test Coverage
```bash
pnpm test:coverage
```

## 🚢 Deployment

### Build for Production

```bash
pnpm build
```

The build output will be in the `dist/` directory.

### Deploy to Vercel

```bash
vercel deploy --prod
```

### Deploy to Netlify

```bash
netlify deploy --prod --dir=dist
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Follow TypeScript strict mode (no `any`)
- Use functional components with hooks
- Write meaningful commit messages
- Add JSDoc comments for exported functions
- Ensure tests pass before submitting PR

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Shadcn/ui](https://ui.shadcn.com/) for the amazing component library
- [TanStack](https://tanstack.com/) for Query and Table libraries
- [Radix UI](https://www.radix-ui.com/) for accessible primitives
- [Recharts](https://recharts.org/) for beautiful charts

## 📞 Support

For questions or support:

- **Documentation:** [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md)
- **Module Specs:** [MODULES_SPECIFICATION.md](./MODULES_SPECIFICATION.md)
- **Issues:** Open an issue on GitHub
- **Email:** support@schoolerp.com (placeholder)

---

**Built with ❤️ for modern schools**

*This project is under active development. Star ⭐ the repo to follow updates!*
