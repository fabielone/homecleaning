import { BorderRadius, Colors, FontSizes, FontWeights, Spacing } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'outline';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  color?: string;
  style?: ViewStyle;
}

export function Badge({
  label,
  variant = 'default',
  size = 'md',
  color,
  style,
}: BadgeProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const getVariantStyles = () => {
    if (color) {
      return {
        container: {
          backgroundColor: color + '20',
        },
        text: {
          color: color,
        },
      };
    }

    switch (variant) {
      case 'success':
        return {
          container: { backgroundColor: colors.successLight },
          text: { color: colors.success },
        };
      case 'warning':
        return {
          container: { backgroundColor: colors.warningLight },
          text: { color: colors.warning },
        };
      case 'error':
        return {
          container: { backgroundColor: colors.errorLight },
          text: { color: colors.error },
        };
      case 'info':
        return {
          container: { backgroundColor: colors.infoLight },
          text: { color: colors.info },
        };
      case 'outline':
        return {
          container: {
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderColor: colors.border,
          },
          text: { color: colors.textSecondary },
        };
      default:
        return {
          container: { backgroundColor: colors.surfaceSecondary },
          text: { color: colors.textSecondary },
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          container: {
            paddingVertical: 2,
            paddingHorizontal: Spacing.sm,
            borderRadius: BorderRadius.xs,
          },
          text: {
            fontSize: FontSizes.xs,
          },
        };
      case 'md':
        return {
          container: {
            paddingVertical: Spacing.xs,
            paddingHorizontal: Spacing.sm,
            borderRadius: BorderRadius.sm,
          },
          text: {
            fontSize: FontSizes.sm,
          },
        };
    }
  };

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <View style={[styles.container, sizeStyles.container, variantStyles.container, style]}>
      <Text style={[styles.text, sizeStyles.text, variantStyles.text]}>
        {label}
      </Text>
    </View>
  );
}

// Status badge component for job/quote/payment statuses
interface StatusBadgeProps {
  status: string;
  type: 'job' | 'payment' | 'quote';
  style?: ViewStyle;
}

export function StatusBadge({ status, type, style }: StatusBadgeProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const getStatusConfig = () => {
    if (type === 'job') {
      const configs: Record<string, { label: string; color: string }> = {
        pending: { label: 'Pending', color: colors.statusPending },
        confirmed: { label: 'Confirmed', color: colors.statusConfirmed },
        in_progress: { label: 'In Progress', color: colors.statusInProgress },
        completed: { label: 'Completed', color: colors.statusCompleted },
        canceled: { label: 'Canceled', color: colors.statusCanceled },
        no_show: { label: 'No Show', color: colors.statusCanceled },
      };
      return configs[status] || { label: status, color: colors.textSecondary };
    }

    if (type === 'payment') {
      const configs: Record<string, { label: string; color: string }> = {
        pending: { label: 'Pending', color: colors.warning },
        paid: { label: 'Paid', color: colors.success },
        partial: { label: 'Partial', color: colors.info },
        overdue: { label: 'Overdue', color: colors.error },
        refunded: { label: 'Refunded', color: colors.textSecondary },
      };
      return configs[status] || { label: status, color: colors.textSecondary };
    }

    if (type === 'quote') {
      const configs: Record<string, { label: string; color: string }> = {
        draft: { label: 'Draft', color: colors.textSecondary },
        sent: { label: 'Sent', color: colors.info },
        viewed: { label: 'Viewed', color: colors.statusInProgress },
        accepted: { label: 'Accepted', color: colors.success },
        declined: { label: 'Declined', color: colors.error },
        expired: { label: 'Expired', color: colors.textTertiary },
      };
      return configs[status] || { label: status, color: colors.textSecondary };
    }

    return { label: status, color: colors.textSecondary };
  };

  const config = getStatusConfig();

  return (
    <Badge
      label={config.label}
      color={config.color}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: FontWeights.medium,
    textTransform: 'capitalize',
  },
});
