import { Colors, FontSizes, FontWeights } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle } from 'react-native';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  source?: string | null;
  name?: string;
  size?: AvatarSize;
  style?: ViewStyle;
  showBadge?: boolean;
  badgeColor?: string;
}

export function Avatar({
  source,
  name,
  size = 'md',
  style,
  showBadge,
  badgeColor,
}: AvatarProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const getSizeStyles = () => {
    const sizes = {
      xs: { container: 24, text: FontSizes.xs, icon: 14 },
      sm: { container: 32, text: FontSizes.sm, icon: 18 },
      md: { container: 40, text: FontSizes.md, icon: 22 },
      lg: { container: 56, text: FontSizes.xl, icon: 28 },
      xl: { container: 80, text: FontSizes.xxxl, icon: 40 },
    };
    return sizes[size];
  };

  const getInitials = (name?: string) => {
    if (!name) return '';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0][0]?.toUpperCase() || '';
  };

  const getBackgroundColor = (name?: string) => {
    if (!name) return colors.surfaceSecondary;
    const colorPalette = [
      '#3B82F6', // Blue
      '#10B981', // Green
      '#F59E0B', // Amber
      '#EF4444', // Red
      '#8B5CF6', // Purple
      '#EC4899', // Pink
      '#06B6D4', // Cyan
      '#F97316', // Orange
    ];
    const index = name.charCodeAt(0) % colorPalette.length;
    return colorPalette[index];
  };

  const sizeStyles = getSizeStyles();
  const initials = getInitials(name);

  return (
    <View
      style={[
        styles.container,
        {
          width: sizeStyles.container,
          height: sizeStyles.container,
          borderRadius: sizeStyles.container / 2,
          backgroundColor: source ? colors.surfaceSecondary : getBackgroundColor(name),
        },
        style,
      ]}
    >
      {source ? (
        <Image
          source={{ uri: source }}
          style={[
            styles.image,
            {
              width: sizeStyles.container,
              height: sizeStyles.container,
              borderRadius: sizeStyles.container / 2,
            },
          ]}
        />
      ) : initials ? (
        <Text style={[styles.initials, { fontSize: sizeStyles.text }]}>
          {initials}
        </Text>
      ) : (
        <Ionicons
          name="person"
          size={sizeStyles.icon}
          color={colors.textInverse}
        />
      )}
      
      {showBadge && (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: badgeColor || colors.success,
              borderColor: colors.surface,
            },
          ]}
        />
      )}
    </View>
  );
}

interface AvatarGroupProps {
  avatars: Array<{ source?: string; name?: string }>;
  max?: number;
  size?: AvatarSize;
  style?: ViewStyle;
}

export function AvatarGroup({
  avatars,
  max = 4,
  size = 'md',
  style,
}: AvatarGroupProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const visibleAvatars = avatars.slice(0, max);
  const remaining = avatars.length - max;

  const getOverlap = () => {
    const overlaps = {
      xs: -8,
      sm: -10,
      md: -12,
      lg: -16,
      xl: -24,
    };
    return overlaps[size];
  };

  const getSizeValue = () => {
    const sizes = {
      xs: 24,
      sm: 32,
      md: 40,
      lg: 56,
      xl: 80,
    };
    return sizes[size];
  };

  return (
    <View style={[styles.groupContainer, style]}>
      {visibleAvatars.map((avatar, index) => (
        <View
          key={index}
          style={[
            styles.groupAvatar,
            {
              marginLeft: index > 0 ? getOverlap() : 0,
              zIndex: visibleAvatars.length - index,
            },
          ]}
        >
          <Avatar
            source={avatar.source}
            name={avatar.name}
            size={size}
            style={{
              borderWidth: 2,
              borderColor: colors.surface,
            }}
          />
        </View>
      ))}
      
      {remaining > 0 && (
        <View
          style={[
            styles.remainingContainer,
            {
              marginLeft: getOverlap(),
              width: getSizeValue(),
              height: getSizeValue(),
              borderRadius: getSizeValue() / 2,
              backgroundColor: colors.surfaceSecondary,
              borderWidth: 2,
              borderColor: colors.surface,
            },
          ]}
        >
          <Text style={[styles.remainingText, { color: colors.textSecondary }]}>
            +{remaining}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    resizeMode: 'cover',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: FontWeights.semibold,
  },
  badge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  groupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupAvatar: {},
  remainingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  remainingText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
  },
});
