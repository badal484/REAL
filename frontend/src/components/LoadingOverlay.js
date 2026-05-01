import React from 'react';
import { View, ActivityIndicator, StyleSheet, Modal, Text } from 'react-native';
import theme from '../constants/theme';

/**
 * Premium Loading Overlay Component
 * Used for blocking UI during critical async operations.
 */

const LoadingOverlay = ({ visible, message = 'Processing...' }) => {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.container}>
        <View style={styles.content}>
          <ActivityIndicator size="large" color={theme.COLORS.primary} />
          {message && <Text style={styles.message}>{message}</Text>}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: theme.COLORS.surface,
    padding: 32,
    borderRadius: theme.SIZES.radiusLarge,
    alignItems: 'center',
    ...theme.SHADOWS.dark,
  },
  message: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: '600',
    color: theme.COLORS.textSecondary,
  }
});

export default LoadingOverlay;
