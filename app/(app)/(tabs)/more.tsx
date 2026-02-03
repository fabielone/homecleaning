import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/ui';
import { BorderRadius, Colors, FontSizes, FontWeights, Shadows, Spacing } from '@/constants/colors';
import { useAuth, usePermissions } from '@/contexts';
import { useColorScheme } from '@/hooks/use-color-scheme';

type MenuItemType = {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  route: string;
  permission?: string;
  badge?: number;
};

export default function MoreScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { user, signOut } = useAuth();
  const permissions = usePermissions();

  const menuSections: { title: string; items: MenuItemType[] }[] = [
    {
      title: t('navigation.management'),
      items: [
        { key: 'team', icon: 'people-outline', label: t('navigation.team'), route: '/(app)/team' },
        { key: 'services', icon: 'pricetags-outline', label: t('navigation.services'), route: '/(app)/services' },
        { key: 'quotes', icon: 'document-text-outline', label: t('navigation.quotes'), route: '/(app)/quotes', badge: 3 },
        { key: 'invoices', icon: 'receipt-outline', label: t('navigation.invoices'), route: '/(app)/invoices', badge: 5 },
        { key: 'payments', icon: 'card-outline', label: t('navigation.payments'), route: '/(app)/payments' },
      ],
    },
    {
      title: t('navigation.resources'),
      items: [
        { key: 'inventory', icon: 'cube-outline', label: t('navigation.inventory'), route: '/(app)/inventory' },
        { key: 'equipment', icon: 'construct-outline', label: t('navigation.equipment'), route: '/(app)/equipment' },
      ],
    },
    {
      title: t('navigation.reports'),
      items: [
        { key: 'reports', icon: 'bar-chart-outline', label: t('navigation.reports'), route: '/(app)/reports', permission: 'view_reports' },
      ],
    },
    {
      title: t('settings.title'),
      items: [
        { key: 'settings', icon: 'settings-outline', label: t('settings.title'), route: '/(app)/settings' },
        { key: 'subscription', icon: 'diamond-outline', label: t('subscription.title'), route: '/(app)/subscription', permission: 'manage_subscription' },
        { key: 'help', icon: 'help-circle-outline', label: t('settings.helpSupport'), route: '/(app)/help' },
      ],
    },
  ];

  const filteredSections = menuSections.map(section => ({
    ...section,
    items: section.items.filter(item => {
      if (!item.permission) return true;
      switch (item.permission) {
        case 'view_reports':
          return permissions.canViewReports;
        case 'manage_subscription':
          return permissions.canManageSubscription;
        default:
          return true;
      }
    }),
  })).filter(section => section.items.length > 0);

  const handleLogout = async () => {
    await signOut();
    router.replace('/(auth)/sign-in' as any);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <TouchableOpacity
          style={[styles.profileCard, { backgroundColor: colors.surface }, Shadows.sm]}
          onPress={() => router.push('/(app)/profile' as any)}
          activeOpacity={0.7}
        >
          <Avatar
            name={user?.user_metadata?.full_name || user?.email || 'User'}
            source={user?.user_metadata?.avatar_url}
            size="lg"
          />
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>
              {user?.user_metadata?.full_name || 'User'}
            </Text>
            <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
              {user?.email}
            </Text>
            <View style={[styles.roleBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.roleText, { color: colors.primary }]}>
                {user?.user_metadata?.role || 'Owner'}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
        </TouchableOpacity>

        {/* Organization Info */}
        <TouchableOpacity
          style={[styles.orgCard, { backgroundColor: colors.surface }, Shadows.sm]}
          onPress={() => router.push('/(app)/organization' as any)}
          activeOpacity={0.7}
        >
          <View style={[styles.orgIcon, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="business-outline" size={24} color={colors.primary} />
          </View>
          <View style={styles.orgInfo}>
            <Text style={[styles.orgName, { color: colors.text }]}>
              {user?.user_metadata?.organization_name || 'CleanPro Business'}
            </Text>
            <Text style={[styles.orgPlan, { color: colors.textSecondary }]}>
              Professional Plan • 5 team members
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
        </TouchableOpacity>

        {/* Menu Sections */}
        {filteredSections.map((section, sectionIndex) => (
          <View key={section.title} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              {section.title}
            </Text>
            <View style={[styles.sectionContent, { backgroundColor: colors.surface }, Shadows.sm]}>
              {section.items.map((item, itemIndex) => (
                <React.Fragment key={item.key}>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => router.push(item.route as any)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.menuIcon, { backgroundColor: colors.surfaceSecondary }]}>
                      <Ionicons name={item.icon} size={20} color={colors.primary} />
                    </View>
                    <Text style={[styles.menuLabel, { color: colors.text }]}>
                      {item.label}
                    </Text>
                    <View style={styles.menuRight}>
                      {item.badge && (
                        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                          <Text style={styles.badgeText}>{item.badge}</Text>
                        </View>
                      )}
                      <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                    </View>
                  </TouchableOpacity>
                  {itemIndex < section.items.length - 1 && (
                    <View style={[styles.divider, { backgroundColor: colors.border }]} />
                  )}
                </React.Fragment>
              ))}
            </View>
          </View>
        ))}

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: colors.surface }, Shadows.sm]}
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={[styles.logoutText, { color: colors.error }]}>
            {t('auth.signOut')}
          </Text>
        </TouchableOpacity>

        {/* App Version */}
        <View style={styles.footer}>
          <Text style={[styles.version, { color: colors.textTertiary }]}>
            CleanPro v1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  profileInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  profileName: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
  },
  profileEmail: {
    fontSize: FontSizes.sm,
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  roleText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
  },
  orgCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  orgIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orgInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  orgName: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
  },
  orgPlan: {
    fontSize: FontSizes.sm,
    marginTop: 2,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  sectionContent: {
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontSize: FontSizes.md,
    marginLeft: Spacing.md,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
  },
  divider: {
    height: 1,
    marginLeft: 60,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  logoutText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  version: {
    fontSize: FontSizes.xs,
  },
});
