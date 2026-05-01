import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Button from './Button';
import theme from '../constants/theme';

/**
 * Premium Empty State Component
 */

const EmptyState = ({ 
  title, 
  description, 
  icon: Icon, 
  actionTitle, 
  onAction 
}) => {
  return (
    <View style={styles.container}>
      {Icon && <View style={styles.iconContainer}>{Icon}</View>}
      
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>

      {actionTitle && (
        <Button 
          title={actionTitle} 
          onPress={onAction} 
          style={styles.button}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: theme.COLORS.background,
  },
  iconContainer: {
    marginBottom: 24,
    opacity: 0.8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.COLORS.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: theme.COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  button: {
    width: 'auto',
    paddingHorizontal: 32,
  }
});

export default EmptyState;
