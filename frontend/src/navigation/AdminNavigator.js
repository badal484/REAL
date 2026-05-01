import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminDashboard from '../screens/admin/AdminDashboard';
import PropertyModeration from '../screens/admin/PropertyModeration';
import AgentVerification from '../screens/admin/AgentVerification';
import ProfileScreen from '../screens/shared/ProfileScreen';
import PropertyDetailsScreen from '../screens/shared/PropertyDetailsScreen';
import VRViewerScreen from '../screens/shared/VRViewerScreen';
import EMICalculatorScreen from '../screens/shared/EMICalculatorScreen';
import theme from '../constants/theme';

import Icon from '../components/Icon';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const AdminTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: theme.COLORS.primary,
      tabBarInactiveTintColor: theme.COLORS.textMuted,
      tabBarStyle: {
        backgroundColor: theme.COLORS.surface,
        borderTopWidth: 0,
        height: Platform.OS === 'ios' ? 88 : 65,
        paddingBottom: Platform.OS === 'ios' ? 30 : 10,
        paddingTop: 10,
        ...theme.SHADOWS.dark,
        elevation: 10,
      },
      tabBarLabelStyle: {
        fontSize: 10,
        fontWeight: '700',
        marginBottom: Platform.OS === 'ios' ? 0 : 5,
      },
    }}
  >
    <Tab.Screen 
      name="Stats" 
      component={AdminDashboard} 
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="dashboard" color={color} size={size} />
      }}
    />
    <Tab.Screen 
      name="Review" 
      component={PropertyModeration} 
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="check" color={color} size={size} />
      }}
    />
    <Tab.Screen 
      name="Agents" 
      component={AgentVerification} 
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="users" color={color} size={size} />
      }}
    />
    <Tab.Screen 
      name="Profile" 
      component={ProfileScreen} 
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="user" color={color} size={size} />
      }}
    />
  </Tab.Navigator>
);

const AdminNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminTabs" component={AdminTabs} />
      <Stack.Screen name="PropertyDetails" component={PropertyDetailsScreen} />
      <Stack.Screen name="VRViewer" component={VRViewerScreen} />
      <Stack.Screen name="EMICalculator" component={EMICalculatorScreen} />
    </Stack.Navigator>
  );
};

export default AdminNavigator;
