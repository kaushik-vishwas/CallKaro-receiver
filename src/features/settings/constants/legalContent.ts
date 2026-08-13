export const TERMS_VERSION = '2.4.0';
export const TERMS_UPDATED_AT = '01 Jan 2026';

export const TERMS_NAV = [
  {id: 'intro', label: '1. Introduction'},
  {id: 'eligibility', label: '2. Eligibility'},
  {id: 'prohibited', label: '9. Prohibited'},
  {id: 'withdrawals', label: '7. Withdrawals'},
  {id: 'contact', label: 'Contact'},
] as const;

export const DELETION_REASONS = [
  'Not earning enough',
  'Privacy concerns',
  'Found another platform',
  'Too many notifications',
  'Account created by mistake',
  'Other',
] as const;
