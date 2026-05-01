import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/buyer/HomeScreen';
import SearchScreen from '../screens/buyer/SearchScreen';
import SavedScreen from '../screens/buyer/SavedScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import PropertyDetailsScreen from '../screens/shared/PropertyDetailsScreen';
import VRViewerScreen from '../screens/shared/VRViewerScreen';
import EMICalculatorScreen from '../screens/shared/EMICalculatorScreen';
import theme from '../constants/theme';
import Icon from '../components/Icon';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const BuyerTabs = () => (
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
      name="Discovery" 
      component={HomeScreen} 
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="home" color={color} size={size} />
      }}
    />
    <Tab.Screen 
      name="Search" 
      component={SearchScreen} 
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="search" color={color} size={size} />
      }}
    />
    <Tab.Screen 
      name="Saved" 
      component={SavedScreen} 
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="heart" color={color} size={size} />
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

const BuyerNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={BuyerTabs} />
      <Stack.Screen name="PropertyDetails" component={PropertyDetailsScreen} />
      <Stack.Screen name="VRViewer" component={VRViewerScreen} />
      <Stack.Screen name="EMICalculator" component={EMICalculatorScreen} />
    </Stack.Navigator>
  );
};

export default BuyerNavigator;
