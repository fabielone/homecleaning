// Environment configuration
// Replace these with your actual Supabase and Stripe credentials

// Supabase Configuration
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

// Stripe Configuration
export const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_your-key';

// Stripe Price IDs
export const STRIPE_PRICES = {
  BASE_PLAN: process.env.EXPO_PUBLIC_STRIPE_BASE_PLAN_PRICE_ID || 'price_base_plan', // $29.99/month for 2 users
  ADDITIONAL_SEAT: process.env.EXPO_PUBLIC_STRIPE_SEAT_PRICE_ID || 'price_additional_seat', // $19.99/month per user
} as const;

// App Configuration
export const APP_CONFIG = {
  // Trial duration in days
  TRIAL_DAYS: 14,
  
  // Base subscription includes 2 users
  BASE_PLAN_USERS: 2,
  
  // Pricing
  BASE_PLAN_PRICE: 29.99,
  ADDITIONAL_SEAT_PRICE: 19.99,
  
  // Default settings
  DEFAULT_CURRENCY: 'USD',
  DEFAULT_TIMEZONE: 'America/New_York',
  DEFAULT_LOCALE: 'en',
  
  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  
  // Image upload limits
  MAX_IMAGE_SIZE_MB: 10,
  MAX_IMAGES_PER_JOB: 20,
} as const;

// API URLs for Stripe functions (Edge Functions in Supabase)
export const API_ENDPOINTS = {
  CREATE_CHECKOUT_SESSION: `${SUPABASE_URL}/functions/v1/create-checkout-session`,
  CREATE_PORTAL_SESSION: `${SUPABASE_URL}/functions/v1/create-portal-session`,
  WEBHOOK: `${SUPABASE_URL}/functions/v1/stripe-webhook`,
} as const;
