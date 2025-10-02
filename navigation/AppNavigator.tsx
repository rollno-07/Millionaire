import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Screens
import SignInScreen from '../screens/SignInScreen';
import SignUpScreen from '../screens/SignUpScreen';
import HabitEntryScreen from '../screens/HabitEntryScreen';
import CreditDashboardScreen from '../screens/CreditDashboardScreen';
import LevelSystemScreen from '../screens/LevelSystemScreen';
import DailyCompletionScreen from '../screens/DailyCompletionScreen';

// Context
import { useApp } from '../context/AppContext';

// Types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  HabitEntry: undefined;
  LevelSystem: undefined;
};

export type AuthStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  DailyCompletion: undefined;
  Logout: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();

// Auth Stack Navigator
const AuthNavigator = () => {
  const { signIn, signUp, signInWithGoogleAuth } = useApp();

  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="SignIn">
        {({ navigation }) => (
          <SignInScreen
            onSignIn={signIn}
            onSignUp={() => navigation.navigate('SignUp')}
            onSignInWithGoogle={signInWithGoogleAuth}
            onForgotPassword={() => {
              // Handle forgot password
              console.log('Forgot password');
            }}
          />
        )}
      </AuthStack.Screen>
      <AuthStack.Screen name="SignUp">
        {({ navigation }) => (
          <SignUpScreen
            onSignUp={signUp}
            onSignIn={() => navigation.navigate('SignIn')}
          />
        )}
      </AuthStack.Screen>
    </AuthStack.Navigator>
  );
};

// Main Tab Navigator
const MainTabNavigator = () => {
  const { state, addHabit, completeHabit, refreshUserData, getMaxHabits, logout } = useApp();

  if (!state.user) return null;

  return (
    <MainTab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'DailyCompletion') {
            iconName = focused ? 'checkmark-circle' : 'checkmark-circle-outline';
          } else if (route.name === 'Logout') {
            iconName = focused ? 'power' : 'power-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <MainTab.Screen name="Dashboard">
        {({ navigation }) => (
          <CreditDashboardScreen
            credits={state.user.credits}
            level={state.user.level}
            habits={state.user.habits}
            creditHistory={state.user.creditHistory}
            onAddHabit={() => navigation.navigate('HabitEntry')}
            onViewLevels={() => navigation.navigate('LevelSystem')}
            onCompleteHabit={completeHabit}
          />
        )}
      </MainTab.Screen>
      <MainTab.Screen name="DailyCompletion">
        {({ navigation }) => (
          <DailyCompletionScreen
            habits={state.user.habits}
            creditHistory={state.user.creditHistory}
            onCompleteHabit={completeHabit}
            onBack={() => navigation.goBack()}
            onRefresh={refreshUserData}
          />
        )}
      </MainTab.Screen>
      <MainTab.Screen 
        name="Logout" 
        options={{ title: 'Logout' }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            logout();
          },
        }}
      >
        {() => null}
      </MainTab.Screen>
    </MainTab.Navigator>
  );
};

// Main Stack Navigator
const MainNavigator = () => {
  const { state, addHabit, getMaxHabits } = useApp();

  if (!state.user) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="HabitEntry">
        {({ navigation }) => (
          <HabitEntryScreen
            onAddHabit={(habit) => {
              addHabit(habit);
              navigation.goBack();
            }}
            onBack={() => navigation.goBack()}
            currentLevel={state.user?.level || 1}
            maxHabits={getMaxHabits()}
            currentHabits={state.user?.habits.length || 0}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="LevelSystem">
        {({ navigation }) => (
          <LevelSystemScreen
            currentLevel={state.user?.level || 1}
            currentCredits={state.user?.credits || 0}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

// Root Navigator
const AppNavigator = () => {
  const { state } = useApp();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {state.isAuthenticated ? (
          <Stack.Screen name="AppMain" component={MainNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
