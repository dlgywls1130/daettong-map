import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, StackScreenProps } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SplashScreen as CustomSplashScreen } from './components/SplashScreen';
import { MapScreen } from './screens/MapScreen';
import { PlaceListScreen } from './screens/PlaceListScreen';
import { PlaceDetailScreen } from './screens/PlaceDetailScreen';
import { Place } from './types';

// 스플래시 스크린을 자동으로 숨기지 않도록 설정
SplashScreen.preventAutoHideAsync();

export type RootStackParamList = {
  Map: undefined;
  PlaceList: undefined;
  PlaceDetail: { place: Place };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  useEffect(() => {
    // 스플래시 스크린을 최소 2초간 표시
    const timer = setTimeout(() => {
      setIsSplashVisible(false);
      SplashScreen.hideAsync();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (isSplashVisible) {
    return (
      <CustomSplashScreen
        onFinish={() => {
          setIsSplashVisible(false);
          SplashScreen.hideAsync();
        }}
      />
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Stack.Screen name="Map" component={MapScreen} />
        <Stack.Screen name="PlaceList" component={PlaceListScreen} />
        <Stack.Screen name="PlaceDetail" component={PlaceDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

