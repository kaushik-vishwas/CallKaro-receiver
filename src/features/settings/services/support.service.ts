import {apiClient} from '@services/api/client';
import {profileService} from '@features/profile/services/profile.service';

export type SupportTicketStatus = 'open' | 'in_review' | 'solved' | 'closed';

export type SupportTicket = {
  id: string;
  category: string;
  subject: string;
  description?: string;
  mobile?: string;
  email?: string;
  status: SupportTicketStatus | string;
  statusLabel: string;
  createdAt?: string;
  estimatedResponse?: string;
  adminNote?: string;
};

export type CreateTicketInput = {
  category: string;
  subject: string;
  description: string;
  mobile?: string;
  email?: string;
  attachments?: Array<{type: 'screenshot' | 'document'; url: string; name?: string}>;
};

type TicketsEnvelope = {
  tickets?: SupportTicket[];
  data?: {tickets?: SupportTicket[]};
};

type TicketEnvelope = {
  ticket?: SupportTicket;
  data?: {ticket?: SupportTicket};
  message?: string;
};

type CategoriesEnvelope = {
  categories?: string[];
  data?: {categories?: string[]};
};

export const SUPPORT_CONTACT = {
  email: 'support@callkaro.com',
  phone: '+91 98765 43210',
  phoneTel: '+919876543210',
} as const;

export const DEFAULT_SUPPORT_CATEGORIES = [
  'Technical Issue',
  'Payment & Recharge',
  'Withdrawal Issue',
  'VIP Membership',
  'Profile Verification',
  'Profile Update',
  'Call Connection Problem',
  'Callback Issue',
  'Wallet Issue',
  'Referral & Rewards',
  'Account Restriction',
  'Bug Report',
  'Other',
] as const;

export const supportService = {
  async getCategories(): Promise<string[]> {
    try {
      const {data} = await apiClient.get<CategoriesEnvelope>(
        '/receiver/support/categories',
      );
      return (
        data.categories ??
        data.data?.categories ??
        [...DEFAULT_SUPPORT_CATEGORIES]
      );
    } catch {
      return [...DEFAULT_SUPPORT_CATEGORIES];
    }
  },

  async listTickets(limit = 20): Promise<SupportTicket[]> {
    const {data} = await apiClient.get<TicketsEnvelope>(
      `/receiver/support/tickets?limit=${limit}`,
    );
    return data.tickets ?? data.data?.tickets ?? [];
  },

  async createTicket(input: CreateTicketInput): Promise<SupportTicket> {
    const {data} = await apiClient.post<TicketEnvelope>(
      '/receiver/support/tickets',
      input,
    );
    const ticket = data.ticket ?? data.data?.ticket;
    if (!ticket?.id) {
      throw new Error(data.message || 'Failed to create ticket');
    }
    return ticket;
  },

  async getTicket(ticketId: string): Promise<SupportTicket> {
    const {data} = await apiClient.get<TicketEnvelope>(
      `/receiver/support/tickets/${encodeURIComponent(ticketId)}`,
    );
    const ticket = data.ticket ?? data.data?.ticket;
    if (!ticket?.id) {
      throw new Error('Ticket not found');
    }
    return ticket;
  },

  uploadAttachment(localUri: string) {
    return profileService.uploadPhoto(localUri);
  },
};
