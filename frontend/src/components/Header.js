import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import theme from '../constants/theme';

import Icon from './Icon';

/**
 * Premium Header Component
 */

const Header = ({ 
  title, 
  showBack = false, 
  rightElement, 
  transparent = false 
}) => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={[styles.safeArea, transparent && styles.transparent]}>
      <View style={styles.container}>
        <View style={styles.left}>
          {showBack && (
            <TouchableOpacity 
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon name="back" size={20} color={theme.COLORS.primary} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.center}>
          {title && <Text style={styles.title} numberOfLines={1}>{title}</Text>}
        </View>

        <View style={styles.right}>
          {rightElement}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: theme.COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.COLORS.divider,
  },
  transparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  left: {
    flex: 1,
    alignItems: 'flex-start',
  },
  center: {
    flex: 3,
    alignItems: 'center',
  },
  right: {
    flex: 1,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.COLORS.text,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: theme.COLORS.surfaceVariant,
  },
  backIcon: {
    fontSize: 24,
    color: theme.COLORS.primary,
    fontWeight: '300',
  }
});

export default Header;
