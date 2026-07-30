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

export interface PortfolioItem {
  id: string;
  style: string;
  title: string;
  description: string;
  img: string;
  artist: string;
  placement: string;
  time: string;
  created_at?: string;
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
  reference_image_url?: string;
  placement_photo_url?: string;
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

const PORTFOLIO_STORAGE_KEY = '157_portfolio_items';

const getMockPortfolio = (): PortfolioItem[] => {
  const data = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
  if (!data) {
    // Seed initial demo portfolio data
    const initial: PortfolioItem[] = [
      {
        id: 'p1',
        style: 'Traditional Japanese (Irezumi)',
        title: 'Ryu & Sakura Full Sleeve',
        description: 'ลายมังกรพาดผ่านกิ่งซากุระ ลงสีสไตล์ญี่ปุ่นโบราณ คมชัดลึกและมีความหมายมงคล',
        img: 'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?q=80&w=800&auto=format&fit=crop',
        artist: 'ช่างสักประจำร้าน',
        placement: 'แขน (Arm)',
        time: '3 รอบ (Sessions)'
      },
      {
        id: 'p2',
        style: 'Cyberpunk Blackwork / Neo-Tribal',
        title: 'Geometric Neo-Tribal Chest Piece',
        description: 'ลายเส้นเรขาคณิตผสานความเป็นไซเบอร์พังก์ ลายทึบสีดำดุดันและสมมาตรอย่างเฉียบคม',
        img: 'https://images.pexels.com/photos/1453008/pexels-photo-1453008.jpeg?auto=compress&cs=tinysrgb&w=800',
        artist: 'ช่างสักประจำร้าน',
        placement: 'หน้าอก (Chest)',
        time: '2 รอบ (Sessions)'
      },
      {
        id: 'p3',
        style: 'Minimalist Line Art',
        title: 'Minimal Moon & Wave',
        description: 'ลายพระจันทร์และเกลียวคลื่นขนาดเล็ก ลายเส้นคมกริบสไตล์มินิมอลเรียบหรูดูแพง',
        img: 'https://images.pexels.com/photos/2065848/pexels-photo-2065848.jpeg?auto=compress&cs=tinysrgb&w=800',
        artist: 'ช่างสักประจำร้าน',
        placement: 'ข้อมือ (Wrist)',
        time: '1 รอบ (Sessions)'
      },
      {
        id: 'p4',
        style: 'Realism (เหมือนจริง)',
        title: 'Lion Portrait Back Piece',
        description: 'ภาพเหมือนหัวสิงโต ลงเงาละเอียดแสงเงาเสมือนจริง แสดงพลังและความน่าเกรงขาม',
        img: 'https://images.pexels.com/photos/955938/pexels-photo-955938.jpeg?auto=compress&cs=tinysrgb&w=800',
        artist: 'ช่างสักประจำร้าน',
        placement: 'แผ่นหลัง (Back)',
        time: '4 รอบ (Sessions)'
      },
      {
        id: 'p5',
        style: 'Chicano & Graywash',
        title: 'Chicano Hand Rose',
        description: 'ลายดอกกุหลาบหลังมือ ลงสีสไตล์เกรย์วอชเงาดำไล่เฉด สวยเข้มมีสไตล์เฉพาะตัว',
        img: 'https://images.pexels.com/photos/3120485/pexels-photo-3120485.jpeg?auto=compress&cs=tinysrgb&w=800',
        artist: 'ช่างสักประจำร้าน',
        placement: 'หลังมือ (Hand)',
        time: '1 รอบ (Sessions)'
      },
      {
        id: 'p6',
        style: 'Minimalist Line Art',
        title: 'Abstract Face Contour',
        description: 'ลายเส้นเดี่ยววาดโครงหน้าแนวนามธรรม เรียบหรู สะท้อนศิลปะที่เรียบง่ายแต่ลึกซึ้ง',
        img: 'https://images.pexels.com/photos/4123897/pexels-photo-4123897.jpeg?auto=compress&cs=tinysrgb&w=800',
        artist: 'ช่างสักประจำร้าน',
        placement: 'น่อง (Calf)',
        time: '1 รอบ (Sessions)'
      }
    ];
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(data);
};

const saveMockPortfolio = (items: PortfolioItem[]) => {
  localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(items));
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
  },

  async assessPrice(id: string, totalPrice: number, depositAmount: number): Promise<Booking | null> {
    return bookingService.updateBooking(id, { total_price: totalPrice, deposit_amount: depositAmount });
  },

  async updateSlip(id: string, slipUrl: string): Promise<Booking | null> {
    return bookingService.updateBooking(id, { deposit_slip_url: slipUrl });
  },

  async clearSlip(id: string): Promise<Booking | null> {
    // For mock, set to empty string
    return bookingService.updateBooking(id, { deposit_slip_url: '' });
  },

  async updateProgress(id: string, artistNotes: string, progressPhotoUrl?: string): Promise<Booking | null> {
    return bookingService.updateBooking(id, { artist_notes: artistNotes, reference_image_url: progressPhotoUrl });
  },

  async getPortfolioItems(): Promise<PortfolioItem[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('portfolio')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error) return data as PortfolioItem[];
      console.error('Supabase query portfolio error, falling back to mock:', error);
    }
    return getMockPortfolio();
  },

  async addPortfolioItem(item: Omit<PortfolioItem, 'id'>): Promise<PortfolioItem> {
    const newItem: PortfolioItem = {
      ...item,
      id: `p-${Math.floor(1000 + Math.random() * 9000)}`,
      created_at: new Date().toISOString()
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('portfolio')
        .insert([newItem])
        .select()
        .single();
      if (!error) return data as PortfolioItem;
      console.error('Supabase insert portfolio error, falling back to mock:', error);
    }

    const current = getMockPortfolio();
    current.push(newItem);
    saveMockPortfolio(current);
    return newItem;
  },

  async deletePortfolioItem(id: string): Promise<boolean> {
    if (supabase) {
      const { error } = await supabase
        .from('portfolio')
        .delete()
        .eq('id', id);
      if (!error) return true;
      console.error('Supabase delete portfolio error, falling back to mock:', error);
    }
    const current = getMockPortfolio();
    const filtered = current.filter(item => item.id !== id);
    saveMockPortfolio(filtered);
    return true;
  },

  async updatePortfolioItem(id: string, updates: Partial<PortfolioItem>): Promise<PortfolioItem | null> {
    if (supabase) {
      const { data, error } = await supabase
        .from('portfolio')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (!error) return data as PortfolioItem;
      console.error('Supabase update portfolio error, falling back to mock:', error);
    }

    const current = getMockPortfolio();
    const index = current.findIndex(item => item.id === id);
    if (index !== -1) {
      current[index] = { ...current[index], ...updates };
      saveMockPortfolio(current);
      return current[index];
    }
    return null;
  }
};
