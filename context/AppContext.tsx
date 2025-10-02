import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { Alert, AppState } from 'react-native';
import { supabase, signInWithEmail, signUpWithEmail, signInWithGoogle, signOut, getCurrentUser, getSession, testConnection, ensureSession } from '../lib/supabase';
import { getUserData, saveUserData, addHabit as addHabitToDB, updateHabit as updateHabitInDB, resetDailyHabits as resetDailyHabitsInDB, runDatabaseDiagnostic, saveCreditHistory, saveHabitCompletion, trackUserSession, getComprehensiveUserData } from '../lib/supabaseService';
import { storage } from '../utils/storage';

// Types
export interface Habit {
  id: string;
  name: string;
  description: string;
  roi: number;
  frequency: string;
  completedToday: boolean;
  streak: number;
  lastCompleted?: Date;
  createdAt: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  credits: number;
  level: number;
  habits: Habit[];
  creditHistory: number[];
  createdAt: Date;
}

export interface AppStateType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  showSuccessAnimation: boolean;
  showHabitCompletionModal: boolean;
  completedHabit: {
    name: string;
    streak: number;
    creditsEarned: number;
    roiPercentage: number;
    totalCredits: number;
  } | null;
}

// Actions
type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'ADD_HABIT'; payload: Habit }
  | { type: 'COMPLETE_HABIT'; payload: string }
  | { type: 'UPDATE_CREDITS'; payload: number }
  | { type: 'LEVEL_UP'; payload: number }
  | { type: 'SHOW_SUCCESS_ANIMATION' }
  | { type: 'HIDE_SUCCESS_ANIMATION' }
  | { type: 'SHOW_HABIT_COMPLETION_MODAL'; payload: { name: string; streak: number; creditsEarned: number; roiPercentage: number; totalCredits: number } }
  | { type: 'HIDE_HABIT_COMPLETION_MODAL' }
  | { type: 'SET_HABIT_COMPLETED_TEMPORARILY'; payload: string }
  | { type: 'RESET_DAILY_HABITS' }

// Initial state
const initialState: AppStateType = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  showSuccessAnimation: false,
  showHabitCompletionModal: false,
  completedHabit: null,
};

// Reducer
const appReducer = (state: AppStateType, action: AppAction): AppStateType => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
      };
    
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      };
    
    case 'ADD_HABIT':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          habits: [...state.user.habits, action.payload],
        },
      };
    
    case 'COMPLETE_HABIT':
      if (!state.user) return state;
      const updatedHabits = state.user.habits.map(habit => {
        if (habit.id === action.payload) {
          // Only increment streak if habit wasn't completed in current minute
          const newStreak = habit.completedToday ? habit.streak : habit.streak + 1;
          return {
            ...habit,
            // Don't set completedToday here - let the database minute-wise logic handle it
            streak: newStreak,
            lastCompleted: new Date(),
          };
        }
        return habit;
      });
      
      // Calculate credit change as ROI% of current credits
      const habit = state.user.habits.find(h => h.id === action.payload);
      const creditIncrease = habit ? (state.user.credits * habit.roi / 100) : 0;
      const newCredits = state.user.credits + creditIncrease;
      
      console.log(`💰 Credit calculation: ${state.user.credits} + ${creditIncrease.toFixed(2)} (${habit?.roi}% ROI) = ${newCredits.toFixed(2)}`);
      
      // Check for level up
      const newLevel = calculateLevel(newCredits);
      const shouldLevelUp = newLevel > state.user.level;
      
      const updatedUser = {
        ...state.user,
        habits: updatedHabits,
        credits: newCredits,
        level: newLevel,
        creditHistory: [...state.user.creditHistory, newCredits],
      };

      // Show level up alert if user leveled up
      if (shouldLevelUp) {
        setTimeout(() => {
          Alert.alert(
            '🎉 Level Up!',
            `Congratulations! You've reached Level ${newLevel}!\n\nYou can now add ${getMaxHabitsForLevel(newLevel)} habit(s).\n\nLevel Requirements:\n• Level 1: 0+ credits (1 habit)\n• Level 2: 100+ credits (2 habits)\n• Level 3: 500+ credits (3 habits)\n• Level 4: 1000+ credits (4 habits)`,
            [{ text: 'Awesome!', style: 'default' }]
          );
        }, 100);
      }

      return {
        ...state,
        user: updatedUser,
      };
    
    case 'UPDATE_CREDITS':
      if (!state.user) return state;
      const updatedCredits = action.payload; // Use the new credit amount directly
      const updatedLevel = calculateLevel(updatedCredits);
      
      return {
        ...state,
        user: {
          ...state.user,
          credits: updatedCredits,
          level: updatedLevel,
          creditHistory: [...state.user.creditHistory, updatedCredits],
        },
      };
    
    case 'LEVEL_UP':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          level: action.payload,
        },
      };
    
    case 'RESET_DAILY_HABITS':
      if (!state.user) return state;
      const resetHabits = state.user.habits.map(habit => ({
        ...habit,
        completedToday: false,
      }));
      
      // Calculate penalty for missed habits as ROI% × total credit
      const missedHabits = state.user.habits.filter(h => !h.completedToday);
      const totalPenaltyRate = missedHabits.reduce((sum, h) => sum + h.roi, 0) / 100; // Sum of all missed habit ROIs as decimal
      const creditsAfterPenalty = Math.max(0, state.user.credits * (1 - totalPenaltyRate));
      
      // Update credit history with new credit amount
      const newCreditHistory = [...state.user.creditHistory, creditsAfterPenalty];
      
      return {
        ...state,
        user: {
          ...state.user,
          habits: resetHabits,
          credits: creditsAfterPenalty,
          creditHistory: newCreditHistory,
        },
      };
    
    case 'SHOW_SUCCESS_ANIMATION':
      return {
        ...state,
        showSuccessAnimation: true,
      };
    
    case 'HIDE_SUCCESS_ANIMATION':
      return {
        ...state,
        showSuccessAnimation: false,
      };
    
    case 'SHOW_HABIT_COMPLETION_MODAL':
      return {
        ...state,
        showHabitCompletionModal: true,
        completedHabit: action.payload,
      };
    
    case 'HIDE_HABIT_COMPLETION_MODAL':
      return {
        ...state,
        showHabitCompletionModal: false,
        completedHabit: null,
      };
    
    case 'SET_HABIT_COMPLETED_TEMPORARILY':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          habits: state.user.habits.map(habit => 
            habit.id === action.payload 
              ? { ...habit, completedToday: true }
              : habit
          ),
        },
      };
    
    default:
      return state;
  }
};

// Helper functions
const calculateLevel = (credits: number): number => {
  if (credits >= 1000) return 4;
  if (credits >= 500) return 3;
  if (credits >= 100) return 2;
  return 1;
};

const getMaxHabitsForLevel = (level: number): number => {
  return level;
};

// Context
const AppContext = createContext<{
  state: AppStateType;
  dispatch: React.Dispatch<AppAction>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signInWithGoogleAuth: () => Promise<void>;
  addHabit: (habit: Omit<Habit, 'id' | 'completedToday' | 'streak' | 'createdAt'>) => void;
  completeHabit: (habitId: string) => void;
  refreshUserData: () => Promise<void>;
  resetDailyHabits: () => void;
  getMaxHabits: () => number;
  hideSuccessAnimation: () => void;
  hideHabitCompletionModal: () => void;
} | null>(null);

// Provider
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load user data on app start
  useEffect(() => {
    // Test database connection first
    testConnection().then((result) => {
      if (result.success) {
        console.log('Database connection verified');
      } else {
        console.error('Database connection failed:', result.error);
      }
    });
    
    // Run comprehensive diagnostic after a short delay
    setTimeout(() => {
      runDatabaseDiagnostic().then((result) => {
        if (result.success) {
          console.log('🎉 Database diagnostic passed - all systems operational');
        } else {
          console.error('❌ Database diagnostic failed:', result.error);
        }
      });
    }, 2000);
    
    // Check for existing session
    checkSession();
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          try {
            // Track login session
            await trackUserSession(session.user.id, 'login');
            
            // Get comprehensive user data
            const { data: comprehensiveData, error } = await getComprehensiveUserData(session.user.id);
            
            if (!error && comprehensiveData) {
              // Transform comprehensive data to match our User interface
              const userData = {
                id: comprehensiveData.profile.id,
                name: comprehensiveData.profile.email.split('@')[0], // Use email prefix as name
                email: comprehensiveData.profile.email,
                credits: comprehensiveData.profile.credits,
                level: comprehensiveData.profile.level,
                creditHistory: comprehensiveData.profile.credit_history,
                habits: comprehensiveData.habits.map((habit: any) => ({
                  id: habit.id,
                  name: habit.name,
                  description: habit.description,
                  roi: habit.roi,
                  frequency: habit.frequency,
                  completedToday: habit.completed_today,
                  streak: habit.streak,
                  createdAt: new Date(habit.created_at),
                  lastCompleted: habit.last_completed ? new Date(habit.last_completed) : undefined,
                })),
                createdAt: new Date(comprehensiveData.profile.created_at),
              };
              
              dispatch({ type: 'SET_USER', payload: userData });
            } else {
              console.error('Error loading user data:', error);
              dispatch({ type: 'SET_LOADING', payload: false });
            }
          } catch (error) {
            console.error('Error in auth state change:', error);
            dispatch({ type: 'SET_LOADING', payload: false });
          }
        } else if (event === 'SIGNED_OUT') {
          dispatch({ type: 'LOGOUT' });
        } else if (event === 'TOKEN_REFRESHED') {
          // Handle token refresh
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const checkSession = async () => {
    try {
      const session = await getSession();
      if (session?.user) {
        const { data: userData, error } = await getUserData(session.user.id);
        if (!error && userData) {
          dispatch({ type: 'SET_USER', payload: userData });
        } else {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    } catch (error) {
      console.error('Error checking session:', error);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Add timeout to prevent infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (state.isLoading) {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    }, 10000); // 10 second timeout

    return () => clearTimeout(timeout);
  }, [state.isLoading]);

  // Add periodic session check for OAuth
  useEffect(() => {
    if (state.isLoading && !state.user && !state.isAuthenticated) {
      const sessionCheckInterval = setInterval(async () => {
        try {
          const session = await getSession();
          if (session?.user) {
            console.log('Session found during periodic check');
            const { data: comprehensiveData, error } = await getComprehensiveUserData(session.user.id);
            if (!error && comprehensiveData) {
              // Transform comprehensive data to match our User interface
              const userData = {
                id: comprehensiveData.profile.id,
                name: comprehensiveData.profile.email.split('@')[0], // Use email prefix as name
                email: comprehensiveData.profile.email,
                credits: comprehensiveData.profile.credits,
                level: comprehensiveData.profile.level,
                creditHistory: comprehensiveData.profile.credit_history,
                habits: comprehensiveData.habits.map((habit: any) => ({
                  id: habit.id,
                  name: habit.name,
                  description: habit.description,
                  roi: habit.roi,
                  frequency: habit.frequency,
                  completedToday: habit.completed_today,
                  streak: habit.streak,
                  createdAt: new Date(habit.created_at),
                  lastCompleted: habit.last_completed ? new Date(habit.last_completed) : undefined,
                })),
                createdAt: new Date(comprehensiveData.profile.created_at),
              };
              
              dispatch({ type: 'SET_USER', payload: userData });
              clearInterval(sessionCheckInterval); // Stop checking once user is found
            } else {
              console.error('Error loading user data:', error);
              // Try to create a basic user profile manually
              try {
                const { data: { user: authUser } } = await supabase.auth.getUser();
                if (authUser) {
                  const basicUser: User = {
                    id: authUser.id,
                    name: authUser.email ? authUser.email.split('@')[0] : 'User',
                    email: authUser.email || '',
                    credits: 1.00,
                    level: 1,
                    creditHistory: [1.00],
                    createdAt: new Date(),
                    habits: [],
                  };
                  dispatch({ type: 'SET_USER', payload: basicUser });
                  clearInterval(sessionCheckInterval);
                }
              } catch (fallbackError) {
                console.error('Fallback user creation failed:', fallbackError);
              }
            }
          }
        } catch (error) {
          console.error('Error in periodic session check:', error);
        }
      }, 1000); // Check every 1 second for faster response

      // Stop checking after 30 seconds
      const timeout = setTimeout(() => {
        clearInterval(sessionCheckInterval);
        if (state.isLoading) {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      }, 30000);

      return () => {
        clearInterval(sessionCheckInterval);
        clearTimeout(timeout);
      };
    }
  }, [state.isLoading, state.user, state.isAuthenticated]);

  // Session maintenance for authenticated users
  useEffect(() => {
    if (state.user) {
      const sessionMaintenanceInterval = setInterval(async () => {
        try {
          const sessionResult = await ensureSession();
          if (!sessionResult.success) {
            console.log('Session lost, attempting to refresh...');
            // Try to refresh the session
            const { data: { session }, error } = await supabase.auth.refreshSession();
            if (error) {
              console.error('Session refresh failed:', error);
            } else if (session) {
              console.log('Session refreshed successfully');
            }
          }
        } catch (error) {
          console.error('Session maintenance error:', error);
        }
      }, 30000); // Check every 30 seconds

      return () => clearInterval(sessionMaintenanceInterval);
    }
  }, [state.user]);

  // Check for session when app comes back to foreground
  useEffect(() => {
    const handleAppStateChange = async (nextAppState: string) => {
      if (nextAppState === 'active' && state.isLoading && !state.user) {
        console.log('App became active, checking for session...');
        try {
          const session = await getSession();
          if (session?.user) {
            console.log('Session found when app became active');
            const { data: userData, error } = await getUserData(session.user.id);
            if (!error && userData) {
              dispatch({ type: 'SET_USER', payload: userData });
            } else {
              console.error('Error loading user data on app state change:', error);
              // Try to create a basic user profile manually
              try {
                const { data: { user: authUser } } = await supabase.auth.getUser();
                if (authUser) {
                  const basicUser: User = {
                    id: authUser.id,
                    name: authUser.email ? authUser.email.split('@')[0] : 'User',
                    email: authUser.email || '',
                    credits: 1.00,
                    level: 1,
                    creditHistory: [1.00],
                    createdAt: new Date(),
                    habits: [],
                  };
                  dispatch({ type: 'SET_USER', payload: basicUser });
                }
              } catch (fallbackError) {
                console.error('Fallback user creation failed:', fallbackError);
              }
            }
          }
        } catch (error) {
          console.error('Error checking session on app state change:', error);
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [state.isLoading, state.user]);

  // Reset daily habits at midnight
  // Test reset logic - resets habits every 1 minute for testing
  useEffect(() => {
    // Reset habits every 1 minute for testing
    const testTimer = setInterval(async () => {
      await resetDailyHabits();
    }, 60 * 1000); // 1 minute = 60 * 1000 milliseconds
    
    return () => clearInterval(testTimer);
  }, []);



  const loadUserData = async () => {
    try {
      const userData = await storage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        // Convert date strings back to Date objects
        user.createdAt = new Date(user.createdAt);
        user.habits = user.habits.map((habit: any) => ({
          ...habit,
          createdAt: new Date(habit.createdAt),
          lastCompleted: habit.lastCompleted ? new Date(habit.lastCompleted) : undefined,
        }));
        dispatch({ type: 'SET_USER', payload: user });
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const saveUserData = async (user: User) => {
    try {
      await storage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  const signIn = async (email: string, password: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const { data, error } = await signInWithEmail(email, password);
      
      if (error) {
        Alert.alert('Login Failed', error.message);
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }
      
      if (data.user) {
        // Track login session
        await trackUserSession(data.user.id, 'login');
        
        // Get comprehensive user data from Supabase
        const { data: comprehensiveData, error: userError } = await getComprehensiveUserData(data.user.id);
        
        if (userError) {
          Alert.alert('Error', 'Failed to load user data');
          dispatch({ type: 'SET_LOADING', payload: false });
          return;
        }
        
        if (comprehensiveData) {
          // Transform comprehensive data to match our User interface
          const userData = {
            id: comprehensiveData.profile.id,
            name: comprehensiveData.profile.email.split('@')[0], // Use email prefix as name
            email: comprehensiveData.profile.email,
            credits: comprehensiveData.profile.credits,
            level: comprehensiveData.profile.level,
            creditHistory: comprehensiveData.profile.credit_history,
            habits: comprehensiveData.habits.map((habit: any) => ({
              id: habit.id,
              name: habit.name,
              description: habit.description,
              roi: habit.roi,
              frequency: habit.frequency,
              completedToday: habit.completed_today,
              streak: habit.streak,
              createdAt: new Date(habit.created_at),
              lastCompleted: habit.last_completed ? new Date(habit.last_completed) : undefined,
            })),
            createdAt: new Date(comprehensiveData.profile.created_at),
          };
          
          dispatch({ type: 'SET_USER', payload: userData });
        } else {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const signUp = async (name: string, email: string, password: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const { data, error } = await signUpWithEmail(email, password);
      
      if (error) {
        Alert.alert('Sign Up Failed', error.message);
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }
      
      if (data.user) {
        // User profile will be automatically created by the database trigger
        // Get the user data after profile creation
        const { data: userData, error: userError } = await getUserData(data.user.id);
        
        if (userError) {
          Alert.alert('Error', 'Failed to create user profile');
          dispatch({ type: 'SET_LOADING', payload: false });
          return;
        }
        
        if (userData) {
          dispatch({ type: 'SET_USER', payload: userData });
        } else {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = async () => {
    try {
      // Track logout session
      if (state.user) {
        await trackUserSession(state.user.id, 'logout');
      }
      
      await signOut();
      dispatch({ type: 'LOGOUT' });
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const signInWithGoogleAuth = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      console.log('Starting Google OAuth...');
      const { data, error } = await signInWithGoogle();
      
      if (error) {
        console.error('Google OAuth error:', error);
        Alert.alert('Google Sign In Failed', (error as any)?.message || 'An error occurred');
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }
      
      if (data?.url) {
        console.log('Google OAuth URL generated:', data.url);
        // The URL should open in browser automatically
        // The deep link handler in App.tsx will catch the callback
      } else {
        console.log('No OAuth URL generated, this might be an issue');
        Alert.alert('OAuth Setup', 'Google OAuth URL was not generated. Please check your Supabase configuration.');
        dispatch({ type: 'SET_LOADING', payload: false });
      }
      
      console.log('Google OAuth initiated, waiting for callback...');
      
      // Show simple instructions to user
      Alert.alert(
        'Complete Google Sign-In',
        'Please complete the sign-in process in your browser, then return to this app.\n\nThe app will automatically detect when you\'re signed in.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Keep loading state active for automatic session detection
              console.log('Waiting for automatic session detection...');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Google OAuth exception:', error);
      Alert.alert('Error', 'An unexpected error occurred during Google sign in');
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const addHabit = async (habitData: Omit<Habit, 'id' | 'completedToday' | 'streak' | 'createdAt'>) => {
    if (!state.user) return;
    
    const maxHabits = getMaxHabitsForLevel(state.user.level);
    if (state.user.habits.length >= maxHabits) {
      throw new Error(`You can only have ${maxHabits} habit(s) at level ${state.user.level}`);
    }
    
    try {
      // Save to Supabase first
      const { data: savedHabit, error } = await addHabitToDB(state.user.id, habitData);
      
      if (error) {
        console.error('Database save failed, creating local habit:', error);
        // Create local habit even if database save fails
        const habit: Habit = {
          id: Date.now().toString(),
          name: habitData.name,
          description: habitData.description,
          roi: habitData.roi,
          frequency: habitData.frequency,
          completedToday: false,
          streak: 0,
          createdAt: new Date(),
        };
        
        dispatch({ type: 'ADD_HABIT', payload: habit });
        
        Alert.alert(
          '⚠️ Habit Created (Local Only)',
          `"${habit.name}" has been created locally!\n\n📊 Assigned ROI: ${habit.roi}%\n💰 Daily reward: +${habit.roi}% of total credits\n⚠️ Daily penalty: -${habit.roi}% of total credits\n\nNote: Habit is saved locally only due to database connection issues.`,
          [{ text: 'OK', style: 'default' }]
        );
        return;
      }
      
      if (savedHabit) {
        // Create local habit object with Supabase ID
        const habit: Habit = {
          id: savedHabit.id,
          name: savedHabit.name,
          description: savedHabit.description,
          roi: savedHabit.roi,
          frequency: savedHabit.frequency,
          completedToday: savedHabit.completed_today,
          streak: savedHabit.streak,
          createdAt: new Date(savedHabit.created_at),
        };
        
        dispatch({ type: 'ADD_HABIT', payload: habit });
        
        // Show success message with assigned ROI
        setTimeout(() => {
          Alert.alert(
            '🎉 Habit Created!',
            `"${habit.name}" has been created successfully!\n\n📊 Assigned ROI: ${habit.roi}%\n💰 Daily reward: +${habit.roi}% of total credits\n⚠️ Daily penalty: -${habit.roi}% of total credits`,
            [{ text: 'OK', style: 'default' }]
          );
        }, 100);
      }
    } catch (error) {
      console.error('Exception in addHabit:', error);
      Alert.alert('Error', 'Failed to create habit');
    }
  };

  const completeHabit = async (habitId: string) => {
    if (!state.user) return;
    
    try {
      // Find the habit to get its current state
      const habit = state.user.habits.find(h => h.id === habitId);
      if (!habit) return;
      
      // Update in Supabase - don't set completedToday in DB, let the minute-wise logic handle it
      const { error } = await updateHabitInDB(habitId, {
        streak: habit.streak + 1,
        lastCompleted: new Date(),
      });
      
      if (error) {
        console.error('Database update failed, updating locally:', error);
        // Update local state even if database fails
        dispatch({ type: 'COMPLETE_HABIT', payload: habitId });
        
        Alert.alert(
          '⚠️ Habit Completed (Local Only)',
          `"${habit.name}" has been completed locally!\n\nNote: Completion is saved locally only due to database connection issues.`,
          [{ text: 'OK', style: 'default' }]
        );
        return;
      }
      
      // Calculate new credits first
      const roiMultiplier = habit.roi / 100;
      const creditIncrease = state.user.credits * roiMultiplier;
      const newCredits = state.user.credits + creditIncrease;
      
      console.log(`💳 Database credit calculation: ${state.user.credits} + ${creditIncrease.toFixed(2)} (${habit.roi}% ROI) = ${newCredits.toFixed(2)}`);
      
      // Save comprehensive tracking data
      await saveCreditHistory(
        state.user.id,
        newCredits,
        creditIncrease,
        'increase',
        `Habit completion: ${habit.name}`,
        habitId
      );

      await saveHabitCompletion(
        state.user.id,
        habitId,
        creditIncrease,
        habit.roi
      );
      
      // Update local state with new credits
      dispatch({ type: 'COMPLETE_HABIT', payload: habitId });
      dispatch({ type: 'UPDATE_CREDITS', payload: newCredits });
      
      // Temporarily set completedToday to true for immediate UI feedback
      dispatch({ type: 'SET_HABIT_COMPLETED_TEMPORARILY', payload: habitId });
      
      // Don't refresh immediately - let the temporary state show the green tick
      // The auto-refresh every minute will handle the minute-wise updates
      
      // Show success animation first
      dispatch({ type: 'SHOW_SUCCESS_ANIMATION' });
      
      // Show habit completion modal after animation
      setTimeout(() => {
        dispatch({ type: 'SHOW_HABIT_COMPLETION_MODAL', payload: {
          name: habit.name,
          streak: habit.streak + 1,
          creditsEarned: creditIncrease,
          roiPercentage: habit.roi,
          totalCredits: newCredits,
        }});
      }, 2000); // Show modal 2 seconds after success animation
    } catch (error) {
      console.error('Exception in completeHabit:', error);
      Alert.alert('Error', 'Failed to complete habit');
    }
  };

  const refreshUserData = async () => {
    if (!state.user) return;
    
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const { data: comprehensiveData, error } = await getComprehensiveUserData(state.user.id);
      
      if (!error && comprehensiveData) {
        const userData = {
          id: comprehensiveData.profile.id,
          name: comprehensiveData.profile.email.split('@')[0], // Use email prefix as name
          email: comprehensiveData.profile.email,
          credits: comprehensiveData.profile.credits,
          level: comprehensiveData.profile.level,
          creditHistory: comprehensiveData.profile.credit_history,
          habits: comprehensiveData.habits.map((habit: any) => ({
            id: habit.id,
            name: habit.name,
            description: habit.description,
            roi: habit.roi,
            frequency: habit.frequency,
            completedToday: habit.completed_today,
            streak: habit.streak,
            createdAt: new Date(habit.created_at),
            lastCompleted: habit.last_completed ? new Date(habit.last_completed) : undefined,
          })),
          createdAt: new Date(comprehensiveData.profile.created_at),
        };
        
        dispatch({ type: 'SET_USER', payload: userData });
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const resetDailyHabits = async () => {
    if (!state.user) return;
    
    try {
      console.log('Resetting habits for new minute...');
      
      // Calculate penalty for missed habits
      const missedHabits = state.user.habits.filter(h => !h.completedToday);
      const totalPenaltyRate = missedHabits.reduce((sum, h) => sum + h.roi, 0) / 100;
      const creditsAfterPenalty = Math.max(0, state.user.credits * (1 - totalPenaltyRate));
      const penaltyAmount = state.user.credits - creditsAfterPenalty;
      
      // Save credit history for penalty if there was a penalty
      if (penaltyAmount > 0) {
        await saveCreditHistory(
          state.user.id,
          creditsAfterPenalty,
          -penaltyAmount,
          'penalty',
          `Missed habits penalty: ${missedHabits.map(h => h.name).join(', ')}`
        );
      }
      
      // Reset in Supabase
      const { error } = await resetDailyHabitsInDB(state.user.id);
      
      if (error) {
        console.error('Database reset failed, resetting locally:', error);
        // Reset local state even if database fails
        dispatch({ type: 'RESET_DAILY_HABITS' });
        console.log('Habits reset locally due to database issues');
        return;
      }
      
      // Update local state with new credits
      dispatch({ type: 'RESET_DAILY_HABITS' });
      console.log('Habits reset successfully for new minute');
    } catch (error) {
      console.error('Exception in resetDailyHabits:', error);
      // Still try to reset locally
      dispatch({ type: 'RESET_DAILY_HABITS' });
    }
  };

  const getMaxHabits = () => {
    return state.user ? getMaxHabitsForLevel(state.user.level) : 1;
  };

  const hideSuccessAnimation = () => {
    dispatch({ type: 'HIDE_SUCCESS_ANIMATION' });
  };

  const hideHabitCompletionModal = () => {
    dispatch({ type: 'HIDE_HABIT_COMPLETION_MODAL' });
  };

  // Save user data whenever state changes
  useEffect(() => {
    if (state.user) {
      saveUserData(state.user);
    }
  }, [state.user]);

  // Auto-refresh user data every minute to update minute-wise completion status
  useEffect(() => {
    if (!state.user) return;

    const interval = setInterval(() => {
      console.log('🔄 Auto-refreshing user data for minute-wise updates...');
      refreshUserData();
    }, 60000); // Refresh every minute

    return () => clearInterval(interval);
  }, [state.user]);

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        signIn,
        signUp,
        logout,
        signInWithGoogleAuth,
        addHabit,
        completeHabit,
        refreshUserData,
        resetDailyHabits,
        getMaxHabits,
        hideSuccessAnimation,
        hideHabitCompletionModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// Hook
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
