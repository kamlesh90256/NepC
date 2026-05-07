import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const stored_token = localStorage.getItem('token');
    const stored_user = localStorage.getItem('user');
    
    if (stored_token && stored_user) {
      setToken(stored_token);
      setUser(JSON.parse(stored_user));
    }
    setLoading(false);
  }, []);

  const login = (user_data, auth_token) => {
    setUser(user_data);
    setToken(auth_token);
    localStorage.setItem('token', auth_token);
    localStorage.setItem('user', JSON.stringify(user_data));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
