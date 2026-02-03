import { supabase } from '@/lib/supabase';
import { User as AppUser, Organization, UserRole } from '@/types';
import { AuthError, Session, User } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';

// Complete OAuth session handling
WebBrowser.maybeCompleteAuthSession();

// Google OAuth client IDs - replace with your actual credentials
const GOOGLE_CLIENT_IDS = {
  expoClientId: process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID || '',
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '',
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '',
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
};

// Check if Google OAuth is configured
const isGoogleAuthConfigured = () => {
  if (Platform.OS === 'web') return !!GOOGLE_CLIENT_IDS.webClientId;
  if (Platform.OS === 'ios') return !!GOOGLE_CLIENT_IDS.iosClientId;
  if (Platform.OS === 'android') return !!GOOGLE_CLIENT_IDS.androidClientId;
  return false;
};

interface AuthState {
  session: Session | null;
  user: User | null;
  appUser: AppUser | null;
  organization: Organization | null;
  isLoading: boolean;
  isInitialized: boolean;
}

interface AuthContextType extends AuthState {
  signInWithEmail: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUpWithEmail: (email: string, password: string, firstName: string, lastName: string) => Promise<{ error: AuthError | null }>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
  updatePassword: (password: string) => Promise<{ error: AuthError | null }>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    session: null,
    user: null,
    appUser: null,
    organization: null,
    isLoading: true,
    isInitialized: false,
  });

  // Google OAuth is disabled until credentials are configured
  // To enable Google Sign-In, set the following environment variables:
  // - EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID (for web)
  // - EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID (for iOS)
  // - EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID (for Android)
  const googleAuthEnabled = isGoogleAuthConfigured();

  // Fetch user profile and organization
  const fetchUserData = useCallback(async (userId: string) => {
    try {
      // Fetch user profile
      const { data: appUser, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (userError) {
        console.error('Error fetching user:', userError);
        return { appUser: null, organization: null };
      }

      // Fetch organization if user has one
      let organization = null;
      if (appUser?.organization_id) {
        const { data: org, error: orgError } = await supabase
          .from('organizations')
          .select('*')
          .eq('id', appUser.organization_id)
          .single();

        if (!orgError) {
          organization = org;
        }
      }

      return { appUser, organization };
    } catch (error) {
      console.error('Error fetching user data:', error);
      return { appUser: null, organization: null };
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          const { appUser, organization } = await fetchUserData(session.user.id);
          setState({
            session,
            user: session.user,
            appUser,
            organization,
            isLoading: false,
            isInitialized: true,
          });
        } else {
          setState({
            session: null,
            user: null,
            appUser: null,
            organization: null,
            isLoading: false,
            isInitialized: true,
          });
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        setState(prev => ({ ...prev, isLoading: false, isInitialized: true }));
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);
      
      if (session?.user) {
        const { appUser, organization } = await fetchUserData(session.user.id);
        setState({
          session,
          user: session.user,
          appUser,
          organization,
          isLoading: false,
          isInitialized: true,
        });
      } else {
        setState({
          session: null,
          user: null,
          appUser: null,
          organization: null,
          isLoading: false,
          isInitialized: true,
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchUserData]);

  // Google OAuth response handling is disabled until credentials are configured
  // useEffect(() => {
  //   if (googleResponse?.type === 'success') {
  //     const { id_token } = googleResponse.params;
  //     signInWithGoogleToken(id_token);
  //   }
  // }, [googleResponse]);

  const signInWithGoogleToken = async (idToken: string) => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const { error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });
      if (error) throw error;
    } catch (error) {
      console.error('Google sign in error:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true }));
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setState(prev => ({ ...prev, isLoading: false }));
    }
    return { error };
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
        },
      },
    });

    if (error) {
      setState(prev => ({ ...prev, isLoading: false }));
      return { error };
    }

    // User profile will be created by a database trigger
    // But we can also do it here as a fallback
    if (data.user) {
      await supabase.from('users').upsert({
        id: data.user.id,
        email: data.user.email,
        first_name: firstName,
        last_name: lastName,
        role: 'owner' as UserRole,
        is_active: true,
        locale: 'en',
      });
    }

    return { error: null };
  };

  const signInWithGoogle = async () => {
    if (!googleAuthEnabled) {
      console.warn('Google Sign-In is not configured. Please set the required environment variables.');
      throw new Error('Google Sign-In is not configured');
    }
    // Google OAuth is disabled - to enable, configure the client IDs and uncomment the code below
    // await promptAsync();
    throw new Error('Google Sign-In is not yet configured');
  };

  const signOut = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    await supabase.auth.signOut();
    setState({
      session: null,
      user: null,
      appUser: null,
      organization: null,
      isLoading: false,
      isInitialized: true,
    });
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'cleanpro://reset-password',
    });
    return { error };
  };

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return { error };
  };

  const refreshSession = async () => {
    const { data: { session } } = await supabase.auth.refreshSession();
    if (session?.user) {
      const { appUser, organization } = await fetchUserData(session.user.id);
      setState(prev => ({
        ...prev,
        session,
        user: session.user,
        appUser,
        organization,
      }));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOut,
        resetPassword,
        updatePassword,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Permission helper hooks
export function usePermissions() {
  const { appUser } = useAuth();
  
  const hasRole = (roles: UserRole[]): boolean => {
    if (!appUser) return false;
    return roles.includes(appUser.role);
  };

  const isOwner = appUser?.role === 'owner';
  const isAdmin = appUser?.role === 'admin' || isOwner;
  const isManager = appUser?.role === 'manager' || isAdmin;
  const isCleaner = appUser?.role === 'cleaner';

  const canManageTeam = isAdmin;
  const canManageClients = isManager;
  const canManageJobs = isManager;
  const canManageInvoices = isManager;
  const canManageSettings = isAdmin;
  const canManageSubscription = isOwner;
  const canViewReports = isManager;

  return {
    hasRole,
    isOwner,
    isAdmin,
    isManager,
    isCleaner,
    canManageTeam,
    canManageClients,
    canManageJobs,
    canManageInvoices,
    canManageSettings,
    canManageSubscription,
    canViewReports,
  };
}
