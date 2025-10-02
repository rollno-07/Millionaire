import { createClient } from "@supabase/supabase-js";
import { Linking } from "react-native";

// Replace these with your actual Supabase project credentials
const supabaseUrl = "https://sjphcjzrognfzezxyxqt.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqcGhjanpyb2duZnplenh5eHF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4NjI3ODgsImV4cCI6MjA3NDQzODc4OH0.rhXxop36he92FM1tM_A_pKnKbwgpEiAAFN89urZu9pI";

// In-memory session storage
let sessionData: string | null = null;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storage: {
      getItem: async (key: string) => {
        console.log("Getting session from storage:", key);
        return sessionData;
      },
      setItem: async (key: string, value: string) => {
        console.log("Setting session in storage:", key);
        sessionData = value;
      },
      removeItem: async (key: string) => {
        console.log("Removing session from storage:", key);
        sessionData = null;
      },
    },
  },
  global: {
    headers: {
      "X-Client-Info": "millionaire-app",
    },
  },
});

// Auth helper functions
export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signUpWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  return { data, error };
};

export const signInWithGoogle = async () => {
  try {
    // Use a web-based redirect that's more reliable
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: "https://sjphcjzrognfzezxyxqt.supabase.co/auth/v1/callback",
        skipBrowserRedirect: false,
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });

    if (error) {
      console.error("OAuth error:", error);
      return { data: null, error };
    }

    if (data?.url) {
      console.log("Opening OAuth URL:", data.url);
      const supported = await Linking.canOpenURL(data.url);
      if (supported) {
        await Linking.openURL(data.url);
        // Give user time to complete OAuth in browser
        return { data: { url: data.url }, error: null };
      } else {
        console.error("Cannot open URL:", data.url);
        return { data: null, error: new Error("Cannot open OAuth URL") };
      }
    }

    return { data, error: null };
  } catch (error) {
    console.error("OAuth error:", error);
    return { data: null, error };
  }
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
};

export const getSession = async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
};

// Ensure session is active
export const ensureSession = async () => {
  try {
    console.log("Ensuring active session...");
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) {
      console.error("Session error:", error);
      return { success: false, error };
    }

    if (!session) {
      console.log("No active session found");
      return { success: false, error: new Error("No active session") };
    }

    console.log("Active session found:", session.user?.id);
    return { success: true, session };
  } catch (error) {
    console.error("Session check exception:", error);
    return { success: false, error };
  }
};

// Test database connection
export const testConnection = async () => {
  try {
    console.log("Testing Supabase connection...");
    const { data, error } = await supabase
      .from("profiles")
      .select("count")
      .limit(1);

    if (error) {
      console.error("Database connection test failed:", error);
      return { success: false, error };
    }

    console.log("Database connection test successful");
    return { success: true, data };
  } catch (error) {
    console.error("Database connection test exception:", error);
    return { success: false, error };
  }
};
