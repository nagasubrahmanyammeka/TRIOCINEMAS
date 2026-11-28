import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

const normalizeUser = (data) => {
  if (!data) return null;
  const rawRole = (data.role || '').toUpperCase();
  let clientRole = 'CUSTOMER';
  let assignedCinemaId = data.theaterId || data.assignedCinemaId || null;

  if (rawRole.includes('ADMIN')) {
    clientRole = 'ADMIN';
  } else if (rawRole.includes('MANAGE')) {
    clientRole = 'THEATER_MANAGER';
    if (!assignedCinemaId) assignedCinemaId = 1;
  }

  return {
    id: data.id,
    email: data.email,
    fullName: data.fullName || data.name || 'Trio Member',
    phone: data.phone || '+91 98765 43210',
    preferredCity: data.preferredCity || localStorage.getItem('trio_city') || 'Hyderabad',
    membershipPlan: clientRole === 'CUSTOMER' ? (data.membershipPlan || 'Trio Premiere Member') : 'Enterprise Staff',
    role: clientRole,
    backendRole: data.role,
    assignedCinemaId,
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('trio_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('trio_token') || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      authApi
        .getMe()
        .then((res) => {
          const userObj = normalizeUser(res.data);
          setUser(userObj);
          localStorage.setItem('trio_user', JSON.stringify(userObj));
        })
        .catch((err) => {
          if (err.response && (err.response.status === 401 || err.response.status === 403)) {
            logout();
          }
        });
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      const { token: jwtToken, ...rawUserData } = res.data;
      const userObj = normalizeUser(rawUserData);

      setToken(jwtToken);
      setUser(userObj);
      localStorage.setItem('trio_token', jwtToken);
      localStorage.setItem('trio_user', JSON.stringify(userObj));
      return { success: true, user: userObj };
    } catch (err) {
      if (err.response) {
        return {
          success: false,
          message: err.response.data?.message || err.response.data?.error || 'Invalid email or password. Please check your credentials.',
        };
      }
      return {
        success: false,
        message: 'Unable to connect to Trio Cinemas authentication service. Ensure the backend gateway is running on port 8000.',
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    setLoading(true);
    try {
      const payload = {
        name: formData.fullName || formData.name,
        fullName: formData.fullName || formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
      };
      const res = await authApi.register(payload);
      const { token: jwtToken, ...rawUserData } = res.data;
      const userObj = normalizeUser(rawUserData);

      setToken(jwtToken);
      setUser(userObj);
      localStorage.setItem('trio_token', jwtToken);
      localStorage.setItem('trio_user', JSON.stringify(userObj));
      return { success: true, user: userObj };
    } catch (err) {
      if (err.response) {
        return {
          success: false,
          message: err.response.data?.message || err.response.data?.error || 'Registration failed. Email might already exist or password is under 6 characters.',
        };
      }
      return {
        success: false,
        message: 'Unable to connect to Trio Cinemas authentication service. Ensure the backend gateway is running on port 8000.',
      };
    } finally {
      setLoading(false);
    }
  };

  const quickSwitchRole = (targetRole) => {
    const role = targetRole.toUpperCase();
    let fullName = 'Super Administrator';
    let email = 'admin@triocinemas.com';
    let assignedCinemaId = null;

    if (role === 'THEATER_MANAGER') {
      fullName = 'Rajesh Kumar (Trio Hyderabad)';
      email = 'manager@triocinemas.com';
      assignedCinemaId = 1;
    } else if (role === 'CUSTOMER') {
      fullName = 'Priya Sharma';
      email = 'customer@triocinemas.com';
    }

    const demoUser = {
      id: role === 'ADMIN' ? 1 : role === 'THEATER_MANAGER' ? 2 : 3,
      email,
      fullName,
      phone: '+91 98765 43210',
      preferredCity: localStorage.getItem('trio_city') || 'Hyderabad',
      membershipPlan: role === 'CUSTOMER' ? 'Trio Gold Premiere' : 'Enterprise Staff',
      role,
      assignedCinemaId,
    };

    setUser(demoUser);
    localStorage.setItem('trio_user', JSON.stringify(demoUser));
    return demoUser;
  };

  const updateProfile = (updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      localStorage.setItem('trio_user', JSON.stringify(next));
      return next;
    });
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
    setToken(null);
    localStorage.removeItem('trio_token');
    localStorage.removeItem('trio_user');
  };

  const isAdmin = user?.role === 'ADMIN';
  const isTheaterManager = user?.role === 'THEATER_MANAGER';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        quickSwitchRole,
        updateProfile,
        logout,
        isAdmin,
        isTheaterManager,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
