"use client";

import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import { getDefaultRoute, getRoleDisplayName } from '@/config/permissions';
import { ShieldX, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AccessDeniedPage() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? 'student';
  const dashboardRoute = getDefaultRoute(role);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md mx-auto">
        <div className="size-20 rounded-2xl bg-gradient-to-br from-red-500/10 to-rose-500/10 border border-red-200 dark:border-red-900 flex items-center justify-center mx-auto mb-6">
          <ShieldX className="size-10 text-red-500" />
        </div>

        <h1 className="text-3xl font-bold mb-2">Access Denied</h1>
        <p className="text-muted-foreground mb-2">
          You don't have permission to view this page.
        </p>
        <p className="text-sm text-muted-foreground mb-8">
          You're signed in as <span className="font-semibold text-foreground">{getRoleDisplayName(role)}</span>. 
          This page is restricted to other roles.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild>
            <Link href={dashboardRoute}>
              <ArrowLeft className="size-4 mr-2" />
              Go to My Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
