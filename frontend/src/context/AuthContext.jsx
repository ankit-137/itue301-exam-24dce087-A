import { createContext, useContext, useState } from 'react';

const AUTH_STORAGE_KEY = 'medislot_auth';

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { user: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      user: parsed.user || null,
      token: parsed.token || null,
      role: parsed.role || parsed.user?.role || null,
    };
  } catch {
    return { user: null, token: null, role: null };
  }
}

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initialAuth = readStoredAuth();
  const [user, setUser] = useState(initialAuth.user);
  const [token, setToken] = useState(initialAuth.token);
  const [role, setRole] = useState(initialAuth.role);

  // Store user details and token in state and localStorage so protected routes survive refresh
  const login = (userData, authToken) => {
    const nextUser = userData || null;
    const nextToken = authToken || null;
    const nextRole = userData?.role || null;

    setUser(nextUser);
    setToken(nextToken);
    setRole(nextRole);

    try {
      if (nextToken) {
        localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ user: nextUser, token: nextToken, role: nextRole })
        );
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted browser environments
    }
  };

  // Clear authentication state on logout
  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
