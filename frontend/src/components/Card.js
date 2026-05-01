import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import theme from '../constants/theme';

/**
 * Premium Card Component
 * A flexible container with standard padding, radius, and shadows.
 */

const Card = ({ children, style, onPress, noPadding = false }) => {
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container 
      activeOpacity={0.9}
      onPress={onPress}
      style={[
        styles.container, 
        noPadding && { padding: 0 },
        style
      ]}
    >
      {children}
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.COLORS.surface,
    borderRadius: theme.SIZES.radiusLarge,
    padding: theme.SIZES.padding,
    marginBottom: 16,
    ...theme.SHADOWS.medium,
  }
});

export default Card;
