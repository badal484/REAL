import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

/**
 * Premium Design System for UrbanSpace
 * Strategy: Luxury, Clean, Modern
 */

export const COLORS = {
  // Brand Colors
  primary: '#0F172A',     // Deep Slate / Navy
  secondary: '#B45309',   // Amber / Golden Copper
  accent: '#3B82F6',      // Premium Blue
  
  // Backgrounds
  background: '#F8FAFC',  // Off-white
  surface: '#FFFFFF',     // Pure White
  surfaceVariant: '#F1F5F9',
  
  // Text
  text: '#0F172A',        // Darkest
  textSecondary: '#64748B', // Muted
  textMuted: '#94A3B8',
  textLight: '#FFFFFF',
  
  // Status
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
  
  // Borders
  border: '#E2E8F0',
  divider: '#F1F5F9',
  
  // Overlays
  overlay: 'rgba(0, 0, 0, 0.4)',
  glass: 'rgba(255, 255, 255, 0.8)',
};

export const SIZES = {
  // Global sizes
  base: 8,
  font: 14,
  radius: 12,
  radiusLarge: 20,
  padding: 24,
  margin: 24,
  
  // Font sizes
  h1: 32,
  h2: 24,
  h3: 20,
  h4: 18,
  body1: 16,
  body2: 14,
  body3: 12,
  
  // App dimensions
  width,
  height,
};

export const SHADOWS = {
  light: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  dark: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
};

export const FONTS = {
  bold: 'System', // Will be replaced by custom fonts if linked
  semiBold: 'System',
  medium: 'System',
  regular: 'System',
};

const theme = { COLORS, SIZES, SHADOWS, FONTS };

export default theme;
