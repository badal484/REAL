import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  ActivityIndicator, 
  StyleSheet, 
  View 
} from 'react-native';
import theme from '../constants/theme';

/**
 * Premium Button Component
 * Supports variants: primary, secondary, outline, ghost
 */

const Button = ({ 
  title, 
  onPress, 
  variant = 'primary', 
  loading = false, 
  disabled = false, 
  style, 
  textStyle,
  icon: Icon
}) => {
  const isOutline = variant === 'outline';
  const isGhost = variant === 'ghost';
  const isSecondary = variant === 'secondary';

  const containerStyles = [
    styles.container,
    isSecondary && styles.secondary,
    isOutline && styles.outline,
    isGhost && styles.ghost,
    disabled && styles.disabled,
    style
  ];

  const labelStyles = [
    styles.label,
    isOutline && styles.outlineLabel,
    isGhost && styles.ghostLabel,
    isSecondary && styles.secondaryLabel,
    textStyle
  ];

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={containerStyles}
    >
      {loading ? (
        <ActivityIndicator 
          color={isOutline || isGhost ? theme.COLORS.primary : theme.COLORS.textLight} 
        />
      ) : (
        <View style={styles.content}>
          {Icon && <View style={styles.iconContainer}>{Icon}</View>}
          <Text style={labelStyles}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 56,
    borderRadius: theme.SIZES.radius,
    backgroundColor: theme.COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    width: '100%',
  },
  secondary: {
    backgroundColor: theme.COLORS.secondary,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: theme.COLORS.primary,
  },
  ghost: {
    backgroundColor: 'transparent',
    height: 48,
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.COLORS.textLight,
  },
  secondaryLabel: {
    color: theme.COLORS.textLight,
  },
  outlineLabel: {
    color: theme.COLORS.primary,
  },
  ghostLabel: {
    color: theme.COLORS.primary,
  }
});

export default Button;
