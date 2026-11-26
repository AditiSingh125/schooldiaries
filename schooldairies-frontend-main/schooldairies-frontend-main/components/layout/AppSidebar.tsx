/**
 * App Sidebar
 * Role-aware navigation sidebar
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ClipboardCheck,
  IndianRupee,
  FileText,
  Calendar,
  BookOpen,
  Bus,
  Building2,
  Package,
  MessageSquare,
  HeartPulse,
  UserCog,
  LogOut,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';
import { getRoleDisplayName } from '@/config/permissions';

interface NavItem {
  title: string;
  icon: any;
  href: string;
  badge?: string;
  permissions?: string[]; // Which roles can see this item
}

function getNavigationItems(role: string): NavItem[] {
  const commonItems: NavItem[] = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      href: `/dashboard/${role.replace('_', '-')}`,
    },
  ];

  const roleSpecificItems: Record<string, NavItem[]> = {
    super_admin: [
      { title: 'Schools', icon: Building2, href: '/dashboard/schools' },
      { title: 'Analytics', icon: FileText, href: '/dashboard/analytics' },
    ],
    school_chain_admin: [
      { title: 'Schools', icon: Building2, href: '/dashboard/schools' },
      { title: 'Analytics', icon: FileText, href: '/dashboard/analytics' },
      { title: 'Leaves approval', icon: Calendar, href: '/dashboard/leaves' },
    ],
    principal: [
      { title: 'Students', icon: Users, href: '/dashboard/students' },
      { title: 'Teachers', icon: GraduationCap, href: '/dashboard/teachers' },
      { title: 'Attendance', icon: ClipboardCheck, href: '/dashboard/attendance' },
      { title: 'Fees', icon: IndianRupee, href: '/dashboard/fees' },
      { title: 'Examinations', icon: FileText, href: '/dashboard/examinations' },
      { title: 'Timetable', icon: Calendar, href: '/dashboard/timetable' },
      { title: 'Reports', icon: FileText, href: '/dashboard/reports' },
      { title: 'Communication', icon: MessageSquare, href: '/dashboard/communication' },
    ],
    teacher: [
      { title: 'My Timetable', icon: Calendar, href: '/dashboard/timetable' },
      { title: 'Attendance', icon: ClipboardCheck, href: '/dashboard/attendance' },
      { title: 'Students', icon: Users, href: '/dashboard/students' },
      { title: 'Examinations', icon: FileText, href: '/dashboard/examinations' },
      { title: 'Communication', icon: MessageSquare, href: '/dashboard/communication' },
    ],
    student: [
      { title: 'My Attendance', icon: ClipboardCheck, href: '/dashboard/attendance' },
      { title: 'My Results', icon: FileText, href: '/dashboard/examinations' },
      { title: 'Timetable', icon: Calendar, href: '/dashboard/timetable' },
      { title: 'Library', icon: BookOpen, href: '/dashboard/library' },
      { title: 'Fees', icon: IndianRupee, href: '/dashboard/fees' },
    ],
    parent: [
      { title: 'Ward Details', icon: Users, href: '/dashboard/students' },
      { title: 'Attendance', icon: ClipboardCheck, href: '/dashboard/attendance' },
      { title: 'Results', icon: FileText, href: '/dashboard/examinations' },
      { title: 'Fee Payment', icon: IndianRupee, href: '/dashboard/fees' },
      { title: 'Timetable', icon: Calendar, href: '/dashboard/timetable' },
      { title: 'Communication', icon: MessageSquare, href: '/dashboard/communication' },
    ],
    accountant: [
      { title: 'Fee Management', icon: IndianRupee, href: '/dashboard/fees' },
      { title: 'Students', icon: Users, href: '/dashboard/students' },
      { title: 'Reports', icon: FileText, href: '/dashboard/reports' },
    ],
    receptionist: [
      { title: 'Visitor Log', icon: ClipboardCheck, href: '/dashboard/visitors' },
      { title: 'Students', icon: Users, href: '/dashboard/students' },
      { title: 'Teachers', icon: GraduationCap, href: '/dashboard/teachers' },
      { title: 'Communication', icon: MessageSquare, href: '/dashboard/communication' },
    ],
    hr_manager: [
      { title: 'Teachers', icon: GraduationCap, href: '/dashboard/teachers' },
      { title: 'Payroll', icon: IndianRupee, href: '/dashboard/payroll' },
      { title: 'Leave Management', icon: Calendar, href: '/dashboard/leaves' },
      { title: 'Reports', icon: FileText, href: '/dashboard/reports' },
    ],
    medical_officer: [
      { title: 'Health Records', icon: HeartPulse, href: '/dashboard/health' },
      { title: 'Students', icon: Users, href: '/dashboard/students' },
    ],
    transport_officer: [
      { title: 'Transport', icon: Bus, href: '/dashboard/transport' },
      { title: 'Students', icon: Users, href: '/dashboard/students' },
    ],
  };

  return [...commonItems, ...(roleSpecificItems[role] || [])];
}

export function AppSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  if (!user) return null;

  const navItems = getNavigationItems(user.role);

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg bg-gradient-to-br from-teal-600 to-teal-700 flex items-center justify-center text-white font-bold text-sm">
            SD
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate">Schooldairies</p>
            <p className="text-xs text-muted-foreground truncate">{user.schoolName}</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <Link href={item.href}>
                        <item.icon className="size-4" />
                        <span>{item.title}</span>
                        {item.badge && (
                          <span className="ml-auto text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="size-9">
            <AvatarImage src={user.avatar} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground">{getRoleDisplayName(user.role)}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-md hover:bg-accent transition-colors"
        >
          <LogOut className="size-4" />
          <span>Logout</span>
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
