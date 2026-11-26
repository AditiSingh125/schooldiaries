/**
 * Command Palette
 * Global search and quick actions (Cmd+K)
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  IndianRupee,
  FileText,
  Calendar,
  Settings,
  LogOut,
} from 'lucide-react';

interface Command {
  id: string;
  label: string;
  icon: any;
  action: () => void;
  group: string;
  keywords?: string[];
}

export function CommandPalette() {
  const router = useRouter();
  const { commandPaletteOpen, toggleCommandPalette } = useUIStore();
  const { logout, user } = useAuthStore();
  const [search, setSearch] = useState('');

  // Keyboard shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleCommandPalette();
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [toggleCommandPalette]);

  if (!user) return null;

  const commands: Command[] = [
    // Navigation
    {
      id: 'nav-dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      action: () => router.push(`/dashboard/${user.role.replace('_', '-')}`),
      group: 'Navigation',
    },
    {
      id: 'nav-students',
      label: 'Students',
      icon: Users,
      action: () => router.push('/dashboard/students'),
      group: 'Navigation',
      keywords: ['student', 'pupils'],
    },
    {
      id: 'nav-attendance',
      label: 'Attendance',
      icon: ClipboardCheck,
      action: () => router.push('/dashboard/attendance'),
      group: 'Navigation',
      keywords: ['present', 'absent', 'mark'],
    },
    {
      id: 'nav-fees',
      label: 'Fees',
      icon: IndianRupee,
      action: () => router.push('/dashboard/fees'),
      group: 'Navigation',
      keywords: ['payment', 'fee', 'money'],
    },
    {
      id: 'nav-exams',
      label: 'Examinations',
      icon: FileText,
      action: () => router.push('/dashboard/examinations'),
      group: 'Navigation',
      keywords: ['exam', 'test', 'results', 'marks'],
    },
    {
      id: 'nav-timetable',
      label: 'Timetable',
      icon: Calendar,
      action: () => router.push('/dashboard/timetable'),
      group: 'Navigation',
      keywords: ['schedule', 'classes'],
    },

    // Actions
    {
      id: 'action-settings',
      label: 'Settings',
      icon: Settings,
      action: () => router.push('/dashboard/settings'),
      group: 'Actions',
    },
    {
      id: 'action-logout',
      label: 'Logout',
      icon: LogOut,
      action: () => {
        logout();
        router.push('/auth/login');
      },
      group: 'Actions',
    },
  ];

  const filteredCommands = commands.filter((command) => {
    const searchLower = search.toLowerCase();
    const labelMatch = command.label.toLowerCase().includes(searchLower);
    const keywordMatch = command.keywords?.some((kw) =>
      kw.toLowerCase().includes(searchLower)
    );
    return labelMatch || keywordMatch;
  });

  const groupedCommands = filteredCommands.reduce((acc, command) => {
    if (!acc[command.group]) {
      acc[command.group] = [];
    }
    acc[command.group].push(command);
    return acc;
  }, {} as Record<string, Command[]>);

  const handleSelect = (command: Command) => {
    command.action();
    toggleCommandPalette();
    setSearch('');
  };

  return (
    <CommandDialog open={commandPaletteOpen} onOpenChange={toggleCommandPalette}>
      <CommandInput
        placeholder="Type a command or search..."
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {Object.entries(groupedCommands).map(([group, commands], index) => (
          <div key={group}>
            {index > 0 && <CommandSeparator />}
            <CommandGroup heading={group}>
              {commands.map((command) => (
                <CommandItem
                  key={command.id}
                  onSelect={() => handleSelect(command)}
                >
                  <command.icon className="mr-2 size-4" />
                  <span>{command.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </div>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
