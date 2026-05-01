import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AgentDashboard from '../screens/agent/AgentDashboard';
import MyProperties from '../screens/agent/MyProperties';
import AddProperty from '../screens/agent/AddProperty';
import ProfileScreen from '../screens/shared/ProfileScreen';
import PropertyDetailsScreen from '../screens/shared/PropertyDetailsScreen';
import VRViewerScreen from '../screens/shared/VRViewerScreen';
import EMICalculatorScreen from '../screens/shared/EMICalculatorScreen';
import theme from '../constants/theme';

import Icon from '../components/Icon';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const AgentTabs = () => (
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
      name="Dashboard" 
      component={AgentDashboard} 
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="dashboard" color={color} size={size} />
      }}
    />
    <Tab.Screen 
      name="Listings" 
      component={MyProperties} 
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="listings" color={color} size={size} />
      }}
    />
    <Tab.Screen 
      name="Add" 
      component={AddProperty} 
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="add" color={color} size={size} />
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

const AgentNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AgentTabs" component={AgentTabs} />
      <Stack.Screen name="PropertyDetails" component={PropertyDetailsScreen} />
      <Stack.Screen name="VRViewer" component={VRViewerScreen} />
      <Stack.Screen name="EMICalculator" component={EMICalculatorScreen} />
    </Stack.Navigator>
  );
};

export default AgentNavigator;
