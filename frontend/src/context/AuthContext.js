import React, { createContext, useReducer, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeBiometrics from 'react-native-biometrics';
import api from '../utils/api';

/**
 * Authentication Context
 * Manages global user state, token persistence, and biometrics.
 */

const AuthContext = createContext();

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  isBiometricsEnabled: false,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'RESTORE_TOKEN':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: !!action.payload.user,
        loading: false,
        isBiometricsEnabled: action.payload.isBiometricsEnabled,
      };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        loading: false,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    case 'SET_BIOMETRICS':
      return {
        ...state,
        isBiometricsEnabled: action.payload,
      };
    case 'STOP_LOADING':
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const rnBiometrics = new ReactNativeBiometrics();

  useEffect(() => {
    bootstrapAsync();
  }, []);

  // 1. Initial Load: Check for existing session
  const bootstrapAsync = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      const bioEnabled = await AsyncStorage.getItem('isBiometricsEnabled');
      
      const user = userStr ? JSON.parse(userStr) : null;
      
      dispatch({ 
        type: 'RESTORE_TOKEN', 
        payload: { 
          user, 
          isBiometricsEnabled: bioEnabled === 'true' 
        } 
      });
    } catch (e) {
      dispatch({ type: 'STOP_LOADING' });
    }
  };

  // 2. Login Action
  const login = async (accessToken, refreshToken, user) => {
    try {
      await AsyncStorage.setItem('accessToken', accessToken);
      await AsyncStorage.setItem('refreshToken', refreshToken);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user } });
    } catch (e) {
      console.error('[AUTH] Login save failed:', e);
    }
  };

  // 3. Logout Action
  const logout = async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken }).catch(() => {});
      }
      
      await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
      dispatch({ type: 'LOGOUT' });
    } catch (e) {
      console.error('[AUTH] Logout failed:', e);
    }
  };

  // 4. Biometric Setup
  const toggleBiometrics = async (enabled) => {
    try {
      if (enabled) {
        const { available, biometryType } = await rnBiometrics.isSensorAvailable();
        if (!available) throw new Error(`${biometryType} not available`);
        
        const { success } = await rnBiometrics.simplePrompt({
          promptMessage: 'Confirm biometric setup'
        });
        
        if (!success) return false;
      }
      
      await AsyncStorage.setItem('isBiometricsEnabled', enabled ? 'true' : 'false');
      dispatch({ type: 'SET_BIOMETRICS', payload: enabled });
      return true;
    } catch (e) {
      console.error('[BIOMETRIC] Error:', e.message);
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, toggleBiometrics, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
