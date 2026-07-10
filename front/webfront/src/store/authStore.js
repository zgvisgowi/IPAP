import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,

      setTokens: ({ accessToken, refreshToken }) =>
        set({
          accessToken,
          refreshToken: refreshToken ?? get().refreshToken,
        }),

      setUser: (user) => set({ user }),
      loginSuccess: ({ accessToken, refreshToken, user }) =>
        set({ accessToken, refreshToken, user }),

      logout: () =>
        set({ accessToken: null, refreshToken: null, user: null }),

      /** returns true if the current user has ANY of the given roles */
      hasRole: (...roles) => {
        const userRoles = get().user?.roles?.map((r) => r.name) ?? [];
        return roles.some((role) => userRoles.includes(role));
      },

      /** primary role used to pick which dashboard to redirect to */
      primaryRole: () => {
        const userRoles = get().user?.roles?.map((r) => r.name) ?? [];
        if (userRoles.includes("admin")) return "admin";
        if (userRoles.includes("doctor")) return "doctor";
        if (userRoles.includes("patient")) return "patient";
        return null;
      },

      isAuthenticated: () => !!get().accessToken,
    }),
    
   {
      name: "hms-auth", // localStorage key
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
    }
  )
);
