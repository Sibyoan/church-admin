'use client';
import { createContext, useContext, useState, ReactNode } from 'react';
import { 
  Donation, BlogPost, GalleryImage, Event, Sermon, 
  PrayerRequest, ContactMessage, ChurchSettings 
} from '../types';

interface AdminContextType {
  // Donations
  donations: Donation[];
  addDonation: (donation: Omit<Donation, 'id'>) => void;
  
  // Blogs
  blogs: BlogPost[];
  addBlog: (blog: Omit<BlogPost, 'id'>) => void;
  updateBlog: (id: string, blog: Partial<BlogPost>) => void;
  deleteBlog: (id: string) => void;
  
  // Gallery
  gallery: GalleryImage[];
  addGalleryImage: (image: Omit<GalleryImage, 'id'>) => void;
  deleteGalleryImage: (id: string) => void;
  
  // Events
  events: Event[];
  addEvent: (event: Omit<Event, 'id'>) => void;
  updateEvent: (id: string, event: Partial<Event>) => void;
  deleteEvent: (id: string) => void;
  
  // Sermons
  sermons: Sermon[];
  addSermon: (sermon: Omit<Sermon, 'id'>) => void;
  updateSermon: (id: string, sermon: Partial<Sermon>) => void;
  deleteSermon: (id: string) => void;
  
  // Prayer Requests
  prayerRequests: PrayerRequest[];
  markAsPrayed: (id: string) => void;
  
  // Contact Messages
  contactMessages: ContactMessage[];
  markAsRead: (id: string) => void;
  
  // Settings
  settings: ChurchSettings;
  updateSettings: (settings: Partial<ChurchSettings>) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<ChurchSettings>({
    churchName: '',
    address: '',
    phone: '',
    email: '',
    donationPurposes: [],
    footerContent: '',
  });

  // Donations
  const addDonation = (donation: Omit<Donation, 'id'>) => {
    const newDonation = { ...donation, id: Date.now().toString() };
    setDonations([newDonation, ...donations]);
  };

  // Blogs
  const addBlog = (blog: Omit<BlogPost, 'id'>) => {
    const newBlog = { ...blog, id: Date.now().toString() };
    setBlogs([newBlog, ...blogs]);
  };

  const updateBlog = (id: string, blog: Partial<BlogPost>) => {
    setBlogs(blogs.map(b => b.id === id ? { ...b, ...blog, updatedAt: new Date().toISOString().split('T')[0] } : b));
  };

  const deleteBlog = (id: string) => {
    setBlogs(blogs.filter(b => b.id !== id));
  };

  // Gallery
  const addGalleryImage = (image: Omit<GalleryImage, 'id'>) => {
    const newImage = { ...image, id: Date.now().toString() };
    setGallery([newImage, ...gallery]);
  };

  const deleteGalleryImage = (id: string) => {
    setGallery(gallery.filter(g => g.id !== id));
  };

  // Events
  const addEvent = (event: Omit<Event, 'id'>) => {
    const newEvent = { ...event, id: Date.now().toString() };
    setEvents([newEvent, ...events]);
  };

  const updateEvent = (id: string, event: Partial<Event>) => {
    setEvents(events.map(e => e.id === id ? { ...e, ...event } : e));
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };

  // Sermons
  const addSermon = (sermon: Omit<Sermon, 'id'>) => {
    const newSermon = { ...sermon, id: Date.now().toString() };
    setSermons([newSermon, ...sermons]);
  };

  const updateSermon = (id: string, sermon: Partial<Sermon>) => {
    setSermons(sermons.map(s => s.id === id ? { ...s, ...sermon } : s));
  };

  const deleteSermon = (id: string) => {
    setSermons(sermons.filter(s => s.id !== id));
  };

  // Prayer Requests
  const markAsPrayed = (id: string) => {
    setPrayerRequests(prayerRequests.map(p => 
      p.id === id ? { ...p, status: 'prayed' as const } : p
    ));
  };

  // Contact Messages
  const markAsRead = (id: string) => {
    setContactMessages(contactMessages.map(m => 
      m.id === id ? { ...m, isRead: true } : m
    ));
  };

  // Settings
  const updateSettings = (newSettings: Partial<ChurchSettings>) => {
    setSettings({ ...settings, ...newSettings });
  };

  return (
    <AdminContext.Provider value={{
      donations,
      addDonation,
      blogs,
      addBlog,
      updateBlog,
      deleteBlog,
      gallery,
      addGalleryImage,
      deleteGalleryImage,
      events,
      addEvent,
      updateEvent,
      deleteEvent,
      sermons,
      addSermon,
      updateSermon,
      deleteSermon,
      prayerRequests,
      markAsPrayed,
      contactMessages,
      markAsRead,
      settings,
      updateSettings,
    }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
