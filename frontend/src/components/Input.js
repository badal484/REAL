import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  TouchableOpacity 
} from 'react-native';
import theme from '../constants/theme';

/**
 * Premium Input Component
 * Supports: Labels, Icons, Errors, and Password Toggling.
 */

const Input = ({ 
  label, 
  error, 
  icon: Icon, 
  isPassword = false, 
  style, 
  containerStyle,
  ...props 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={[styles.outerContainer, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <View style={[
        styles.inputContainer,
        isFocused && styles.inputFocused,
        error && styles.inputError,
        style
      ]}>
        {Icon && <View style={styles.iconContainer}>{Icon}</View>}
        
        <TextInput
          style={styles.input}
          placeholderTextColor={theme.COLORS.textMuted}
          secureTextEntry={isPassword && !showPassword}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />

        {isPassword && (
          <TouchableOpacity 
            onPress={() => setShowPassword(!showPassword)}
            style={styles.toggle}
          >
            <Text style={styles.toggleText}>
              {showPassword ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.COLORS.text,
    marginBottom: 8,
    marginLeft: 4,
  },
  inputContainer: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.COLORS.surface,
    borderWidth: 1,
    borderColor: theme.COLORS.border,
    borderRadius: theme.SIZES.radius,
    paddingHorizontal: 16,
  },
  inputFocused: {
    borderColor: theme.COLORS.primary,
    backgroundColor: theme.COLORS.surface,
    ...theme.SHADOWS.light,
  },
  inputError: {
    borderColor: theme.COLORS.error,
  },
  iconContainer: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: theme.COLORS.text,
    height: '100%',
  },
  toggle: {
    padding: 4,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.COLORS.primary,
    textTransform: 'uppercase',
  },
  errorText: {
    fontSize: 12,
    color: theme.COLORS.error,
    marginTop: 4,
    marginLeft: 4,
  }
});

export default Input;
