import { create } from "zustand";
import { persist } from "zustand/middleware";
import { clearAllTokens } from "../services/auth/tokenService";

interface User {
  email: string;
  studentID?: string;
  name?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (payload: { email: string; password: string }) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      // LOGIN FUNCTION
      login: async ({ email, password }) => {
        // Dummy validation (replace with API call later)
        const validEmail = "samadhanvishni7756@gmail.com";
        const validPassword = "7756";

        if (email === validEmail && password === validPassword) {
          set({
            user: { email },
            isAuthenticated: true,
          });

          return true;
        }

        return false;
      },

      // LOGOUT FUNCTION - Uses centralized token service
      logout: () => {
        clearAllTokens();
        set({ user: null, isAuthenticated: false });
      },
    }),
    { name: "auth-storage" } // stored in localStorage
  )
);
