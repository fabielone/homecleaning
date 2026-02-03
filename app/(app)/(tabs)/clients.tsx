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

import { Avatar, Badge, Card, CardContent, EmptyState } from '@/components/ui';
import { BorderRadius, Colors, FontSizes, FontWeights, Shadows, Spacing } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Client } from '@/types';

export default function ClientsScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [clients, setClients] = useState<Partial<Client>[]>([
    // Mock data - replace with Supabase query
    {
      id: '1',
      first_name: 'John',
      last_name: 'Smith',
      email: 'john@example.com',
      phone: '+1 555-123-4567',
      is_active: true,
      total_spent: 1250,
      jobs_count: 8,
      tags: ['VIP', 'Weekly'],
    },
    {
      id: '2',
      first_name: 'Sarah',
      last_name: 'Johnson',
      email: 'sarah@example.com',
      phone: '+1 555-987-6543',
      is_active: true,
      total_spent: 850,
      jobs_count: 5,
      tags: ['Monthly'],
    },
  ]);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    // TODO: Fetch clients from Supabase
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  }, []);

  const filteredClients = clients.filter(client => {
    const fullName = `${client.first_name} ${client.last_name}`.toLowerCase();
    const query = searchQuery.toLowerCase();
    return fullName.includes(query) || client.email?.toLowerCase().includes(query);
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const renderClient = ({ item }: { item: Partial<Client> }) => (
    <TouchableOpacity
      onPress={() => router.push(`/(app)/clients/${item.id}` as any)}
      activeOpacity={0.7}
    >
      <Card style={styles.clientCard}>
        <CardContent style={styles.clientContent}>
          <View style={styles.clientHeader}>
            <Avatar
              name={`${item.first_name} ${item.last_name}`}
              size="lg"
            />
            <View style={styles.clientInfo}>
              <Text style={[styles.clientName, { color: colors.text }]}>
                {item.first_name} {item.last_name}
              </Text>
              <Text style={[styles.clientContact, { color: colors.textSecondary }]}>
                {item.phone}
              </Text>
              {item.tags && item.tags.length > 0 && (
                <View style={styles.tagsContainer}>
                  {item.tags.slice(0, 2).map((tag, index) => (
                    <Badge key={index} label={tag} size="sm" variant="outline" />
                  ))}
                  {item.tags.length > 2 && (
                    <Badge label={`+${item.tags.length - 2}`} size="sm" variant="default" />
                  )}
                </View>
              )}
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
          </View>
          
          <View style={[styles.clientStats, { borderTopColor: colors.border }]}>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {item.jobs_count}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Jobs
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {formatCurrency(item.total_spent || 0)}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                {t('clients.totalSpent')}
              </Text>
            </View>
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
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Clients List */}
      <FlatList
        data={filteredClients}
        renderItem={renderClient}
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
            icon="people-outline"
            title={t('clients.noClients')}
            description={t('clients.noClientsDesc')}
            actionLabel={t('clients.addClient')}
            onAction={() => router.push('/(app)/clients/new' as any)}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }, Shadows.lg]}
        onPress={() => router.push('/(app)/clients/new' as any)}
      >
        <Ionicons name="person-add" size={24} color="#FFFFFF" />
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
  filterButton: {
    padding: Spacing.md,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  clientCard: {
    marginBottom: Spacing.md,
  },
  clientContent: {
    padding: 0,
  },
  clientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  clientInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  clientName: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
  },
  clientContact: {
    fontSize: FontSizes.sm,
    marginTop: 2,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  clientStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    marginVertical: -Spacing.md,
    marginHorizontal: Spacing.md,
  },
  statValue: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
  },
  statLabel: {
    fontSize: FontSizes.sm,
    marginTop: 2,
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
