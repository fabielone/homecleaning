import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, AvatarGroup, Badge, Card, CardContent } from '@/components/ui';
import { BorderRadius, Colors, FontSizes, FontWeights, Shadows, Spacing } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Job } from '@/types';

type ViewMode = 'day' | 'week' | 'month' | 'agenda';

export default function ScheduleScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Mock data - replace with actual Supabase query
  const jobs: Partial<Job>[] = [
    {
      id: '1',
      job_number: 'JOB-001',
      scheduled_date: new Date().toISOString().split('T')[0],
      scheduled_start_time: '09:00',
      scheduled_end_time: '11:00',
      status: 'confirmed',
      total: 150,
    },
  ];

  const viewModes: { key: ViewMode; label: string }[] = [
    { key: 'day', label: t('schedule.day') },
    { key: 'week', label: t('schedule.week') },
    { key: 'month', label: t('schedule.month') },
    { key: 'agenda', label: t('schedule.agenda') },
  ];

  const getDaysInWeek = (date: Date) => {
    const start = new Date(date);
    start.setDate(start.getDate() - start.getDay());
    
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      return day;
    });
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return date.toDateString() === selectedDate.toDateString();
  };

  const weekDays = getDaysInWeek(selectedDate);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getJobStatusColor = (status: string) => {
    const statusColors: Record<string, string> = {
      pending: colors.statusPending,
      confirmed: colors.statusConfirmed,
      in_progress: colors.statusInProgress,
      completed: colors.statusCompleted,
      canceled: colors.statusCanceled,
    };
    return statusColors[status] || colors.textSecondary;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.headerNav}
            onPress={() => {
              const newDate = new Date(selectedDate);
              newDate.setDate(newDate.getDate() - 7);
              setSelectedDate(newDate);
            }}
          >
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.headerTitle}>
            <Text style={[styles.monthYear, { color: colors.text }]}>
              {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Text>
            <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.headerNav}
            onPress={() => {
              const newDate = new Date(selectedDate);
              newDate.setDate(newDate.getDate() + 7);
              setSelectedDate(newDate);
            }}
          >
            <Ionicons name="chevron-forward" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* View Mode Selector */}
        <View style={styles.viewModeContainer}>
          {viewModes.map((mode) => (
            <TouchableOpacity
              key={mode.key}
              style={[
                styles.viewModeButton,
                viewMode === mode.key && { backgroundColor: colors.primary },
              ]}
              onPress={() => setViewMode(mode.key)}
            >
              <Text
                style={[
                  styles.viewModeText,
                  { color: viewMode === mode.key ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {mode.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Week View Calendar */}
        <View style={styles.weekCalendar}>
          {weekDays.map((day, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayColumn,
                isSelected(day) && { backgroundColor: colors.primary + '15' },
              ]}
              onPress={() => setSelectedDate(day)}
            >
              <Text style={[styles.dayName, { color: colors.textTertiary }]}>
                {dayNames[index]}
              </Text>
              <View
                style={[
                  styles.dayNumber,
                  isToday(day) && { backgroundColor: colors.primary },
                  isSelected(day) && !isToday(day) && { backgroundColor: colors.primary + '30' },
                ]}
              >
                <Text
                  style={[
                    styles.dayNumberText,
                    { color: isToday(day) ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {day.getDate()}
                </Text>
              </View>
              {/* Dot indicator for jobs */}
              <View style={styles.dotContainer}>
                <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Jobs List */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Today Button */}
        {!isToday(selectedDate) && (
          <TouchableOpacity
            style={[styles.todayButton, { backgroundColor: colors.surface }]}
            onPress={() => setSelectedDate(new Date())}
          >
            <Ionicons name="today" size={16} color={colors.primary} />
            <Text style={[styles.todayButtonText, { color: colors.primary }]}>
              {t('schedule.today')}
            </Text>
          </TouchableOpacity>
        )}

        {/* Jobs for selected date */}
        {jobs.length > 0 ? (
          jobs.map((job) => (
            <TouchableOpacity
              key={job.id}
              onPress={() => router.push(`/(app)/jobs/${job.id}` as any)}
            >
              <Card style={styles.jobCard}>
                <View style={[styles.jobTimeBar, { backgroundColor: getJobStatusColor(job.status!) }]} />
                <CardContent style={styles.jobContent}>
                  <View style={styles.jobHeader}>
                    <View>
                      <Text style={[styles.jobTime, { color: colors.text }]}>
                        {job.scheduled_start_time} - {job.scheduled_end_time}
                      </Text>
                      <Text style={[styles.jobNumber, { color: colors.textSecondary }]}>
                        {job.job_number}
                      </Text>
                    </View>
                    <Badge
                      label={job.status!.replace('_', ' ')}
                      color={getJobStatusColor(job.status!)}
                    />
                  </View>
                  
                  <View style={styles.jobDetails}>
                    <View style={styles.jobClient}>
                      <Avatar name="John Doe" size="sm" />
                      <View style={styles.jobClientInfo}>
                        <Text style={[styles.clientName, { color: colors.text }]}>
                          John Doe
                        </Text>
                        <Text style={[styles.clientAddress, { color: colors.textSecondary }]}>
                          123 Main St, Apt 4B
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.jobFooter}>
                      <View style={styles.jobTeam}>
                        <AvatarGroup
                          avatars={[{ name: 'Alice' }, { name: 'Bob' }]}
                          size="xs"
                          max={3}
                        />
                      </View>
                      <Text style={[styles.jobTotal, { color: colors.text }]}>
                        ${job.total?.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                </CardContent>
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={64} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {t('schedule.noJobsToday')}
            </Text>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={() => router.push('/(app)/jobs/new' as any)}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>{t('jobs.addJob')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }, Shadows.lg]}
        onPress={() => router.push('/(app)/jobs/new' as any)}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingBottom: Spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerNav: {
    padding: Spacing.sm,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  monthYear: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
  },
  viewModeContainer: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    padding: 4,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(0,0,0,0.05)',
    gap: 4,
  },
  viewModeButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  viewModeText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
  },
  weekCalendar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.sm,
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  dayName: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
    marginBottom: Spacing.xs,
  },
  dayNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumberText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
  },
  dotContainer: {
    height: 6,
    marginTop: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  todayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  todayButtonText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
  },
  jobCard: {
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  jobTimeBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  jobContent: {
    paddingLeft: Spacing.lg + 4,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  jobTime: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
  },
  jobNumber: {
    fontSize: FontSizes.sm,
    marginTop: 2,
  },
  jobDetails: {},
  jobClient: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  jobClientInfo: {
    marginLeft: Spacing.md,
  },
  clientName: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
  },
  clientAddress: {
    fontSize: FontSizes.sm,
    marginTop: 2,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jobTeam: {},
  jobTotal: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.medium,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
