import React from 'react';

interface StripeWrapperProps {
  children: React.ReactNode;
}

export const StripeWrapper: React.FC<StripeWrapperProps> = ({ children }) => {
  // On web, just return children without Stripe wrapper
  return <>{children}</>;
};