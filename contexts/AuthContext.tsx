import { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react';
import { request } from '~/lib/api';
import { saveToken, saveRefreshToken, getToken, clearAll } from '~/lib/secureStorage';

type User = { id: string; email: string; name: string };

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
};

type AuthAction =
  | { type: 'SIGN_IN'; payload: User }
  | { type: 'SIGN_OUT' }
  | { type: 'UPDATE_USER'; payload: Partial<User> }
  | { type: 'SET_LOADING'; payload: boolean };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SIGN_IN':
      return { user: action.payload, isAuthenticated: true, isLoading: false };
    case 'SIGN_OUT':
      return { user: null, isAuthenticated: false, isLoading: false };
    case 'UPDATE_USER':
      return { ...state, user: state.user ? { ...state.user, ...action.payload } : null };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

type AuthContextValue = {
  state: AuthState;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (name: string) => Promise<void>;
  checkAuth: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  const checkAuth = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const token = await getToken();
      if (!token) { dispatch({ type: 'SIGN_OUT' }); return; }
      const data = await request<{ data: { user: User } }>('/api/v1/users/me');
      dispatch({ type: 'SIGN_IN', payload: data.data.user });
    } catch {
      dispatch({ type: 'SIGN_OUT' });
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const data = await request<{ data: { accessToken: string; refreshToken: string; user: User } }>(
      '/api/v1/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) },
    );
    await saveToken(data.data.accessToken);
    await saveRefreshToken(data.data.refreshToken);
    dispatch({ type: 'SIGN_IN', payload: data.data.user });
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const data = await request<{ data: { accessToken: string; refreshToken: string; user: User } }>(
      '/api/v1/auth/register',
      { method: 'POST', body: JSON.stringify({ name, email, password }) },
    );
    await saveToken(data.data.accessToken);
    await saveRefreshToken(data.data.refreshToken);
    dispatch({ type: 'SIGN_IN', payload: data.data.user });
  }, []);

  const signOut = useCallback(async () => {
    try { await request('/api/v1/auth/logout', { method: 'POST' }); } catch {}
    await clearAll();
    dispatch({ type: 'SIGN_OUT' });
  }, []);

  const updateUser = useCallback(async (name: string) => {
    const data = await request<{ data: { user: User } }>(
      '/api/v1/users/me',
      { method: 'PATCH', body: JSON.stringify({ name }) },
    );
    dispatch({ type: 'UPDATE_USER', payload: data.data.user });
  }, []);

  return (
    <AuthContext.Provider value={{ state, signIn, signUp, signOut, updateUser, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
