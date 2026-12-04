import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import { apiFetch } from '../lib/api';

export interface AuthUser {
    publicId: string;
    username: string;
    bio?: string | null;
}

interface AuthContextType {
    user: AuthUser | null;
    isLoading: boolean;
    setUser: (user: AuthUser | null) => void;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchCurrentUser() {
            try {
                const res = await apiFetch('/api/users/me');

                if (res.ok) {
                    const data = await res.json();
                    setUser(data.user);
                }
            } catch {
                // Not logged in or server unreachable
            } finally {
                setIsLoading(false);
            }
        }

        fetchCurrentUser();
    }, []);

    async function logout() {
        await apiFetch('/api/users/logout', { method: 'POST' });

        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, isLoading, setUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
