/**
 * Role-Based Access Control — Route ACL + Hook
 * Centralizes which roles can access which routes and which features.
 */

import { useAuthStore } from '@/stores/auth.store';
import { UserRole, Action, Resource } from '@/types';

/* ─────────────────────────────────────────────
   ROUTE ACCESS CONTROL LIST
   Maps dashboard paths to the roles that can access them.
   Role dashboards (e.g. /dashboard/principal) are implicitly
   accessible to their own role and are NOT listed here.
───────────────────────────────────────────── */

const ROUTE_ACCESS: Record<string, UserRole[]> = {
  '/dashboard/students': [
    'super_admin', 'school_chain_admin', 'principal', 'teacher',
    'accountant', 'receptionist', 'medical_officer', 'transport_officer',
  ],
  '/dashboard/students/admission': [
    'super_admin', 'school_chain_admin', 'principal', 'receptionist',
  ],
  '/dashboard/fees': [
    'super_admin', 'school_chain_admin', 'principal', 'accountant', 'parent', 'student',
  ],
  '/dashboard/attendance': [
    'super_admin', 'school_chain_admin', 'principal', 'teacher', 'student', 'parent',
  ],
  '/dashboard/examinations': [
    'super_admin', 'school_chain_admin', 'principal', 'teacher', 'student', 'parent',
  ],
  '/dashboard/timetable': [
    'super_admin', 'school_chain_admin', 'principal', 'teacher', 'student', 'parent',
  ],
  '/dashboard/communication': [
    'super_admin', 'school_chain_admin', 'principal', 'teacher',
    'student', 'parent', 'accountant', 'receptionist',
    'hr_manager', 'medical_officer', 'transport_officer',
  ],
  '/dashboard/teachers': [
    'super_admin', 'school_chain_admin', 'principal', 'hr_manager', 'receptionist',
  ],
  '/dashboard/payroll': [
    'super_admin', 'principal', 'hr_manager',
  ],
  '/dashboard/leaves': [
    'super_admin', 'school_chain_admin', 'principal', 'hr_manager', 'teacher',
  ],
  '/dashboard/library': [
    'super_admin', 'school_chain_admin', 'principal', 'teacher', 'student',
  ],
  '/dashboard/health': [
    'super_admin', 'principal', 'medical_officer',
  ],
  '/dashboard/transport': [
    'super_admin', 'principal', 'transport_officer', 'parent', 'student',
  ],
  '/dashboard/visitors': [
    'super_admin', 'principal', 'receptionist',
  ],
  '/dashboard/reports': [
    'super_admin', 'school_chain_admin', 'principal', 'accountant', 'hr_manager',
  ],
  '/dashboard/analytics': [
    'super_admin', 'school_chain_admin',
  ],
  '/dashboard/schools': [
    'super_admin', 'school_chain_admin',
  ],
};

/* ─────────────────────────────────────────────
   ADMIN ROLES — can see management UI (add, edit, delete, export)
───────────────────────────────────────────── */

const ADMIN_ROLES: UserRole[] = [
  'super_admin', 'school_chain_admin', 'principal',
];

/* ─────────────────────────────────────────────
   PURE FUNCTIONS
───────────────────────────────────────────── */

/**
 * Check if a role can access a given dashboard route.
 * Role-specific dashboard pages (/dashboard/principal etc.) are always
 * accessible to their matching role.
 */
export function canRoleAccess(role: UserRole, pathname: string): boolean {
  // Role dashboards: /dashboard/principal → principal, /dashboard/hr → hr_manager, etc.
  const roleDashboardMap: Record<string, UserRole> = {
    '/dashboard/super-admin': 'super_admin',
    '/dashboard/school-chain': 'school_chain_admin',
    '/dashboard/principal': 'principal',
    '/dashboard/teacher': 'teacher',
    '/dashboard/student': 'student',
    '/dashboard/parent': 'parent',
    '/dashboard/accountant': 'accountant',
    '/dashboard/receptionist': 'receptionist',
    '/dashboard/hr': 'hr_manager',
    '/dashboard/medical': 'medical_officer',
    '/dashboard/transport': 'transport_officer',
  };

  // Own role dashboard is always accessible
  const dashboardRole = roleDashboardMap[pathname];
  if (dashboardRole === role) return true;

  // Super admin can access everything
  if (role === 'super_admin') return true;

  // Check if the exact path is in the ACL
  if (ROUTE_ACCESS[pathname]) {
    return ROUTE_ACCESS[pathname].includes(role);
  }

  // Dynamic routes: check parent path (e.g. /dashboard/students/123 → /dashboard/students)
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 2) {
    const parentPath = '/' + segments.slice(0, 2).join('/');
    if (ROUTE_ACCESS[parentPath]) {
      return ROUTE_ACCESS[parentPath].includes(role);
    }
  }

  // Access denied page is always accessible
  if (pathname === '/dashboard/access-denied') return true;

  // Default: deny access for unknown routes
  return false;
}

/**
 * Check if a role is an admin role (can perform management actions).
 */
export function isAdminRole(role: UserRole): boolean {
  return ADMIN_ROLES.includes(role);
}

/* ─────────────────────────────────────────────
   REACT HOOK
───────────────────────────────────────────── */

interface RoleAccess {
  /** Current user role */
  role: UserRole;
  /** Check CASL permission: can(action, resource) */
  can: (action: Action, resource: Resource) => boolean;
  /** Check if current role can access a given route */
  canAccessRoute: (path: string) => boolean;
  /** Whether the user has admin-level privileges */
  isAdmin: boolean;
  /** Whether the user is a teacher */
  isTeacher: boolean;
  /** Whether the user is a student */
  isStudent: boolean;
  /** Whether the user is a parent */
  isParent: boolean;
}

/**
 * Hook to access the current user's role and permission helpers.
 * Use in any page or component to conditionally show/hide features.
 *
 * @example
 * const { role, can, isAdmin } = useRoleAccess();
 * if (can('manage', 'fee')) { showCollectButton(); }
 */
export function useRoleAccess(): RoleAccess {
  const user = useAuthStore((s) => s.user);
  const canPermission = useAuthStore((s) => s.can);
  const role = user?.role ?? 'student';

  return {
    role,
    can: canPermission,
    canAccessRoute: (path: string) => canRoleAccess(role, path),
    isAdmin: isAdminRole(role),
    isTeacher: role === 'teacher',
    isStudent: role === 'student',
    isParent: role === 'parent',
  };
}
