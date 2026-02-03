// ============================================================================
// CleanPro - Home Cleaning Business Management App
// Database Types & Interfaces
// ============================================================================

// ============================================================================
// ENUMS
// ============================================================================

export type UserRole = 'owner' | 'admin' | 'manager' | 'cleaner' | 'client';

export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid';

export type JobStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'in_progress' 
  | 'completed' 
  | 'canceled' 
  | 'no_show';

export type PaymentStatus = 'pending' | 'paid' | 'partial' | 'overdue' | 'refunded';

export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'check' | 'other';

export type QuoteStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'declined' | 'expired';

export type RecurrenceType = 'once' | 'daily' | 'weekly' | 'biweekly' | 'monthly';

export type ServiceCategory = 
  | 'standard' 
  | 'deep_clean' 
  | 'move_in_out' 
  | 'post_construction' 
  | 'commercial' 
  | 'specialized';

export type EquipmentStatus = 'available' | 'in_use' | 'maintenance' | 'retired';

export type InventoryUnit = 'unit' | 'bottle' | 'gallon' | 'box' | 'pack' | 'roll';

// ============================================================================
// CORE ENTITIES
// ============================================================================

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
  email: string;
  phone?: string;
  address?: Address;
  timezone: string;
  currency: string;
  locale: string;
  settings: OrganizationSettings;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  subscription_status: SubscriptionStatus;
  trial_ends_at?: string;
  created_at: string;
  updated_at: string;
}

export interface OrganizationSettings {
  booking_buffer_hours: number;
  auto_confirm_bookings: boolean;
  require_payment_upfront: boolean;
  send_reminders: boolean;
  reminder_hours_before: number;
  allow_client_cancellation: boolean;
  cancellation_hours_before: number;
  tax_rate: number;
  invoice_prefix: string;
  quote_validity_days: number;
}

export interface User {
  id: string;
  organization_id: string;
  email: string;
  phone?: string;
  first_name: string;
  last_name: string;
  avatar_url?: string;
  role: UserRole;
  is_active: boolean;
  locale: string;
  last_login_at?: string;
  created_at: string;
  updated_at: string;
}

export interface TeamMember extends User {
  hourly_rate?: number;
  color: string; // For calendar display
  skills: string[];
  availability: WeeklyAvailability;
  documents: Document[];
  emergency_contact?: EmergencyContact;
  hire_date?: string;
  notes?: string;
}

export interface Client {
  id: string;
  organization_id: string;
  user_id?: string; // If client has portal access
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  secondary_phone?: string;
  preferred_contact: 'phone' | 'email' | 'sms';
  source: 'referral' | 'website' | 'social' | 'advertisement' | 'other';
  source_details?: string;
  tags: string[];
  notes?: string;
  is_active: boolean;
  total_spent: number;
  jobs_count: number;
  created_at: string;
  updated_at: string;
}

export interface Property {
  id: string;
  organization_id: string;
  client_id: string;
  name: string; // e.g., "Main Residence", "Vacation Home"
  type: 'house' | 'apartment' | 'condo' | 'office' | 'commercial' | 'other';
  address: Address;
  bedrooms?: number;
  bathrooms?: number;
  square_feet?: number;
  has_pets: boolean;
  pet_details?: string;
  access_instructions?: string;
  access_code?: string;
  parking_instructions?: string;
  special_instructions?: string;
  photos: string[];
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// SERVICES & PRICING
// ============================================================================

export interface Service {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  category: ServiceCategory;
  base_price: number;
  price_type: 'flat' | 'hourly' | 'per_sqft';
  estimated_duration_minutes: number;
  is_addon: boolean;
  is_active: boolean;
  icon?: string;
  color?: string;
  checklist: ChecklistItem[];
  created_at: string;
  updated_at: string;
}

export interface ChecklistItem {
  id: string;
  task: string;
  is_required: boolean;
  order: number;
}

export interface ServiceAddon {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  price: number;
  estimated_duration_minutes: number;
  is_active: boolean;
  created_at: string;
}

// ============================================================================
// JOBS & SCHEDULING
// ============================================================================

export interface Job {
  id: string;
  organization_id: string;
  job_number: string;
  client_id: string;
  property_id: string;
  quote_id?: string;
  status: JobStatus;
  scheduled_date: string;
  scheduled_start_time: string;
  scheduled_end_time: string;
  actual_start_time?: string;
  actual_end_time?: string;
  recurrence_type: RecurrenceType;
  recurrence_end_date?: string;
  parent_job_id?: string; // For recurring jobs
  services: JobService[];
  addons: JobAddon[];
  assigned_team: JobAssignment[];
  subtotal: number;
  discount_amount: number;
  discount_type?: 'percentage' | 'fixed';
  tax_amount: number;
  total: number;
  notes?: string;
  internal_notes?: string;
  client_notes?: string;
  photos_before: string[];
  photos_after: string[];
  checklist_completed: CompletedChecklistItem[];
  rating?: number;
  review?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface JobService {
  service_id: string;
  service_name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface JobAddon {
  addon_id: string;
  addon_name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface JobAssignment {
  team_member_id: string;
  team_member_name: string;
  is_lead: boolean;
  confirmed: boolean;
  checked_in_at?: string;
  checked_out_at?: string;
}

export interface CompletedChecklistItem {
  item_id: string;
  task: string;
  completed: boolean;
  completed_by?: string;
  completed_at?: string;
  photo_url?: string;
  notes?: string;
}

// ============================================================================
// QUOTES & INVOICES
// ============================================================================

export interface Quote {
  id: string;
  organization_id: string;
  quote_number: string;
  client_id: string;
  property_id: string;
  status: QuoteStatus;
  valid_until: string;
  services: QuoteService[];
  addons: QuoteAddon[];
  subtotal: number;
  discount_amount: number;
  discount_type?: 'percentage' | 'fixed';
  tax_amount: number;
  total: number;
  notes?: string;
  terms?: string;
  sent_at?: string;
  viewed_at?: string;
  accepted_at?: string;
  declined_at?: string;
  decline_reason?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface QuoteService {
  service_id: string;
  service_name: string;
  description?: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface QuoteAddon {
  addon_id: string;
  addon_name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Invoice {
  id: string;
  organization_id: string;
  invoice_number: string;
  client_id: string;
  job_id?: string;
  status: PaymentStatus;
  issue_date: string;
  due_date: string;
  line_items: InvoiceLineItem[];
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total: number;
  amount_paid: number;
  balance_due: number;
  notes?: string;
  terms?: string;
  sent_at?: string;
  paid_at?: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Payment {
  id: string;
  organization_id: string;
  invoice_id: string;
  client_id: string;
  amount: number;
  payment_method: PaymentMethod;
  payment_date: string;
  reference_number?: string;
  stripe_payment_id?: string;
  notes?: string;
  created_by: string;
  created_at: string;
}

// ============================================================================
// INVENTORY & EQUIPMENT
// ============================================================================

export interface InventoryItem {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  category: string;
  sku?: string;
  unit: InventoryUnit;
  current_stock: number;
  minimum_stock: number;
  reorder_quantity: number;
  unit_cost: number;
  supplier_id?: string;
  location?: string;
  photo_url?: string;
  is_active: boolean;
  last_restocked_at?: string;
  created_at: string;
  updated_at: string;
}

export interface InventoryTransaction {
  id: string;
  organization_id: string;
  item_id: string;
  type: 'purchase' | 'usage' | 'adjustment' | 'transfer';
  quantity: number; // Positive for in, negative for out
  unit_cost?: number;
  job_id?: string;
  notes?: string;
  created_by: string;
  created_at: string;
}

export interface Supplier {
  id: string;
  organization_id: string;
  name: string;
  contact_name?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: Address;
  notes?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Equipment {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  category: string;
  serial_number?: string;
  purchase_date?: string;
  purchase_price?: number;
  warranty_expiry?: string;
  status: EquipmentStatus;
  assigned_to?: string; // Team member ID
  location?: string;
  photo_url?: string;
  maintenance_schedule?: string;
  last_maintenance_at?: string;
  next_maintenance_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface MaintenanceLog {
  id: string;
  organization_id: string;
  equipment_id: string;
  type: 'routine' | 'repair' | 'inspection';
  description: string;
  cost?: number;
  performed_by: string;
  performed_at: string;
  next_due_at?: string;
  notes?: string;
  created_at: string;
}

// ============================================================================
// SUBSCRIPTIONS & BILLING
// ============================================================================

export interface Subscription {
  id: string;
  organization_id: string;
  stripe_subscription_id: string;
  stripe_customer_id: string;
  status: SubscriptionStatus;
  plan_id: string;
  base_seats: number;
  additional_seats: number;
  base_price: number; // 29.99
  additional_seat_price: number; // 19.99
  current_period_start: string;
  current_period_end: string;
  trial_start?: string;
  trial_end?: string;
  canceled_at?: string;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
}

export interface BillingHistory {
  id: string;
  organization_id: string;
  stripe_invoice_id: string;
  amount: number;
  currency: string;
  status: 'paid' | 'open' | 'void' | 'uncollectible';
  description: string;
  invoice_url?: string;
  invoice_pdf?: string;
  period_start: string;
  period_end: string;
  paid_at?: string;
  created_at: string;
}

// ============================================================================
// SHARED TYPES
// ============================================================================

export interface Address {
  street: string;
  street2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  latitude?: number;
  longitude?: number;
}

export interface WeeklyAvailability {
  monday: TimeSlot[];
  tuesday: TimeSlot[];
  wednesday: TimeSlot[];
  thursday: TimeSlot[];
  friday: TimeSlot[];
  saturday: TimeSlot[];
  sunday: TimeSlot[];
}

export interface TimeSlot {
  start: string; // HH:mm
  end: string; // HH:mm
}

export interface Document {
  id: string;
  name: string;
  type: string;
  url: string;
  uploaded_at: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

// ============================================================================
// NOTIFICATIONS
// ============================================================================

export interface Notification {
  id: string;
  organization_id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  read_at?: string;
  created_at: string;
}

export type NotificationType =
  | 'job_assigned'
  | 'job_reminder'
  | 'job_completed'
  | 'job_canceled'
  | 'quote_accepted'
  | 'quote_declined'
  | 'payment_received'
  | 'invoice_overdue'
  | 'inventory_low'
  | 'equipment_maintenance'
  | 'team_member_added'
  | 'subscription_expiring';

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, any>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ============================================================================
// FORM TYPES
// ============================================================================

export type CreateClientInput = Omit<Client, 'id' | 'organization_id' | 'total_spent' | 'jobs_count' | 'created_at' | 'updated_at'>;
export type UpdateClientInput = Partial<CreateClientInput>;

export type CreatePropertyInput = Omit<Property, 'id' | 'organization_id' | 'created_at' | 'updated_at'>;
export type UpdatePropertyInput = Partial<CreatePropertyInput>;

export type CreateServiceInput = Omit<Service, 'id' | 'organization_id' | 'created_at' | 'updated_at'>;
export type UpdateServiceInput = Partial<CreateServiceInput>;

export type CreateJobInput = Omit<Job, 'id' | 'organization_id' | 'job_number' | 'created_at' | 'updated_at'>;
export type UpdateJobInput = Partial<CreateJobInput>;

export type CreateQuoteInput = Omit<Quote, 'id' | 'organization_id' | 'quote_number' | 'created_at' | 'updated_at'>;
export type UpdateQuoteInput = Partial<CreateQuoteInput>;

export type CreateTeamMemberInput = Omit<TeamMember, 'id' | 'organization_id' | 'created_at' | 'updated_at' | 'last_login_at'>;
export type UpdateTeamMemberInput = Partial<CreateTeamMemberInput>;
