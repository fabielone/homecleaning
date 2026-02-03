import { StripeProvider } from '@stripe/stripe-react-native';
import React from 'react';

import { STRIPE_PUBLISHABLE_KEY } from '@/config/env';

interface StripeWrapperProps {
  children: React.ReactNode;
}

export const StripeWrapper: React.FC<StripeWrapperProps> = ({ children }) => {
  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      {children}
    </StripeProvider>
  );
};