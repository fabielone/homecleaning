import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, CardContent, Input } from '@/components/ui';
import { APP_CONFIG } from '@/config/env';
import { BorderRadius, Colors, FontSizes, FontWeights, Spacing } from '@/constants/colors';
import { useAuth } from '@/contexts/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { user, refreshSession } = useAuth();

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalSteps = 3;

  const handleNext = async () => {
    if (step === 1) {
      // Validate business name
      if (!businessName.trim()) {
        setErrors({ businessName: t('validation.required') });
        return;
      }
      setErrors({});
      setStep(2);
    } else if (step === 2) {
      // Create organization
      setIsLoading(true);
      try {
        // Create the organization
        const { data: org, error: orgError } = await supabase
          .from('organizations')
          .insert({
            name: businessName.trim(),
            slug: businessName.trim().toLowerCase().replace(/\s+/g, '-'),
            email: user?.email,
            phone: phone || null,
            timezone: APP_CONFIG.DEFAULT_TIMEZONE,
            currency: APP_CONFIG.DEFAULT_CURRENCY,
            locale: APP_CONFIG.DEFAULT_LOCALE,
            subscription_status: 'trialing',
            trial_ends_at: new Date(Date.now() + APP_CONFIG.TRIAL_DAYS * 24 * 60 * 60 * 1000).toISOString(),
            settings: {
              booking_buffer_hours: 24,
              auto_confirm_bookings: false,
              require_payment_upfront: false,
              send_reminders: true,
              reminder_hours_before: 24,
              allow_client_cancellation: true,
              cancellation_hours_before: 24,
              tax_rate: 0,
              invoice_prefix: 'INV',
              quote_validity_days: 30,
            },
          })
          .select()
          .single();

        if (orgError) throw orgError;

        // Update user with organization_id
        const { error: userError } = await supabase
          .from('users')
          .update({
            organization_id: org.id,
            role: 'owner',
          })
          .eq('id', user?.id);

        if (userError) throw userError;

        // Refresh session to get updated user data
        await refreshSession();
        
        setStep(3);
      } catch (error) {
        console.error('Error creating organization:', error);
        setErrors({ general: t('errors.generic') });
      } finally {
        setIsLoading(false);
      }
    } else if (step === 3) {
      // Go to app
      router.replace('/(tabs)');
    }
  };

  const renderStep1 = () => (
    <>
      <View style={styles.stepHeader}>
        <Text style={[styles.stepTitle, { color: colors.text }]}>
          {t('onboarding.step1Title')}
        </Text>
      </View>

      <Input
        label={t('onboarding.businessName')}
        placeholder={t('onboarding.businessNamePlaceholder')}
        value={businessName}
        onChangeText={setBusinessName}
        autoCapitalize="words"
        error={errors.businessName}
        leftIcon="business-outline"
      />

      <Input
        label={t('clients.phone')}
        placeholder="+1 (555) 123-4567"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        leftIcon="call-outline"
      />
    </>
  );

  const renderStep2 = () => (
    <>
      <View style={styles.stepHeader}>
        <Text style={[styles.stepTitle, { color: colors.text }]}>
          Setting up your workspace...
        </Text>
        <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
          We're creating your organization with a 14-day free trial.
        </Text>
      </View>

      <Card style={styles.featureCard}>
        <CardContent>
          <View style={styles.featureList}>
            {[
              { icon: 'people-outline', label: t('subscription.features.unlimitedClients') },
              { icon: 'calendar-outline', label: t('subscription.features.scheduling') },
              { icon: 'receipt-outline', label: t('subscription.features.invoicing') },
              { icon: 'cube-outline', label: t('subscription.features.inventory') },
              { icon: 'bar-chart-outline', label: t('subscription.features.reports') },
              { icon: 'phone-portrait-outline', label: t('subscription.features.mobileApp') },
            ].map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <Ionicons name={feature.icon as any} size={20} color={colors.success} />
                <Text style={[styles.featureText, { color: colors.text }]}>
                  {feature.label}
                </Text>
              </View>
            ))}
          </View>
        </CardContent>
      </Card>

      {errors.general && (
        <View style={[styles.errorContainer, { backgroundColor: colors.errorLight }]}>
          <Ionicons name="alert-circle" size={20} color={colors.error} />
          <Text style={[styles.errorText, { color: colors.error }]}>{errors.general}</Text>
        </View>
      )}
    </>
  );

  const renderStep3 = () => (
    <View style={styles.successContainer}>
      <View style={[styles.successIcon, { backgroundColor: colors.successLight }]}>
        <Ionicons name="checkmark-circle" size={64} color={colors.success} />
      </View>
      <Text style={[styles.successTitle, { color: colors.text }]}>
        {t('onboarding.setupComplete')}
      </Text>
      <Text style={[styles.successMessage, { color: colors.textSecondary }]}>
        Your workspace is ready. Let's start managing your cleaning business!
      </Text>

      <View style={styles.trialBadge}>
        <Ionicons name="gift-outline" size={20} color={colors.primary} />
        <Text style={[styles.trialText, { color: colors.primary }]}>
          14-day free trial started
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Progress */}
          <View style={styles.progressContainer}>
            {Array.from({ length: totalSteps }).map((_, index) => (
              <View
                key={index}
                style={[
                  styles.progressDot,
                  {
                    backgroundColor: index < step ? colors.primary : colors.border,
                  },
                ]}
              />
            ))}
          </View>

          {/* Logo */}
          <View style={styles.logoContainer}>
            <View style={[styles.logo, { backgroundColor: colors.primary }]}>
              <Ionicons name="sparkles" size={32} color="#FFFFFF" />
            </View>
            <Text style={[styles.logoText, { color: colors.text }]}>
              {t('common.appName')}
            </Text>
          </View>

          {/* Content */}
          <View style={styles.content}>
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <Button
              title={step === 3 ? t('onboarding.letsGetStarted') : t('common.next')}
              onPress={handleNext}
              loading={isLoading}
              fullWidth
            />
            {step === 1 && (
              <Button
                title={t('onboarding.skipForNow')}
                variant="ghost"
                onPress={() => setStep(2)}
                style={styles.skipButton}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.xl,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  logoText: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
  },
  content: {
    flex: 1,
  },
  stepHeader: {
    marginBottom: Spacing.xl,
  },
  stepTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    marginBottom: Spacing.sm,
  },
  stepSubtitle: {
    fontSize: FontSizes.md,
    lineHeight: 22,
  },
  featureCard: {
    marginTop: Spacing.md,
  },
  featureList: {
    gap: Spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  featureText: {
    fontSize: FontSizes.md,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.lg,
  },
  errorText: {
    marginLeft: Spacing.sm,
    fontSize: FontSizes.sm,
    flex: 1,
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  successTitle: {
    fontSize: FontSizes.xxxl,
    fontWeight: FontWeights.bold,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: FontSizes.md,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  trialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(0, 102, 204, 0.1)',
  },
  trialText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
  },
  actions: {
    marginTop: Spacing.xl,
  },
  skipButton: {
    marginTop: Spacing.md,
  },
});
