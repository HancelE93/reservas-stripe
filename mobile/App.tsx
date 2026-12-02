import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AccountScreen } from './src/screens/AccountScreen';
import { BookingsScreen } from './src/screens/BookingsScreen';
import { ExploreScreen, ExploreStackParamList } from './src/screens/ExploreScreen';
import { SpaceDetailScreen } from './src/screens/SpaceDetailScreen';

const Tab = createBottomTabNavigator();
const ExploreStack = createNativeStackNavigator<ExploreStackParamList>();

function ExploreNavigator() {
  const { colors } = useTheme();
  return (
    <ExploreStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
      }}
    >
      <ExploreStack.Screen
        name="ExploreList"
        component={ExploreScreen}
        options={{ headerShown: false }}
      />
      <ExploreStack.Screen
        name="SpaceDetail"
        component={SpaceDetailScreen}
        options={{ title: 'Detalle del espacio' }}
      />
    </ExploreStack.Navigator>
  );
}

function RootNavigator() {
  const { mode, colors } = useTheme();
  const navTheme = mode === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <NavigationContainer theme={navTheme}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor: colors.accent,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarStyle: {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
            },
            tabBarIcon: ({ color, size }) => {
              const icon =
                route.name === 'Explorar'
                  ? 'compass-outline'
                  : route.name === 'Reservas'
                    ? 'ticket-outline'
                    : 'person-outline';
              return <Ionicons name={icon} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Explorar" component={ExploreNavigator} />
          <Tab.Screen name="Reservas" component={BookingsScreen} />
          <Tab.Screen name="Cuenta" component={AccountScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
