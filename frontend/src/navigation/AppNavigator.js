import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import BuyerNavigator from './BuyerNavigator';
import AgentNavigator from './AgentNavigator';
import AdminNavigator from './AdminNavigator';
import theme from '../constants/theme';

/**
 * Root Navigator
 * Dynamically switches between navigation stacks based on user role and auth state.
 */

const AppNavigator = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.COLORS.background }}>
        <ActivityIndicator size="large" color={theme.COLORS.primary} />
      </View>
    );
  }

  const renderStack = () => {
    if (!isAuthenticated) return <AuthNavigator />;

    switch (user?.role) {
      case 'Buyer':
        return <BuyerNavigator />;
      case 'Agent':
        return <AgentNavigator />;
      case 'Admin':
        return <AdminNavigator />;
      default:
        return <AuthNavigator />;
    }
  };

  return (
    <NavigationContainer>
      {renderStack()}
    </NavigationContainer>
  );
};

export default AppNavigator;
