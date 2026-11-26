# Contributing to School ERP

Thank you for contributing to the School ERP project! This guide will help you get started and maintain code quality across the team.

## 🚀 Getting Started

1. **Read the docs first:**
   - [QUICK_START.md](./QUICK_START.md) - Get the app running
   - [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md) - Understand the architecture
   - [MODULES_SPECIFICATION.md](./MODULES_SPECIFICATION.md) - Module requirements

2. **Set up your environment:**
   ```bash
   git clone <repo-url>
   cd school-erp
   pnpm install
   cp .env.example .env
   pnpm dev
   ```

3. **Verify everything works:**
   - Visit `http://localhost:5173`
   - Login with demo credentials
   - Explore the dashboards

## 🌿 Git Workflow

### Branching Strategy

```
main (production)
  └── develop (staging)
      ├── feature/student-management
      ├── feature/attendance-module
      ├── fix/login-validation
      └── chore/update-dependencies
```

### Branch Naming Convention

- `feature/` - New features (e.g., `feature/student-admission-form`)
- `fix/` - Bug fixes (e.g., `fix/attendance-sync-error`)
- `refactor/` - Code refactoring (e.g., `refactor/api-client`)
- `docs/` - Documentation (e.g., `docs/api-endpoints`)
- `test/` - Adding tests (e.g., `test/student-crud`)
- `chore/` - Tooling/config (e.g., `chore/add-eslint`)

### Creating a New Branch

```bash
# Always branch from develop
git checkout develop
git pull origin develop

# Create feature branch
git checkout -b feature/student-list-page

# Work on your feature...

# Commit frequently
git add .
git commit -m "feat: add student list table"

# Push to remote
git push origin feature/student-list-page
```

## 📝 Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/).

### Format

```
<type>(<scope>): <short description>

<longer description (optional)>

<footer (optional)>
```

### Types

- **feat:** New feature
- **fix:** Bug fix
- **docs:** Documentation only
- **style:** Code style (formatting, missing semicolons, etc.)
- **refactor:** Code refactoring (no feature change or bug fix)
- **perf:** Performance improvement
- **test:** Adding or updating tests
- **chore:** Build process, tooling, dependencies

### Examples

```bash
# Simple feature
git commit -m "feat: add student admission form"

# Feature with scope
git commit -m "feat(students): add CSV import functionality"

# Bug fix
git commit -m "fix: resolve attendance sync issue in offline mode"

# Breaking change
git commit -m "feat!: change API endpoint structure

BREAKING CHANGE: All endpoints now require /v2/ prefix"

# Multiple changes
git commit -m "feat: add export to PDF

- Add PDF generation library
- Create receipt template
- Add print button to fee payment page"
```

## 🔀 Pull Request Process

### Before Creating a PR

1. **Update your branch:**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout your-feature-branch
   git rebase develop
   ```

2. **Test your changes:**
   - Run the app locally
   - Check console for errors
   - Test on mobile size (responsive)
   - Test light and dark mode

3. **Code quality:**
   - Remove console.logs
   - Remove commented code
   - Check TypeScript errors
   - Format code

### Creating a PR

1. **Push your branch:**
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create PR on GitHub:**
   - Base: `develop`
   - Compare: `feature/your-feature-name`

3. **PR Title:** Use conventional commit format
   ```
   feat: Add student admission form with validation
   ```

4. **PR Description Template:**
   ```markdown
   ## What does this PR do?
   Adds a multi-step student admission form with form validation, image upload, and AI duplicate detection.

   ## Type of Change
   - [x] New feature
   - [ ] Bug fix
   - [ ] Breaking change
   - [ ] Documentation update

   ## Checklist
   - [x] Code follows project style
   - [x] Self-reviewed the code
   - [x] Tested on Chrome, Firefox, Safari
   - [x] Tested responsive design
   - [x] No console errors or warnings
   - [ ] Added/updated tests
   - [x] Updated documentation

   ## Screenshots (if applicable)
   [Screenshot of the feature]

   ## Related Issues
   Closes #123
   ```

5. **Request reviewers:** Assign 1-2 team members

### Review Process

**As a PR Author:**
- Respond to review comments within 24 hours
- Make requested changes promptly
- Mark conversations as resolved once addressed
- Keep PR small (< 500 lines changed)

**As a Reviewer:**
- Review within 24 hours
- Be constructive and kind
- Focus on logic, not style preferences
- Approve when satisfied

### Merging

- **Squash and merge** for feature branches
- **Rebase and merge** for hotfixes
- Delete branch after merge

## 📁 File Structure Conventions

### Component Files

```typescript
// src/app/pages/students/StudentListPage.tsx

/**
 * Student List Page
 * Displays all students with search, filters, and pagination
 */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
// ... other imports

export function StudentListPage() {
  // Component logic
}
```

### File Naming

- **Pages:** `PascalCase` + `Page.tsx` suffix
  - ✅ `StudentListPage.tsx`
  - ❌ `students-list.tsx`

- **Components:** `PascalCase.tsx`
  - ✅ `DataTable.tsx`
  - ✅ `StudentCard.tsx`

- **Utilities:** `camelCase.ts`
  - ✅ `formatDate.ts`
  - ✅ `api-client.ts`

- **Stores:** `camelCase` + `.store.ts`
  - ✅ `auth.store.ts`
  - ✅ `students.store.ts`

### Directory Structure

```
src/app/pages/students/
├── StudentsPage.tsx           # Main list page
├── StudentDetailPage.tsx      # Individual profile
├── components/
│   ├── StudentCard.tsx        # Reusable card
│   ├── StudentForm.tsx        # Admission form
│   └── StudentTable.tsx       # Table component
└── hooks/
    ├── useStudents.ts         # Custom hook
    └── useStudentFilters.ts
```

## 🎨 Code Style

### TypeScript

```typescript
// ✅ Good
interface Student {
  id: string;
  name: string;
  email?: string;
}

function createStudent(data: Student): Promise<Student> {
  return apiClient.post('/students', data);
}

// ❌ Bad
function createStudent(data: any) {
  return apiClient.post('/students', data);
}
```

### React Components

```typescript
// ✅ Good - Functional component with TypeScript
interface StudentCardProps {
  student: Student;
  onEdit: (student: Student) => void;
}

export function StudentCard({ student, onEdit }: StudentCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{student.name}</CardTitle>
      </CardHeader>
    </Card>
  );
}

// ❌ Bad - No types, default export
export default function StudentCard(props) {
  return <div>{props.student.name}</div>;
}
```

### Imports

```typescript
// ✅ Good - Organized imports
// React & hooks
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';

// Third-party libraries
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

// Internal utilities
import { apiClient } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';

// Types
import { Student } from '@/types';

// Components
import { Button } from '@/app/components/ui/button';
import { StudentCard } from './components/StudentCard';

// ❌ Bad - No organization
import { Button } from '@/app/components/ui/button';
import { Student } from '@/types';
import { useState } from 'react';
import { formatDate } from '@/lib/utils';
```

### Tailwind Classes

```tsx
// ✅ Good - Use cn() for conditional classes
import { cn } from '@/lib/utils';

<div className={cn(
  'p-4 rounded-lg border',
  isActive && 'bg-primary text-primary-foreground',
  isDisabled && 'opacity-50 cursor-not-allowed'
)} />

// ❌ Bad - String concatenation
<div className={`p-4 rounded-lg border ${isActive ? 'bg-primary' : ''}`} />
```

## 🧪 Testing

### Unit Tests (Future)

```typescript
// src/lib/utils.test.ts
import { describe, it, expect } from 'vitest';
import { formatINR } from './utils';

describe('formatINR', () => {
  it('formats numbers correctly', () => {
    expect(formatINR(1000)).toBe('₹1,000.00');
    expect(formatINR(100000)).toBe('₹1,00,000.00');
  });
});
```

### E2E Tests (Future)

```typescript
// tests/e2e/login.spec.ts
import { test, expect } from '@playwright/test';

test('user can login', async ({ page }) => {
  await page.goto('/auth/login');
  await page.fill('input[type="email"]', 'principal@school.com');
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard/principal');
});
```

## 🚫 Common Mistakes to Avoid

### 1. Using `any` Type

```typescript
// ❌ Bad
function fetchStudents(): Promise<any> {
  return apiClient.get('/students');
}

// ✅ Good
function fetchStudents(): Promise<Student[]> {
  return apiClient.get('/students');
}
```

### 2. Not Handling Loading & Error States

```typescript
// ❌ Bad
const { data } = useQuery({ queryKey: ['students'], queryFn: fetchStudents });

return <div>{data.map(...)}</div>;

// ✅ Good
const { data, isLoading, error } = useQuery({
  queryKey: ['students'],
  queryFn: fetchStudents
});

if (isLoading) return <Skeleton />;
if (error) return <ErrorMessage error={error} />;

return <div>{data.map(...)}</div>;
```

### 3. Not Using Path Aliases

```typescript
// ❌ Bad
import { Button } from '../../../components/ui/button';

// ✅ Good
import { Button } from '@/app/components/ui/button';
```

### 4. Hardcoding Values

```typescript
// ❌ Bad
const API_URL = 'http://localhost:3000/api';

// ✅ Good
const API_URL = import.meta.env.VITE_API_URL;
```

### 5. Ignoring TypeScript Errors

```typescript
// ❌ Bad
// @ts-ignore
const result = someFunction();

// ✅ Good - Fix the type issue
const result: ExpectedType = someFunction();
```

## 📚 Resources

### Documentation
- [React Docs](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [TanStack Query](https://tanstack.com/query/latest)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)

### Tools
- [TypeScript Playground](https://www.typescriptlang.org/play)
- [Can I Use](https://caniuse.com/) - Browser compatibility
- [Regex101](https://regex101.com/) - Test regex patterns

## 🤝 Code Review Checklist

### For Authors (before requesting review)

- [ ] Code compiles without errors
- [ ] No console.log statements
- [ ] No commented-out code
- [ ] All imports used
- [ ] TypeScript types defined (no `any`)
- [ ] Handles loading/error states
- [ ] Responsive design tested
- [ ] Dark mode tested
- [ ] No hardcoded values
- [ ] Follows naming conventions
- [ ] Added JSDoc for exported functions
- [ ] Updated documentation if needed

### For Reviewers

- [ ] Code logic is correct
- [ ] No security issues
- [ ] Performance considerations
- [ ] Accessibility (a11y) checks
- [ ] Error handling present
- [ ] Edge cases covered
- [ ] Code is readable
- [ ] Tests added/updated (when available)
- [ ] Documentation updated

## 💬 Communication

### Slack Channels
- `#dev-general` - General development discussions
- `#dev-frontend` - Frontend-specific questions
- `#dev-backend` - Backend API discussions
- `#code-review` - PR review requests
- `#deployments` - Deployment notifications

### Stand-ups (Daily)
- What did you complete yesterday?
- What will you work on today?
- Any blockers?

### Sprint Planning (Weekly)
- Review last sprint
- Plan next sprint
- Assign tasks
- Estimate story points

## 🆘 Getting Help

1. **Check documentation first:** README, QUICK_START, PROJECT_ARCHITECTURE
2. **Search closed issues:** Someone may have faced the same problem
3. **Ask in Slack:** #dev-general channel
4. **Schedule pairing session:** If stuck for > 2 hours
5. **Create an issue:** For bugs or feature requests

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Happy Coding! Let's build something amazing together! 🚀**
