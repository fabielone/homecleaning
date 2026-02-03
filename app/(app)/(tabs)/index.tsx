import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, CardContent } from '@/components/ui';
import { BorderRadius, Colors, FontSizes, FontWeights, Shadows, Spacing } from '@/constants/colors';
import { useAuth } from '@/contexts/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface DashboardStats {
  todayJobs: number;
  weekRevenue: number;
  activeClients: number;
  pendingPayments: number;
}

export default function DashboardScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { appUser, organization } = useAuth();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    todayJobs: 0,
    weekRevenue: 0,
    activeClients: 0,
    pendingPayments: 0,
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.goodMorning');
    if (hour < 18) return t('dashboard.goodAfternoon');
    return t('dashboard.goodEvening');
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    // TODO: Fetch actual stats from Supabase
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  };

  const quickActions = [
    { icon: 'add-circle', label: t('jobs.addJob'), route: '/(app)/jobs/new', color: colors.primary },
    { icon: 'person-add', label: t('clients.addClient'), route: '/(app)/clients/new', color: colors.secondary },
    { icon: 'document-text', label: t('quotes.addQuote'), route: '/(app)/quotes/new', color: colors.warning },
    { icon: 'receipt', label: t('invoices.addInvoice'), route: '/(app)/invoices/new', color: colors.info },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: organization?.currency || 'USD',
    }).format(amount);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>
              {getGreeting()}
            </Text>
            <Text style={[styles.userName, { color: colors.text }]}>
              {appUser?.first_name} {appUser?.last_name}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.notificationButton, { backgroundColor: colors.surface }]}
            onPress={() => router.push('/(app)/notifications')}
          >
            <Ionicons name="notifications-outline" size={24} color={colors.text} />
            <View style={[styles.notificationBadge, { backgroundColor: colors.error }]}>
              <Text style={styles.notificationBadgeText}>3</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Trial Banner */}
        {organization?.subscription_status === 'trialing' && (
          <TouchableOpacity
            style={[styles.trialBanner, { backgroundColor: colors.primary + '15' }]}
            onPress={() => router.push('/(app)/settings/subscription')}
          >
            <Ionicons name="gift" size={20} color={colors.primary} />
            <Text style={[styles.trialText, { color: colors.primary }]}>
              {t('subscription.trialEndsIn', { days: 14 })}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </TouchableOpacity>
        )}

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: colors.surface }, Shadows.sm]}>
            <View style={[styles.statIcon, { backgroundColor: colors.primary + '15' }]}>
              <Ionicons name="briefcase" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.todayJobs}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              {t('dashboard.todaysSchedule')}
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.surface }, Shadows.sm]}>
            <View style={[styles.statIcon, { backgroundColor: colors.success + '15' }]}>
              <Ionicons name="cash" size={20} color={colors.success} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {formatCurrency(stats.weekRevenue)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              {t('dashboard.thisWeek')}
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.surface }, Shadows.sm]}>
            <View style={[styles.statIcon, { backgroundColor: colors.info + '15' }]}>
              <Ionicons name="people" size={20} color={colors.info} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.activeClients}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              {t('dashboard.activeClients')}
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.surface }, Shadows.sm]}>
            <View style={[styles.statIcon, { backgroundColor: colors.warning + '15' }]}>
              <Ionicons name="time" size={20} color={colors.warning} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {formatCurrency(stats.pendingPayments)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              {t('dashboard.pendingPayments')}
            </Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('dashboard.quickActions')}
          </Text>
          <View style={styles.quickActions}>
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.quickAction, { backgroundColor: colors.surface }, Shadows.sm]}
                onPress={() => router.push(action.route as any)}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: action.color + '15' }]}>
                  <Ionicons name={action.icon as any} size={24} color={action.color} />
                </View>
                <Text style={[styles.quickActionLabel, { color: colors.text }]} numberOfLines={2}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Today's Schedule */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t('dashboard.todaysSchedule')}
            </Text>
            <TouchableOpacity onPress={() => router.push('/(app)/(tabs)/schedule')}>
              <Text style={[styles.sectionLink, { color: colors.primary }]}>
                {t('common.viewAll')}
              </Text>
            </TouchableOpacity>
          </View>

          <Card>
            <CardContent style={styles.emptySchedule}>
              <Ionicons name="calendar-outline" size={48} color={colors.textTertiary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {t('schedule.noJobsToday')}
              </Text>
              <Button
                title={t('jobs.addJob')}
                size="sm"
                onPress={() => router.push('/(app)/jobs/new')}
                style={styles.emptyButton}
              />
            </CardContent>
          </Card>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t('dashboard.recentActivity')}
            </Text>
          </View>

          <Card>
            <CardContent style={styles.activityList}>
              {[
                { icon: 'checkmark-circle', text: 'Job #1234 completed', time: '2 hours ago', color: colors.success },
                { icon: 'card', text: 'Payment received - $150', time: '4 hours ago', color: colors.info },
                { icon: 'document', text: 'Quote #567 sent', time: 'Yesterday', color: colors.warning },
              ].map((activity, index) => (
                <View
                  key={index}
                  style={[
                    styles.activityItem,
                    index < 2 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                  ]}
                >
                  <View style={[styles.activityIcon, { backgroundColor: activity.color + '15' }]}>
                    <Ionicons name={activity.icon as any} size={16} color={activity.color} />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={[styles.activityText, { color: colors.text }]}>
                      {activity.text}
                    </Text>
                    <Text style={[styles.activityTime, { color: colors.textTertiary }]}>
                      {activity.time}
                    </Text>
                  </View>
                </View>
              ))}
            </CardContent>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  greeting: {
    fontSize: FontSizes.md,
    marginBottom: 2,
  },
  userName: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: FontWeights.bold,
  },
  trialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  trialText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    flex: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    width: '48%',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    flexGrow: 1,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  statValue: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: FontSizes.sm,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
  },
  sectionLink: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  quickAction: {
    width: '22%',
    aspectRatio: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  quickActionLabel: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
    textAlign: 'center',
  },
  emptySchedule: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyText: {
    fontSize: FontSizes.md,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  emptyButton: {},
  activityList: {
    gap: 0,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: FontSizes.md,
    marginBottom: 2,
  },
  activityTime: {
    fontSize: FontSizes.sm,
  },
});
