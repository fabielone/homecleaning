import { Colors } from '@/constants/colors';
import { useAuth } from '@/contexts/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

export default function AuthIndex() {
  const { session, isLoading, isInitialized, appUser } = useAuth();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  // Show loading while checking auth state
  if (!isInitialized || isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // If logged in, redirect to app
  if (session) {
    // If user has no organization, redirect to onboarding
    if (!appUser?.organization_id) {
      return <Redirect href="/(auth)/onboarding" />;
    }
    return <Redirect href="/(app)/(tabs)" />;
  }

  // Not logged in, show sign in
  return <Redirect href="/(auth)/sign-in" />;
}
