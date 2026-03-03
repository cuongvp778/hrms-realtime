import { create } from 'zustand';
import { supabase } from '@/lib/supabase';

interface UserProfile {
    id: string;
    full_name: string;
    role: 'admin' | 'manager' | 'employee';
    department?: string;
}

interface AuthState {
    user: UserProfile | null;
    loading: boolean;
    setUser: (user: UserProfile | null) => void;
    signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    loading: true,
    setUser: (user) => set({ user, loading: false }),
    signOut: async () => {
        await supabase.auth.signOut();
        set({ user: null });
    },
}));
