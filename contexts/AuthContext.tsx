import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthState } from '../types';
import { authService } from '../services/authService';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false
  });

  useEffect(() => {
    const user = authService.getCurrentUser();
    setState({
      user,
      isLoading: false,
      isAuthenticated: !!user
    });
  }, []);

  const login = async (email: string, password: string) => {
    const user = await authService.login(email, password);
    setState({ user, isLoading: false, isAuthenticated: true });
  };

  const signup = async (email: string, password: string) => {
    const user = await authService.signup(email, password);
    setState({ user, isLoading: false, isAuthenticated: true });
  };

  const logout = async () => {
    await authService.logout();
    setState({ user: null, isLoading: false, isAuthenticated: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, signup, logout }}>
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