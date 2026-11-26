/**
 * RBAC Permission Matrix
 * Defines what each role can do in the system
 */

import { Permission, UserRole } from '@/types';

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    { action: 'manage', resource: 'all' },
  ],

  school_chain_admin: [
    { action: 'manage', resource: 'school' },
    { action: 'read', resource: 'all' },
    { action: 'approve', resource: 'leave' },
  ],

  principal: [
    { action: 'read', resource: 'all' },
    { action: 'approve', resource: 'leave' },
    { action: 'approve', resource: 'fee' },
    { action: 'manage', resource: 'communication' },
    { action: 'manage', resource: 'report' },
  ],

  teacher: [
    { action: 'create', resource: 'attendance' },
    { action: 'update', resource: 'attendance' },
    { action: 'read', resource: 'student' },
    { action: 'create', resource: 'exam' },
    { action: 'update', resource: 'exam' },
    { action: 'read', resource: 'timetable' },
    { action: 'create', resource: 'communication' },
  ],

  student: [
    { action: 'read', resource: 'attendance', conditions: { ownRecord: true } },
    { action: 'read', resource: 'exam', conditions: { ownRecord: true } },
    { action: 'read', resource: 'fee', conditions: { ownRecord: true } },
    { action: 'read', resource: 'timetable' },
    { action: 'read', resource: 'library' },
  ],

  parent: [
    { action: 'read', resource: 'student', conditions: { wardOnly: true } },
    { action: 'read', resource: 'attendance', conditions: { wardOnly: true } },
    { action: 'read', resource: 'exam', conditions: { wardOnly: true } },
    { action: 'read', resource: 'fee', conditions: { wardOnly: true } },
    { action: 'create', resource: 'fee' }, // Can make payments
    { action: 'read', resource: 'timetable' },
    { action: 'create', resource: 'communication' },
  ],

  accountant: [
    { action: 'manage', resource: 'fee' },
    { action: 'read', resource: 'student' },
    { action: 'create', resource: 'report' },
    { action: 'read', resource: 'report' },
  ],

  receptionist: [
    { action: 'create', resource: 'visitor' },
    { action: 'read', resource: 'visitor' },
    { action: 'read', resource: 'student' },
    { action: 'read', resource: 'teacher' },
    { action: 'create', resource: 'communication' },
  ],

  hr_manager: [
    { action: 'manage', resource: 'teacher' },
    { action: 'manage', resource: 'payroll' },
    { action: 'manage', resource: 'leave' },
    { action: 'create', resource: 'report' },
    { action: 'read', resource: 'report' },
  ],

  medical_officer: [
    { action: 'manage', resource: 'health_record' },
    { action: 'read', resource: 'student' },
    { action: 'create', resource: 'communication' },
  ],

  transport_officer: [
    { action: 'manage', resource: 'transport' },
    { action: 'read', resource: 'student' },
    { action: 'create', resource: 'communication' },
  ],
};

/**
 * Get role display name
 */
export function getRoleDisplayName(role: UserRole): string {
  const names: Record<UserRole, string> = {
    super_admin: 'Super Admin',
    school_chain_admin: 'School Chain Admin',
    principal: 'Principal',
    teacher: 'Teacher',
    student: 'Student',
    parent: 'Parent',
    accountant: 'Accountant',
    receptionist: 'Receptionist',
    hr_manager: 'HR Manager',
    medical_officer: 'Medical Officer',
    transport_officer: 'Transport Officer',
  };
  return names[role];
}

/**
 * Get default redirect path after login based on role
 */
export function getDefaultRoute(role: UserRole): string {
  const routes: Record<UserRole, string> = {
    super_admin: '/dashboard/super-admin',
    school_chain_admin: '/dashboard/school-chain',
    principal: '/dashboard/principal',
    teacher: '/dashboard/teacher',
    student: '/dashboard/student',
    parent: '/dashboard/parent',
    accountant: '/dashboard/accountant',
    receptionist: '/dashboard/receptionist',
    hr_manager: '/dashboard/hr',
    medical_officer: '/dashboard/medical',
    transport_officer: '/dashboard/transport',
  };
  return routes[role];
}
