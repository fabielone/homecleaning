// CleanPro Theme Configuration
// Industry-appropriate colors for a professional cleaning service app

export const Colors = {
  light: {
    // Primary brand colors - Clean, fresh blue
    primary: '#0066CC',
    primaryLight: '#3399FF',
    primaryDark: '#004C99',
    
    // Secondary accent - Fresh green
    secondary: '#00A86B',
    secondaryLight: '#33CC99',
    secondaryDark: '#007A4D',
    
    // Background colors
    background: '#F8FAFB',
    surface: '#FFFFFF',
    surfaceSecondary: '#F0F4F8',
    
    // Text colors
    text: '#1A1A2E',
    textSecondary: '#64748B',
    textTertiary: '#94A3B8',
    textInverse: '#FFFFFF',
    
    // Status colors
    success: '#10B981',
    successLight: '#D1FAE5',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    error: '#EF4444',
    errorLight: '#FEE2E2',
    info: '#3B82F6',
    infoLight: '#DBEAFE',
    
    // Job status colors
    statusPending: '#F59E0B',
    statusConfirmed: '#3B82F6',
    statusInProgress: '#8B5CF6',
    statusCompleted: '#10B981',
    statusCanceled: '#6B7280',
    
    // UI elements
    border: '#E2E8F0',
    borderLight: '#F1F5F9',
    divider: '#E2E8F0',
    
    // Interactive elements
    buttonPrimary: '#0066CC',
    buttonSecondary: '#F0F4F8',
    buttonDisabled: '#CBD5E1',
    
    // Card shadows
    shadow: 'rgba(0, 0, 0, 0.08)',
    
    // Tab bar
    tabIconDefault: '#94A3B8',
    tabIconSelected: '#0066CC',
    
    // Calendar colors
    calendarToday: '#0066CC',
    calendarSelected: '#3399FF',
    calendarEvent: '#10B981',
  },
  dark: {
    // Primary brand colors
    primary: '#3399FF',
    primaryLight: '#66B2FF',
    primaryDark: '#0066CC',
    
    // Secondary accent
    secondary: '#33CC99',
    secondaryLight: '#66E6BF',
    secondaryDark: '#00A86B',
    
    // Background colors
    background: '#0F172A',
    surface: '#1E293B',
    surfaceSecondary: '#334155',
    
    // Text colors
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textTertiary: '#64748B',
    textInverse: '#1A1A2E',
    
    // Status colors
    success: '#34D399',
    successLight: '#064E3B',
    warning: '#FBBF24',
    warningLight: '#78350F',
    error: '#F87171',
    errorLight: '#7F1D1D',
    info: '#60A5FA',
    infoLight: '#1E3A8A',
    
    // Job status colors
    statusPending: '#FBBF24',
    statusConfirmed: '#60A5FA',
    statusInProgress: '#A78BFA',
    statusCompleted: '#34D399',
    statusCanceled: '#9CA3AF',
    
    // UI elements
    border: '#334155',
    borderLight: '#475569',
    divider: '#334155',
    
    // Interactive elements
    buttonPrimary: '#3399FF',
    buttonSecondary: '#334155',
    buttonDisabled: '#475569',
    
    // Card shadows
    shadow: 'rgba(0, 0, 0, 0.3)',
    
    // Tab bar
    tabIconDefault: '#64748B',
    tabIconSelected: '#3399FF',
    
    // Calendar colors
    calendarToday: '#3399FF',
    calendarSelected: '#60A5FA',
    calendarEvent: '#34D399',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const FontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 20,
  xxxl: 24,
  display: 32,
  hero: 40,
};

export const FontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const LineHeights = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};

// Job status to color mapping
export const getJobStatusColor = (status: string, scheme: 'light' | 'dark' = 'light') => {
  const colors = Colors[scheme];
  const statusColors: Record<string, string> = {
    pending: colors.statusPending,
    confirmed: colors.statusConfirmed,
    in_progress: colors.statusInProgress,
    completed: colors.statusCompleted,
    canceled: colors.statusCanceled,
    no_show: colors.statusCanceled,
  };
  return statusColors[status] || colors.textSecondary;
};

// Payment status to color mapping
export const getPaymentStatusColor = (status: string, scheme: 'light' | 'dark' = 'light') => {
  const colors = Colors[scheme];
  const statusColors: Record<string, string> = {
    pending: colors.warning,
    paid: colors.success,
    partial: colors.info,
    overdue: colors.error,
    refunded: colors.textSecondary,
  };
  return statusColors[status] || colors.textSecondary;
};

// Quote status to color mapping
export const getQuoteStatusColor = (status: string, scheme: 'light' | 'dark' = 'light') => {
  const colors = Colors[scheme];
  const statusColors: Record<string, string> = {
    draft: colors.textSecondary,
    sent: colors.info,
    viewed: colors.statusInProgress,
    accepted: colors.success,
    declined: colors.error,
    expired: colors.textTertiary,
  };
  return statusColors[status] || colors.textSecondary;
};

export default { Colors, Spacing, BorderRadius, FontSizes, FontWeights, LineHeights, Shadows };
