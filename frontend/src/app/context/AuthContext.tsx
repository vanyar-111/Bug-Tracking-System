import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, getToken, setToken, removeToken, User } from '../services/api';

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string, password: string, role: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // On app load, restore user from token if it exists
  useEffect(() => {
    const restoreUser = async () => {
      const token = getToken();
      if (token) {
        try {
          const { user } = await authAPI.me();
          // Normalize role to capitalize first letter
          setCurrentUser({
            ...user,
            role: (user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()) as User['role']
          });
        } catch {
          // Token expired or invalid — clear it
          removeToken();
        }
      }
      setLoading(false);
    };
    restoreUser();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { token, user } = await authAPI.login(email, password);
      setToken(token);
      setCurrentUser({
        ...user,
        role: (user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()) as User['role']
      });
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    removeToken();
    setCurrentUser(null);
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: string
  ): Promise<boolean> => {
    try {
      const { token, user } = await authAPI.register(name, email, password, role);
      setToken(token);
      setCurrentUser({
        ...user,
        role: (user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()) as User['role']
      });
      return true;
    } catch {
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
