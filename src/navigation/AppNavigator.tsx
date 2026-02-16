import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { AddShiftScreen } from '../screens/AddShiftScreen';
import { ShiftDetailScreen } from '../screens/ShiftDetailScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { Shift, Settings } from '../types';

export type RootStackParamList = {
  Home: undefined;
  AddShift: { shift?: Shift };
  ShiftDetail: { shift: Shift };
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0f172a',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: '700',
          },
          contentStyle: {
            backgroundColor: '#0f172a',
          },
        }}
      >
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'ShiftCalc' }}
        />
        <Stack.Screen 
          name="AddShift" 
          component={AddShiftScreen} 
          options={{ title: 'Add Shift' }}
        />
        <Stack.Screen 
          name="ShiftDetail" 
          component={ShiftDetailScreen} 
          options={{ title: 'Shift Details' }}
        />
        <Stack.Screen 
          name="Settings" 
          component={SettingsScreen} 
          options={{ title: 'Pay Settings' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};