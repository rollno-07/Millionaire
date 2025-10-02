import React, { useState, useRef, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Animated, Linking } from 'react-native';
import LottieView from 'lottie-react-native';
import { AppProvider, useApp } from './context/AppContext';
import AppNavigator from './navigation/AppNavigator';
import LottieSplashScreen from './components/LottieSplashScreen';
import GlobalBackground from './components/GlobalBackground';
import SuccessAnimation from './components/SuccessAnimation';
import HabitCompletionModal from './components/HabitCompletionModal';
import { supabase } from './lib/supabase';

const AppContent = () => {
  const { state, hideSuccessAnimation, hideHabitCompletionModal } = useApp();
  const [showSplash, setShowSplash] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Handle deep linking for OAuth
  useEffect(() => {
    const handleDeepLink = async (url: string) => {
      console.log('Deep link received:', url);
      
      if (url.includes('auth/callback') || url.includes('access_token') || url.includes('refresh_token')) {
        console.log('OAuth callback detected, processing...');
        
        try {
          // Extract tokens from URL if present
          const urlObj = new URL(url);
          const accessToken = urlObj.searchParams.get('access_token');
          const refreshToken = urlObj.searchParams.get('refresh_token');
          
          if (accessToken && refreshToken) {
            console.log('Tokens found in URL, setting session...');
            const { data, error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            
            if (error) {
              console.error('Error setting session:', error);
            } else {
              console.log('Session set successfully:', data);
            }
          } else {
            // Try to get the current session
            const { data: { session }, error } = await supabase.auth.getSession();
            if (error) {
              console.error('Error getting session:', error);
            } else if (session) {
              console.log('OAuth callback successful, session found');
            } else {
              console.log('No session found after callback');
            }
          }
        } catch (error) {
          console.error('Error handling OAuth callback:', error);
        }
      }
    };

    // Listen for deep links
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });

    // Check if app was opened with a deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    return () => subscription?.remove();
  }, []);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }).start(() => {
        setShowSplash(false);
      });
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}> 
        <GlobalBackground />
        <LottieSplashScreen onAnimationComplete={() => {}} />
      </Animated.View>
    );
  }

  if (state.isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <GlobalBackground />
        <LottieView
          source={require('./assets/animations/Loading.json')}
          autoPlay
          loop
          style={styles.lottieLoader}
        />
      </View>
    );
  }

  if (state.showSuccessAnimation) {
    return (
      <View style={styles.loadingContainer}>
        <GlobalBackground />
        <SuccessAnimation onAnimationComplete={hideSuccessAnimation} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <GlobalBackground />
      <AppNavigator />
      
      {/* Habit Completion Modal */}
      {state.completedHabit && (
        <HabitCompletionModal
          visible={state.showHabitCompletionModal}
          habitName={state.completedHabit.name}
          streak={state.completedHabit.streak}
          creditsEarned={state.completedHabit.creditsEarned}
          roiPercentage={state.completedHabit.roiPercentage}
          totalCredits={state.completedHabit.totalCredits}
          onClose={hideHabitCompletionModal}
        />
      )}
    </View>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lottieLoader: {
    width: 200,
    height: 200,
  },
});
