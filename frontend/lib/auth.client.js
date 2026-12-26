'use client';

import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import API from './api';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const token = Cookies.get('access_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await API.get('/me/');
        setUser(res.data);
      } catch (error) {
        console.error('Error loading user:', error);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  return { user, loading };
};

export const logout = () => {
  Cookies.remove('access_token');
  Cookies.remove('refresh_token');
};