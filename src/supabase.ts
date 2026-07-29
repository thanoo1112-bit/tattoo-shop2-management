import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

// Check if we should use mock storage (when env vars are missing)
export const isSupabaseConfigured = SUPABASE_URL !== '' && SUPABASE_ANON_KEY !== '';

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export interface TattooSession {
  session_number: number;
  notes: string;
  photo_url?: string;
  date: string;
}

// Mock database using localStorage
export interface Booking {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  tattoo_style: string;
  placement: string;
  size_cm: number;
  preferred_date: string;
  preferred_time: string;
  status: 'pending' | 'approved' | 'completed' | 'cancelled';
  artist_notes?: string;
  medical_conditions?: string;
  image_url?: string;
  deposit_slip_url?: string;
  deposit_amount?: number;
  total_price?: number;
  is_deposit_verified?: boolean;
  sessions?: TattooSession[];
  created_at: string;
}

const STORAGE_KEY = '157_tattoo_bookings';

const getMockBookings = (): Booking[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    // Seed initial demo data
    const initial: Booking[] = [
      {
        id: '157-BK-8901',
        customer_name: 'สมชาย รักดี',
        customer_email: 'somchai@email.com',
        customer_phone: '0812345678',
        tattoo_style: 'Traditional Japanese (Irezumi)',
        placement: 'แขนขวา',
        size_cm: 20,
        preferred_date: '2026-08-01',
        preferred_time: '13:00',
        status: 'approved',
        artist_notes: 'เตรียมสีดำและสีแดงเงาเป็นพิเศษ ลงเงาหนา',
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: '157-BK-9102',
        customer_name: 'ไพลิน รุ่งเรือง',
        customer_email: 'pailin@email.com',
        customer_phone: '0898765432',
        tattoo_style: 'Minimalist Line Art',
        placement: 'ข้อมือซ้าย',
        size_cm: 5,
        preferred_date: '2026-08-03',
        preferred_time: '10:00',
        status: 'pending',
        created_at: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: '157-BK-2345',
        customer_name: 'ธนวิชญ์ สีทอง',
        customer_email: 'tanawit@email.com',
        customer_phone: '0855551234',
        tattoo_style: 'Cyberpunk Blackwork / Neo-Tribal',
        placement: 'คอ',
        size_cm: 15,
        preferred_date: '2026-08-05',
        preferred_time: '15:30',
        status: 'pending',
        created_at: new Date().toISOString(),
      }
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(data);
};

const saveMockBookings = (bookings: Booking[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
};

export const bookingService = {
  async getAll(): Promise<Booking[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error) return data as Booking[];
      console.error('Supabase query error, falling back to mock:', error);
    }
    return getMockBookings().sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async create(booking: Omit<Booking, 'id' | 'status' | 'created_at'>): Promise<Booking> {
    const newBooking: Booking = {
      ...booking,
      id: `157-BK-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('bookings')
        .insert([newBooking])
        .select()
        .single();
      if (!error) return data as Booking;
      console.error('Supabase insert error, falling back to mock:', error);
    }

    const current = getMockBookings();
    current.push(newBooking);
    saveMockBookings(current);
    return newBooking;
  },

  async updateStatus(id: string, status: Booking['status'], artist_notes?: string): Promise<Booking | null> {
    const updateData: Partial<Booking> = { status };
    if (artist_notes !== undefined) updateData.artist_notes = artist_notes;
    return bookingService.updateBooking(id, updateData);
  },

  async updateBooking(id: string, updates: Partial<Booking>): Promise<Booking | null> {
    if (supabase) {
      const { data, error } = await supabase
        .from('bookings')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (!error) return data as Booking;
      console.error('Supabase updateBooking error, falling back to mock:', error);
    }

    const current = getMockBookings();
    const index = current.findIndex(b => b.id === id);
    if (index !== -1) {
      current[index] = { ...current[index], ...updates };
      saveMockBookings(current);
      return current[index];
    }
    return null;
  },

  async getById(id: string): Promise<Booking | null> {
    if (supabase) {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', id)
        .single();
      if (!error) return data as Booking;
      console.error('Supabase fetch error, falling back to mock:', error);
    }
    const current = getMockBookings();
    return current.find(b => b.id.toLowerCase() === id.toLowerCase() || b.customer_email.toLowerCase() === id.toLowerCase()) || null;
  },

  async delete(id: string): Promise<boolean> {
    if (supabase) {
      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', id);
      if (!error) return true;
      console.error('Supabase delete error, falling back to mock:', error);
    }
    const current = getMockBookings();
    const filtered = current.filter(b => b.id !== id);
    saveMockBookings(filtered);
    return true;
  }
};
