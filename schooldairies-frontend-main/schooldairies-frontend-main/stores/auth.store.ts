/**
 * Authentication & Authorization Store
 * Manages user session, JWT tokens, and RBAC permissions using Casl.js
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AbilityBuilder, createMongoAbility, MongoAbility } from '@casl/ability';
import { User, Permission, Action, Resource } from '@/types';
import { ROLE_PERMISSIONS } from '@/config/permissions';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  ability: MongoAbility | null;
  isAuthenticated: boolean;
  
  // Actions
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  
  // Permission helpers
  can: (action: Action, resource: Resource) => boolean;
  cannot: (action: Action, resource: Resource) => boolean;
}

/**
 * Build Casl ability from permissions
 */
function buildAbility(permissions: Permission[]): MongoAbility {
  const { can, build } = new AbilityBuilder(createMongoAbility);

  permissions.forEach((permission) => {
    if (permission.resource === 'all') {
      can(permission.action, 'all');
    } else {
      if (permission.conditions) {
        can(permission.action, permission.resource, permission.conditions);
      } else {
        can(permission.action, permission.resource);
      }
    }
  });

  return build();
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      ability: null,
      isAuthenticated: false,

      login: (user, accessToken, refreshToken) => {
        const permissions = user.permissions || ROLE_PERMISSIONS[user.role] || [];
        const ability = buildAbility(permissions);

        set({
          user,
          accessToken,
          refreshToken,
          ability,
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          ability: null,
          isAuthenticated: false,
        });
      },

      updateUser: (updates) => {
        const currentUser = get().user;
        if (!currentUser) return;

        const updatedUser = { ...currentUser, ...updates };
        set({ user: updatedUser });
      },

      setTokens: (accessToken, refreshToken) => {
        set({ accessToken, refreshToken });
      },

      can: (action, resource) => {
        const ability = get().ability;
        if (!ability) return false;
        return ability.can(action, resource);
      },

      cannot: (action, resource) => {
        const ability = get().ability;
        if (!ability) return true;
        return ability.cannot(action, resource);
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
