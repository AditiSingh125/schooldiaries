'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth.store';
import { getDefaultRoute } from '@/config/permissions';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { User, UserRole } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'principal@school.com',
      password: 'password123',
    },
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Determine mock role based on email to make testing all roles easy
      let role: UserRole = 'principal';
      let displayName = 'Principal User';
      const email = data.email.toLowerCase();
      
      if (email.includes('super')) {
        role = 'super_admin';
        displayName = 'Super Admin';
      } else if (email.includes('chain') || email.includes('school_chain')) {
        role = 'school_chain_admin';
        displayName = 'School Chain Admin';
      } else if (email.includes('teacher')) {
        role = 'teacher';
        displayName = 'Teacher User';
      } else if (email.includes('student')) {
        role = 'student';
        displayName = 'Student User';
      } else if (email.includes('parent')) {
        role = 'parent';
        displayName = 'Parent User';
      } else if (email.includes('accountant')) {
        role = 'accountant';
        displayName = 'Accountant User';
      } else if (email.includes('receptionist')) {
        role = 'receptionist';
        displayName = 'Receptionist User';
      } else if (email.includes('hr')) {
        role = 'hr_manager';
        displayName = 'HR Manager';
      } else if (email.includes('medical') || email.includes('health') || email.includes('doctor')) {
        role = 'medical_officer';
        displayName = 'Medical Officer';
      } else if (email.includes('transport') || email.includes('bus')) {
        role = 'transport_officer';
        displayName = 'Transport Officer';
      }

      // Mock user data
      const mockUser: User = {
        id: 'user_' + role,
        email: data.email,
        name: displayName,
        role: role,
        avatar: undefined,
        phone: '+91 98765 43210',
        schoolId: 'school_1',
        schoolName: 'Greenwood International School',
        permissions: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockTokens = {
        accessToken: 'mock_access_token',
        refreshToken: 'mock_refresh_token',
      };

      login(mockUser, mockTokens.accessToken, mockTokens.refreshToken);
      toast.success(`Logged in as ${displayName}`);
      router.push(getDefaultRoute(mockUser.role));
    } catch (error) {
      toast.error('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="space-y-1">
        <div className="flex justify-center mb-4">
          <div className="size-16 rounded-xl bg-primary flex items-center justify-center text-primary-foreground">
            <span className="text-lg font-bold">SD</span>
          </div>
        </div>
        <CardTitle className="text-2xl text-center">Welcome back</CardTitle>
        <CardDescription className="text-center">
          Enter your credentials to access your account
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="principal@school.com"
              {...register('email')}
              disabled={isLoading}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/auth/forgot-password"
                className="text-sm text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                {...register('password')}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign in'
            )}
          </Button>
          <div className="text-sm text-center text-muted-foreground">
            Try custom emails to login as other roles (e.g. <code>accountant@school.com</code>, <code>receptionist@school.com</code>, etc.)
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
