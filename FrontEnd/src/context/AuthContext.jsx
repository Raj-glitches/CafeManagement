import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
};

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {

    const token = localStorage.getItem('token');

    if (!token) {
      setLoading(false);
      return;
    }

    try {

      const userData = await authAPI.getMe();

      setUser(userData);

    } catch (err) {

      console.error(err);

      localStorage.removeItem('token');

      setUser(null);

    } finally {

      setLoading(false);

    }

  };

  // Step 1 Login (Email + Password)
  const login = async (credentials) => {

    return await authAPI.login(credentials);

  };

  // Step 2 OTP Verification
  const otpLogin = async (email, otp) => {

    const data = await authAPI.verifyLoginOtp({
      email,
      otp
    });

    localStorage.setItem('token', data.token);

    setUser(data.user);

    return data.user;

  };

  const logout = () => {

    localStorage.removeItem('token');

    setUser(null);

  };

  const isAuthenticated = () => {

    return !!user;

  };

  const isAdmin = () => {

    return user?.role === 'admin';

  };

  const value = {

    user,

    loading,

    login,

    otpLogin,

    logout,

    isAuthenticated,

    isAdmin

  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};