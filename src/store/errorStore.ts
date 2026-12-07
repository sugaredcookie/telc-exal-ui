import { create } from 'zustand';

interface ErrorState {
  error: string | null;
  setError: (msg: string | null) => void;
  clearError: () => void;
}

export const useErrorStore = create<ErrorState>((set) => ({
  error: null,
  setError: (msg: string | null) => set({ error: msg }),
  clearError: () => set({ error: null }),
}));

export default useErrorStore;
