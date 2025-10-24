import { create } from "zustand"
import type { UserResponse } from "./zod-schemas"

interface AuthStore {
  user: UserResponse | null
  isAdmin: boolean
  setUser: (user: UserResponse | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAdmin: false,
  setUser: (user) =>
    set({
      user,
      isAdmin: user?.roles?.includes("admin") ?? false,
    }),
  logout: () => set({ user: null, isAdmin: false }),
}))
