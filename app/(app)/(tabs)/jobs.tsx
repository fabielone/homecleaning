import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, AvatarGroup, Card, CardContent, EmptyState, StatusBadge } from '@/components/ui';
import { BorderRadius, Colors, FontSizes, FontWeights, Shadows, Spacing } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Job, JobStatus } from '@/types';

type FilterStatus = 'all' | JobStatus;

export default function JobsScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [jobs, setJobs] = useState<Partial<Job>[]>([
    // Mock data - replace with Supabase query
    {
      id: '1',
      job_number: 'JOB-001',
      scheduled_date: '2026-01-14',
      scheduled_start_time: '09:00',
      scheduled_end_time: '11:00',
      status: 'confirmed' as JobStatus,
      total: 175,
      assigned_team: [
        { team_member_id: '1', team_member_name: 'Alice', is_lead: true, confirmed: true },
        { team_member_id: '2', team_member_name: 'Bob', is_lead: false, confirmed: true },
      ],
    },
    {
      id: '2',
      job_number: 'JOB-002',
      scheduled_date: '2026-01-15',
      scheduled_start_time: '14:00',
      scheduled_end_time: '17:00',
      status: 'pending' as JobStatus,
      total: 250,
      assigned_team: [
        { team_member_id: '1', team_member_name: 'Alice', is_lead: true, confirmed: true },
      ],
    },
    {
      id: '3',
      job_number: 'JOB-003',
      scheduled_date: '2026-01-13',
      scheduled_start_time: '10:00',
      scheduled_end_time: '12:00',
      status: 'completed' as JobStatus,
      total: 150,
      assigned_team: [],
    },
  ]);

  const statusFilters: { key: FilterStatus; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: t('jobs.statuses.pending') },
    { key: 'confirmed', label: t('jobs.statuses.confirmed') },
    { key: 'in_progress', label: t('jobs.statuses.in_progress') },
    { key: 'completed', label: t('jobs.statuses.completed') },
  ];

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    // TODO: Fetch jobs from Supabase
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  }, []);

  const filteredJobs = jobs.filter(job => {
    if (filterStatus !== 'all' && job.status !== filterStatus) {
      return false;
    }
    if (searchQuery) {
      return job.job_number?.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    }
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const getJobStatusColor = (status: JobStatus) => {
    const statusColors: Record<JobStatus, string> = {
      pending: colors.statusPending,
      confirmed: colors.statusConfirmed,
      in_progress: colors.statusInProgress,
      completed: colors.statusCompleted,
      canceled: colors.statusCanceled,
      no_show: colors.statusCanceled,
    };
    return statusColors[status];
  };

  const renderJob = ({ item }: { item: Partial<Job> }) => (
    <TouchableOpacity
      onPress={() => router.push(`/(app)/jobs/${item.id}` as any)}
      activeOpacity={0.7}
    >
      <Card style={styles.jobCard}>
        <View style={[styles.statusBar, { backgroundColor: getJobStatusColor(item.status!) }]} />
        <CardContent style={styles.jobContent}>
          <View style={styles.jobHeader}>
            <View style={styles.jobInfo}>
              <Text style={[styles.jobNumber, { color: colors.text }]}>
                {item.job_number}
              </Text>
              <Text style={[styles.jobDate, { color: colors.textSecondary }]}>
                {formatDate(item.scheduled_date!)} • {item.scheduled_start_time} - {item.scheduled_end_time}
              </Text>
            </View>
            <StatusBadge status={item.status!} type="job" />
          </View>

          {/* Client Info - Mock */}
          <View style={styles.clientRow}>
            <Avatar name="John Smith" size="sm" />
            <View style={styles.clientInfo}>
              <Text style={[styles.clientName, { color: colors.text }]}>John Smith</Text>
              <Text style={[styles.clientAddress, { color: colors.textSecondary }]} numberOfLines={1}>
                123 Main St, Apt 4B
              </Text>
            </View>
          </View>

          <View style={styles.jobFooter}>
            <View style={styles.teamSection}>
              {item.assigned_team && item.assigned_team.length > 0 ? (
                <AvatarGroup
                  avatars={item.assigned_team.map(t => ({ name: t.team_member_name }))}
                  size="xs"
                  max={3}
                />
              ) : (
                <View style={[styles.unassigned, { backgroundColor: colors.warningLight }]}>
                  <Ionicons name="person-outline" size={14} color={colors.warning} />
                  <Text style={[styles.unassignedText, { color: colors.warning }]}>
                    Unassigned
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.jobTotal, { color: colors.text }]}>
              ${item.total?.toFixed(2)}
            </Text>
          </View>
        </CardContent>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
        <View style={[styles.searchInput, { backgroundColor: colors.surfaceSecondary }]}>
          <Ionicons name="search" size={20} color={colors.textTertiary} />
          <TextInput
            style={[styles.searchText, { color: colors.text }]}
            placeholder={t('common.search')}
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Status Filter */}
      <View style={styles.filterContainer}>
        <FlatList
          data={statusFilters}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                {
                  backgroundColor: filterStatus === item.key ? colors.primary : colors.surface,
                  borderColor: filterStatus === item.key ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setFilterStatus(item.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: filterStatus === item.key ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={item => item.key}
        />
      </View>

      {/* Jobs List */}
      <FlatList
        data={filteredJobs}
        renderItem={renderJob}
        keyExtractor={item => item.id!}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="briefcase-outline"
            title={t('jobs.noJobs')}
            description={t('jobs.noJobsDesc')}
            actionLabel={t('jobs.addJob')}
            onAction={() => router.push('/(app)/jobs/new' as any)}
          />
        }
        showsVerticalScrollIndicator={false}
      />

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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  searchText: {
    flex: 1,
    fontSize: FontSizes.md,
    paddingVertical: Spacing.xs,
  },
  filterContainer: {
    marginBottom: Spacing.sm,
  },
  filterList: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  jobCard: {
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  statusBar: {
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
  jobInfo: {},
  jobNumber: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
  },
  jobDate: {
    fontSize: FontSizes.sm,
    marginTop: 2,
  },
  clientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  clientInfo: {
    flex: 1,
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
  teamSection: {},
  unassigned: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    gap: Spacing.xs,
  },
  unassignedText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
  },
  jobTotal: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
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
