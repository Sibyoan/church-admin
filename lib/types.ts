// Core types for the admin panel
export type UserRole = 'admin' | 'staff';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface Donation {
  id: string;
  amount: number;
  purpose: string;
  donorName: string;
  isAnonymous: boolean;
  date: string;
  paymentId: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  title: string;
  category: string;
  uploadedAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  location?: string;
  category?: string;
  createdAt: string;
}

export interface Sermon {
  id: string;
  title: string;
  youtubeUrl: string;
  description: string;
  date: string;
}

export interface PrayerRequest {
  id: string;
  message: string;
  isAnonymous: boolean;
  requesterName?: string;
  status: 'pending' | 'prayed';
  submittedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  isRead: boolean;
  submittedAt: string;
}

export interface ChurchSettings {
  churchName: string;
  address: string;
  phone: string;
  email: string;
  donationPurposes: string[];
  footerContent: string;
}
