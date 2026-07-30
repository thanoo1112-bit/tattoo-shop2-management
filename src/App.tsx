import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  User, 
  MapPin, 
  Scissors, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Clock3, 
  Sparkles, 
  LogIn, 
  LogOut, 
  Users, 
  Flame,
  Info,
  Sun,
  Moon,
  DollarSign,
  Layers,
  Shield
} from 'lucide-react';
import { bookingService, Booking, PortfolioItem, isSupabaseConfigured } from './supabase';
import confetti from 'canvas-confetti';

const compressImage = (file: File, maxWidth: number, maxHeight: number, quality: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        } else {
          resolve(event.target?.result as string);
        }
      };
      img.onerror = () => resolve(event.target?.result as string);
    };
    reader.onerror = (err) => reject(err);
  });
};

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'gallery' | 'booking' | 'tracker' | 'login' | 'dashboard'>('home');
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searchId, setSearchId] = useState('');
  const [trackedBooking, setTrackedBooking] = useState<Booking | null>(null);
  const [searchError, setSearchError] = useState('');
  
  // Customer Booking Form States
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tattooStyle, setTattooStyle] = useState('Minimalist Line Art');
  const [placement, setPlacement] = useState('แขน (Arm)');
  const [sizeCm, setSizeCm] = useState(10);
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('13:00');
  const [description, setDescription] = useState('');
  const [medicalConditions, setMedicalConditions] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [placementPhoto, setPlacementPhoto] = useState('');
  const [slipPreview, setSlipPreview] = useState('');
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [showConsultModal, setShowConsultModal] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [zoomedGalleryPhoto, setZoomedGalleryPhoto] = useState<any>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [selectedBookingDetails, setSelectedBookingDetails] = useState<Booking | null>(null);
  const [submittedBooking, setSubmittedBooking] = useState<Booking | null>(null);

  // QR / Slip Scanner Sim States
  const [isScanningSlip, setIsScanningSlip] = useState<boolean>(false);
  const [slipData, setSlipData] = useState<{ bank: string; date: string; amount: number; ref: string } | null>(null);

  // Auth States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Dashboard admin state
  const [dashSection, setDashSection] = useState<'bookings' | 'crm' | 'sessions' | 'payments' | 'aftercare'>('bookings');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [crmSearch, setCrmSearch] = useState('');
  const [calendarDate, setCalendarDate] = useState<Date>(new Date());

  // Bento Grid states
  const [selectedBentoBooking, setSelectedBentoBooking] = useState<Booking | null>(null);
  const [selectedQueueBooking, setSelectedQueueBooking] = useState<Booking | null>(null);
  const [selectedCalendarDateString, setSelectedCalendarDateString] = useState<string>(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  });
  const [privateNotes, setPrivateNotes] = useState<string[]>(() => {
    return JSON.parse(localStorage.getItem('157_private_notes') || '["#157-8921: Customer sensitive to certain inks. Needs special needle. Deposit cash.", "#157-8800: Rework, existing outline, bold style."]');
  });
  const [newPrivateNote, setNewPrivateNote] = useState('');
  const [blockedDates, setBlockedDates] = useState<string[]>(() => {
    return JSON.parse(localStorage.getItem('157_blocked_dates') || '[]');
  });

  // Artist Price Input States
  const [inputTotalPrice, setInputTotalPrice] = useState<number>(0);
  const [inputDepositAmount, setInputDepositAmount] = useState<number>(0);

  // Artist Session progress States
  const [sessionBookingId, setSessionBookingId] = useState<string | null>(null);
  const [sessionNotes, setSessionNotes] = useState('');

  // Tattoo Aftercare Guidelines State
  const [aftercareGuidelines, setAftercareGuidelines] = useState<string>(() => {
    return localStorage.getItem('157_aftercare_guidelines') || 
      '1. ห้ามให้แผลโดนน้ำโดยตรงในช่วง 24 ชั่วโมงแรก\n2. ทายาบำรุงรอยสักสม่ำเสมอหลังทำความสะอาดแผล\n3. หลีกเลี่ยงแสงแดดจัดและการเกา/แกะแผลสักเด็ดขาด';
  });

  // Dynamic Portfolio States
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [newPortfolioTitle, setNewPortfolioTitle] = useState('');
  const [newPortfolioStyle, setNewPortfolioStyle] = useState('Minimalist Line Art');
  const [newPortfolioPlacement, setNewPortfolioPlacement] = useState('แขน (Arm)');
  const [newPortfolioTime, setNewPortfolioTime] = useState('1 รอบ (Sessions)');
  const [newPortfolioDesc, setNewPortfolioDesc] = useState('');
  const [newPortfolioImage, setNewPortfolioImage] = useState('');
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);

  // Load bookings from DB/LocalStorage
  const loadAllBookings = async () => {
    try {
      const data = await bookingService.getAll();
      setBookings(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadAllPortfolio = async () => {
    try {
      const data = await bookingService.getPortfolioItems();
      setPortfolioItems(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadAllBookings();
    loadAllPortfolio();
  }, [activeTab]);

  // Handle Form Submission
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !customerPhone || !preferredDate) {
      alert('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
      return;
    }

    // Check if date is blocked by the artist
    const storedBlocked = JSON.parse(localStorage.getItem('157_blocked_dates') || '[]');
    if (storedBlocked.includes(preferredDate)) {
      alert('ขออภัย วันที่ท่านเลือกคิวของทางร้านเต็มหรือช่างงดรับงานในวันดังกล่าว กรุณาเลือกวันอื่นเพื่อทำการนัดหมาย');
      return;
    }

    try {
      const newBooking = await bookingService.create({
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        tattoo_style: tattooStyle,
        placement,
        size_cm: sizeCm,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        reference_image_url: imagePreview,
        placement_photo_url: placementPhoto,
        medical_conditions: medicalConditions,
        artist_notes: description ? `รายละเอียดจากลูกค้า: ${description}` : ''
      });
      setSubmittedBooking(newBooking);
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#e11d48', '#ffffff']
      });
      
      // Refresh list
      loadAllBookings();
      // Clear Form
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setDescription('');
      setMedicalConditions('');
      setImagePreview('');
      setPlacementPhoto('');
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง');
    }
  };

  // Handle image upload and base64 conversion with compression
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('รูปภาพอ้างอิงมีขนาดเกิน 10MB');
        return;
      }
      try {
        const compressedBase64 = await compressImage(file, 1200, 1200, 0.7);
        setImagePreview(compressedBase64);
      } catch (err) {
        alert('เกิดข้อผิดพลาดในการโหลดรูปภาพ');
      }
    }
  };

  // Handle deposit slip upload with compression and simulator
  const handleSlipChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('สลิปมัดจำมีขนาดเกิน 10MB');
        return;
      }
      try {
        const compressedBase64 = await compressImage(file, 1000, 1000, 0.7);
        setSlipPreview(compressedBase64);

        // Run simulated OCR Scanner
        setIsScanningSlip(true);
        setSlipData(null);
        setTimeout(() => {
          setIsScanningSlip(false);
          const mockBanks = ['KBANK', 'SCB', 'BANGKOK BANK', 'KRUNGSRI', 'TTB'];
          const randomBank = mockBanks[Math.floor(Math.random() * mockBanks.length)];
          const today = new Date().toLocaleDateString('th-TH');
          // Match expected deposit amount or random
          const expectedDeposit = trackedBooking?.deposit_amount || 1000;
          setSlipData({
            bank: randomBank,
            date: today,
            amount: expectedDeposit,
            ref: 'REF' + Math.floor(100000000 + Math.random() * 900000000)
          });
        }, 1500);
      } catch (err) {
        alert('เกิดข้อผิดพลาดในการประมวลผลสลิป');
      }
    }
  };

  // Handle Booking Lookup
  const handleTrackerSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    setTrackedBooking(null);
    if (!searchId.trim()) return;

    try {
      const res = await bookingService.getById(searchId.trim());
      if (res) {
        setTrackedBooking(res);
      } else {
        setSearchError('ไม่พบข้อมูลการจองด้วยรหัสคิวหรืออีเมลนี้');
      }
    } catch (err) {
      setSearchError('เกิดข้อผิดพลาดในระบบ');
    }
  };

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'artist157' && password === 'tattoo157') {
      setIsLoggedIn(true);
      setActiveTab('dashboard');
      setLoginError('');
    } else {
      setLoginError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }
  };

  // Update Status
  const updateStatus = async (id: string, newStatus: Booking['status']) => {
    try {
      const updated = await bookingService.updateStatus(id, newStatus);
      if (updated) {
        setBookings(prev => prev.map(b => b.id === id ? updated : b));
        if (trackedBooking && trackedBooking.id === id) {
          setTrackedBooking(updated);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Status badges helper
  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'pending':
        return <span className="badge badge-pending">รอตรวจสอบ</span>;
      case 'approved':
        return <span className="badge badge-approved">ยืนยันคิวแล้ว</span>;
      case 'completed':
        return <span className="badge badge-completed">สักเสร็จสิ้น</span>;
      case 'cancelled':
        return <span className="badge badge-cancelled">ยกเลิกคิว</span>;
    }
  };

  const formatThaiDate = (dateStr: string | undefined | null) => {
    if (!dateStr) return '-';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    const day = parseInt(parts[2]);
    const months = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    return `${day} ${months[month - 1] || ''} ${year + 543}`;
  };

  // Unique CRM customers
  const crmCustomers = Array.from(new Set(bookings.map(b => b.customer_email.toLowerCase())))
    .map(email => {
      const userBookings = bookings.filter(b => b.customer_email.toLowerCase() === email);
      const latest = userBookings[0];
      return {
        email,
        name: latest?.customer_name,
        phone: latest?.customer_phone,
        totalBookings: userBookings.length,
        completedBookings: userBookings.filter(b => b.status === 'completed').length,
        stylesUsed: Array.from(new Set(userBookings.map(b => b.tattoo_style)))
      };
    })
    .filter(c => {
      if (!crmSearch) return true;
      return c.name.toLowerCase().includes(crmSearch.toLowerCase()) || 
             c.email.toLowerCase().includes(crmSearch.toLowerCase()) ||
             c.phone.includes(crmSearch);
    });

  return (
    <div className={`theme-${themeMode}`} style={{ minHeight: '100vh', backgroundColor: 'var(--bg-main)', color: 'var(--text-primary)', transition: 'background-color 0.3s ease, color 0.3s ease' }}>
      {/* Navbar Header (Glassmorphic) - Hidden when on Dashboard view */}
      {activeTab !== 'dashboard' && (
        <nav className="navbar">
          <div className="nav-logo" onClick={() => setActiveTab('home')} style={{cursor: 'pointer'}}>
            <Flame size={28} style={{color: '#f59e0b'}} />
            157 <span>TATTOO</span>
          </div>
          <div className="nav-links">
            <a className={`nav-link ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>หน้าแรก</a>
            <a className={`nav-link ${activeTab === 'gallery' ? 'active' : ''}`} onClick={() => setActiveTab('gallery')}>ผลงานสัก</a>
            <a className={`nav-link ${activeTab === 'tracker' ? 'active' : ''}`} onClick={() => setActiveTab('tracker')}>ติดตามคิวสัก</a>
            <a className="nav-link nav-link-btn" onClick={() => { setSubmittedBooking(null); setActiveTab('booking'); }}>จองคิวออนไลน์</a>

            {/* Theme Toggle Button */}
            <button 
              onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')} 
              className="nav-link"
              style={{ background: 'none', border: '1px solid var(--border-color)', borderRadius: '0px', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0.4rem 0.6rem' }}
              title={themeMode === 'light' ? 'เปิดโหมดกลางคืน (Dark Mode)' : 'เปิดโหมดกลางวัน (Light Mode)'}
            >
              {themeMode === 'light' ? <Moon size={16} /> : <Sun size={16} style={{ color: '#f59e0b' }} />}
            </button>

            {isLoggedIn ? (
              <>
                <a className="nav-link" onClick={() => setActiveTab('dashboard')}>แดชบอร์ดช่าง</a>
                <button className="nav-link" onClick={() => { setIsLoggedIn(false); setActiveTab('home'); }} style={{background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer'}}><LogOut size={16} /> ออกจากระบบ</button>
              </>
            ) : (
              <a className={`nav-link ${activeTab === 'login' ? 'active' : ''}`} onClick={() => setActiveTab('login')} style={{display: 'flex', alignItems: 'center', gap: '4px'}}><LogIn size={16} /> ช่างสักล็อกอิน</a>
            )}
          </div>
        </nav>
      )}

      {/* Customer Homepage (Bento Grid) */}
      {activeTab === 'home' && (
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span style={{ color: '#f59e0b', fontSize: '0.9rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Premium Dark Modern Tattoo Studio</span>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '3.5rem', marginTop: '0.5rem', lineHeight: '1.1' }}>
              ARTISTRY IN INK.<br />CRAFTED FOR LIFE.
            </h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '1.2rem auto 0 auto', fontSize: '1.1rem' }}>
              รังสรรค์รอยสักเฉพาะตัวด้วยดีไซน์ที่ดุดันและใส่ใจทุกรายละเอียด โดยทีมช่างมากประสบการณ์ เพื่อผลงานพรีเมียมอันเป็นเอกลักษณ์บนตัวคุณ
            </p>
            <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn btn-gold" onClick={() => setActiveTab('booking')}>จองคิวสักทันที</button>
              <button className="btn btn-outline" onClick={() => setActiveTab('tracker')}>ตรวจสอบคิวของคุณ</button>
            </div>
          </div>

          <div className="bento-grid">
            <div className="bento-card large" onClick={() => { setGalleryFilter('All'); setActiveTab('gallery'); }}>
              <div className="bento-card-overlay"></div>
              <img 
                src="https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?q=80&w=1000&auto=format&fit=crop" 
                alt="Tattoo Portfolio" 
                className="bento-card-bg"
              />
              <div className="bento-card-content">
                <span className="bento-tag">Portfolio Collection</span>
                <h3 className="bento-title">ผลงานสักทั้งหมด</h3>
                <p className="bento-desc">ชมคลังภาพการออกแบบรอยสักจริงในหลากหลายสไตล์จากช่างสักฝีมือดีประจำร้าน</p>
              </div>
            </div>

            <div className="bento-card tall" onClick={() => setShowConsultModal(true)}>
              <div className="bento-card-overlay"></div>
              <img 
                src="https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=1000&auto=format&fit=crop" 
                alt="Tattoo Consultation" 
                className="bento-card-bg"
              />
              <div className="bento-card-content">
                <span className="bento-tag">Free Consultation</span>
                <h3 className="bento-title">ปรึกษางานสัก</h3>
                <p className="bento-desc">พูดคุยประเมินราคากับช่างสัก คุยไอเดียแนวทางออกแบบลายสักและขนาดที่ต้องการทางช่องทางออนไลน์</p>
              </div>
            </div>

            <div className="bento-card" onClick={() => { setActiveTab('booking'); setSubmittedBooking(null); }}>
              <div className="bento-card-content">
                <div style={{ background: 'rgba(245, 158, 11, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.2rem' }}>
                  <Calendar style={{ color: '#f59e0b' }} />
                </div>
                <h3 className="bento-title" style={{ fontSize: '1.3rem' }}>จองออนไลน์ 24 ชม.</h3>
                <p className="bento-desc">กรอกรายละเอียดเพื่อจองวันเวลาที่สะดวก พร้อมช่างสามารถเข้าตรวจสอบระบบคิวงานได้ทันที</p>
              </div>
            </div>

            <div className="bento-card" onClick={() => setShowSafetyModal(true)}>
              <div className="bento-card-content">
                <div style={{ background: 'rgba(245, 158, 11, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.2rem' }}>
                  <Shield style={{ color: '#f59e0b' }} />
                </div>
                <h3 className="bento-title" style={{ fontSize: '1.3rem' }}>สะอาด ปลอดภัย 100%</h3>
                <p className="bento-desc">อุปกรณ์และเข็มสักผ่านการฆ่าเชื้อด้วยระบบสเตอริไลซ์มาตรฐานโรงพยาบาล สบายใจไร้กังวล</p>
              </div>
            </div>

            <div className="bento-card wide" onClick={() => setShowStudioModal(true)}>
              <div className="bento-card-overlay"></div>
              <img 
                src="https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1000&auto=format&fit=crop" 
                alt="Studio Atmosphere" 
                className="bento-card-bg"
              />
              <div className="bento-card-content">
                <span className="bento-tag">Studio Experience</span>
                <h3 className="bento-title">Premium Private Studio</h3>
                <p className="bento-desc">บรรยากาศสตูดิโอแบบเป็นส่วนตัว สะอาด สะดวกสบาย ครบครันด้วยเครื่องดื่มและเสียงเพลงสำหรับชั่วโมงการลงเข็มอันผ่อนคลาย</p>
              </div>
            </div>

            <div className="bento-card wide" onClick={() => window.open('https://maps.google.com/?q=13.7563,100.5018', '_blank')}>
              <div className="bento-card-overlay"></div>
              <img 
                src="https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?q=80&w=1000&auto=format&fit=crop" 
                alt="Tattoo Equipment" 
                className="bento-card-bg"
              />
              <div className="bento-card-content">
                <span className="bento-tag">Location</span>
                <h3 className="bento-title" style={{ fontSize: '1.5rem' }}>ร้าน 157 TATTOO</h3>
                <p className="bento-desc" style={{ fontSize: '0.9rem' }}><MapPin size={14} style={{color: '#e11d48', marginRight: '4px', display: 'inline-block', verticalAlign: 'middle'}} /> ย่านใจกลางเมือง เดินทางง่าย ที่จอดรถสะดวกสบาย</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Customer Gallery Tab */}
      {activeTab === 'gallery' && (
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Tattoo Portfolio</span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '2.8rem', marginTop: '0.5rem' }}>แกลเลอรีผลงานสัก</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>รวมผลงานระดับพรีเมียมจากทีมช่างของ 157 TATTOO STUDIO เลือกแนวที่ต้องการเพื่อเริ่มจองคิว</p>
          </div>

          {/* Filter Categories */}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
            {['All', 'Minimalist Line Art', 'Traditional Japanese (Irezumi)', 'Cyberpunk Blackwork / Neo-Tribal', 'Realism (เหมือนจริง)', 'Chicano & Graywash'].map(category => (
              <button
                key={category}
                className={`btn ${galleryFilter === category ? 'btn-gold' : 'btn-outline'}`}
                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', fontFamily: 'var(--font-body)' }}
                onClick={() => setGalleryFilter(category)}
              >
                {category === 'All' ? 'ทั้งหมด' : category.split(' (')[0]}
              </button>
            ))}
          </div>

          {/* Gallery Portfolio Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
            {portfolioItems
              .filter(item => galleryFilter === 'All' || item.style === galleryFilter)
              .map(item => (
                <div
                  key={item.id}
                  className="bento-card"
                  style={{ minHeight: '350px', padding: 0 }}
                  onClick={() => setZoomedGalleryPhoto(item)}
                >
                  <div className="bento-card-overlay" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)' }}></div>
                  <img src={item.img} alt={item.title} className="bento-card-bg" style={{ filter: 'grayscale(0.2)' }} />
                  <div className="bento-card-content" style={{ padding: '1.5rem', color: '#fff' }}>
                    <span style={{ fontSize: '0.7rem', color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>{item.style}</span>
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', margin: '0.25rem 0 0.5rem 0' }}>{item.title}</h3>
                    <p style={{ fontSize: '0.8rem', color: '#ddd', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{item.description}</p>
                  </div>
                </div>
              ))}
          </div>

          {/* Zoomed Portfolio Item Modal */}
          {zoomedGalleryPhoto && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backdropFilter: 'blur(8px)' }} onClick={() => setZoomedGalleryPhoto(null)}>
              <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', maxWidth: '800px', width: '100%', padding: '2rem', position: 'relative', boxShadow: 'var(--shadow-flat)' }} onClick={e => e.stopPropagation()}>
                <button style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-primary)' }} onClick={() => setZoomedGalleryPhoto(null)}>✕</button>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }}>
                  <img src={zoomedGalleryPhoto.img} alt={zoomedGalleryPhoto.title} style={{ width: '100%', height: '400px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
                  
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', textAlign: 'left' }}>
                    <div>
                      <span style={{ color: '#f59e0b', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>{zoomedGalleryPhoto.style}</span>
                      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', margin: '0.5rem 0 1rem 0', color: 'var(--accent-color)' }}>{zoomedGalleryPhoto.title}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>{zoomedGalleryPhoto.description}</p>
                      
                      <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                        <div>📍 <strong>ตำแหน่งสัก:</strong> {zoomedGalleryPhoto.placement}</div>
                        <div>⏱️ <strong>เวลาที่ใช้:</strong> {zoomedGalleryPhoto.time}</div>
                        <div>👤 <strong>ช่างสัก:</strong> {zoomedGalleryPhoto.artist}</div>
                      </div>
                    </div>

                    <button 
                      className="btn btn-gold" 
                      style={{ width: '100%', marginTop: '2rem' }}
                      onClick={() => {
                        setTattooStyle(zoomedGalleryPhoto.style);
                        setActiveTab('booking');
                        setZoomedGalleryPhoto(null);
                        setSubmittedBooking(null);
                      }}
                    >
                      จองคิวด้วยสไตล์งานนี้
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Customer Booking Tab */}
      {activeTab === 'booking' && (
        <div className="container" style={{ maxWidth: '700px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Appointment Request</span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '2.5rem', marginTop: '0.5rem' }}>จองคิวสักออนไลน์</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>กรอกรายละเอียดที่ต้องการจองคิวสัก ช่างสักจะติดต่อกลับเพื่อยืนยันโดยเร็วที่สุด</p>
          </div>

          {submittedBooking ? (
            <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', borderRadius: '0px', padding: '2.5rem', textAlign: 'center', boxShadow: 'var(--shadow-flat)' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto', border: '1px solid var(--border-color)' }}>
                <CheckCircle2 size={36} style={{ color: '#10b981' }} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', marginBottom: '0.5rem' }}>ส่งข้อมูลการจองสำเร็จ!</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>ช่างสักได้รับข้อมูลคำขอจองคิวของคุณเรียบร้อยแล้ว</p>
              
              <div style={{ backgroundColor: 'var(--bg-darker)', border: 'var(--border-width) solid var(--border-color)', borderRadius: '0px', padding: '1.5rem', marginBottom: '2rem', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>รหัสตรวจสอบคิว (Booking ID):</span>
                  <span style={{ color: 'var(--accent-color)', fontWeight: 'bold', fontFamily: 'monospace', fontSize: '1.1rem' }}>{submittedBooking.id}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>ผู้จอง:</span>
                  <span>{submittedBooking.customer_name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>สไตล์:</span>
                  <span>{submittedBooking.tattoo_style}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>ตำแหน่ง / ขนาด:</span>
                  <span>{submittedBooking.placement} / ~{submittedBooking.size_cm} ซม.</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>วันเวลานัดหมาย:</span>
                  <span>{submittedBooking.preferred_date} เวลา {submittedBooking.preferred_time} น.</span>
                </div>
              </div>

              <blockquote style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', borderLeft: '3px solid var(--border-color)', paddingLeft: '1rem', textAlign: 'left', marginBottom: '2rem', fontStyle: 'italic' }}>
                *กรุณาบันทึกรหัสตรวจสอบคิวนี้เพื่อใช้ติดตามสถานะคิวสักของท่านทางแถบเมนูด้านบน
              </blockquote>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button className="btn btn-gold" onClick={() => { setSearchId(submittedBooking.id); handleTrackerSearch({ preventDefault: () => {} } as any); setActiveTab('tracker'); }}>ไปหน้าเช็คสถานะคิว</button>
                <button className="btn btn-outline" onClick={() => setSubmittedBooking(null)}>จองคิวใหม่อีกครั้ง</button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit} style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', borderRadius: '0px', padding: '2.5rem', boxShadow: 'var(--shadow-flat)' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '1.5rem', borderBottom: 'var(--border-width) solid var(--border-color)', paddingBottom: '0.75rem', color: 'var(--accent-color)', display: 'flex', alignItems: 'center', gap: '8px' }}><User size={18} /> ข้อมูลผู้ติดต่อ</h3>
              
              <div className="form-group">
                <label className="form-label">ชื่อ - นามสกุล *</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="ตัวอย่าง: นายธนพล ลายงาม"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  required 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">เบอร์โทรศัพท์มือถือ *</label>
                  <input 
                    type="tel" 
                    className="form-input" 
                    placeholder="ตัวอย่าง: 08XXXXXXXX"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">อีเมลสำหรับติดต่อ *</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="ตัวอย่าง: client@email.com"
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">โรคประจำตัวหรือยาประจำตัว (ถ้ามี)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="ตัวอย่าง: แพ้แอลกอฮอล์, โรคหัวใจ, แพ้โลหะ (หากไม่มี สามารถเว้นว่างไว้ได้)"
                  value={medicalConditions}
                  onChange={e => setMedicalConditions(e.target.value)}
                />
              </div>

              <h3 style={{ fontSize: '1.3rem', marginTop: '2.5rem', marginBottom: '1.5rem', borderBottom: 'var(--border-width) solid var(--border-color)', paddingBottom: '0.75rem', color: 'var(--accent-slate)', display: 'flex', alignItems: 'center', gap: '8px' }}><Scissors size={18} /> รายละเอียดงานสัก</h3>

              <div className="form-group">
                <label className="form-label">สไตล์รอยสักที่ต้องการ</label>
                <select className="form-select" value={tattooStyle} onChange={e => setTattooStyle(e.target.value)}>
                  <option>Minimalist Line Art</option>
                  <option>Traditional Japanese (Irezumi)</option>
                  <option>Cyberpunk Blackwork / Neo-Tribal</option>
                  <option>Realism (เหมือนจริง)</option>
                  <option>Chicano & Graywash</option>
                  <option>Custom (ออกแบบเฉพาะตัว)</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">ตำแหน่งบนเรือนร่าง</label>
                  <select className="form-select" value={placement} onChange={e => setPlacement(e.target.value)}>
                    <option>แขน (Arm)</option>
                    <option>ข้อมือ / ข้อเท้า (Wrist / Ankle)</option>
                    <option>แผ่นหลัง (Back)</option>
                    <option>หน้าอก / ซี่โครง (Chest / Ribs)</option>
                    <option>ต้นขา / น่อง (Thigh / Calf)</option>
                    <option>คอ / หลังใบหู (Neck / Behind Ear)</option>
                    <option>ตำแหน่งอื่น ๆ</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">ขนาดประมาณการ: {sizeCm} ซม.</label>
                  <input 
                    type="range" 
                    min="2" 
                    max="50" 
                    className="form-input" 
                    style={{ padding: '0.4rem' }}
                    value={sizeCm}
                    onChange={e => setSizeCm(parseInt(e.target.value))}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">วันที่ต้องการนัดหมาย *</label>
                  <input 
                    type="date" 
                    className="form-input" 
                    value={preferredDate}
                    onChange={e => setPreferredDate(e.target.value)}
                    min={(() => {
                      const today = new Date();
                      const yyyy = today.getFullYear();
                      const mm = String(today.getMonth() + 1).padStart(2, '0');
                      const dd = String(today.getDate()).padStart(2, '0');
                      return `${yyyy}-${mm}-${dd}`;
                    })()}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">เวลาที่สะดวก *</label>
                  <input 
                    type="time" 
                    className="form-input" 
                    value={preferredTime}
                    onChange={e => setPreferredTime(e.target.value)}
                    required 
                  />
                </div>
              </div>



              <div className="form-group">
                <label className="form-label">อัปโหลดภาพอ้างอิง/แบบร่าง (ขนาดไม่เกิน 10MB)</label>
                <input 
                  type="file" 
                  accept="image/*"
                  className="form-input" 
                  style={{ padding: '0.5rem' }}
                  onChange={handleImageChange}
                />
                {imagePreview && (
                  <div style={{ marginTop: '1rem', border: 'var(--border-width) solid var(--border-color)', padding: '0.5rem', display: 'inline-block', backgroundColor: 'var(--bg-card)' }}>
                    <img src={imagePreview} alt="Reference Preview" style={{ maxWidth: '150px', maxHeight: '150px', display: 'block' }} />
                    <button 
                      type="button" 
                      className="btn btn-outline" 
                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem', marginTop: '0.5rem', width: '100%' }}
                      onClick={() => setImagePreview('')}
                    >
                      ลบรูปภาพ
                    </button>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">อัปโหลดภาพถ่ายบริเวณผิวหนัง/สรีระที่จะสัก (เพื่อให้ช่างสักประเมินรูปร่างและขนาด - ขนาดไม่เกิน 10MB)</label>
                <input 
                  type="file" 
                  accept="image/*"
                  className="form-input" 
                  style={{ padding: '0.5rem' }}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 10 * 1024 * 1024) {
                        alert('รูปภาพมีขนาดเกิน 10MB');
                        return;
                      }
                      try {
                        const compressedBase64 = await compressImage(file, 1000, 1000, 0.7);
                        setPlacementPhoto(compressedBase64);
                      } catch (err) {
                        alert('เกิดข้อผิดพลาดในการโหลดรูปภาพ');
                      }
                    }
                  }}
                />
                {placementPhoto && (
                  <div style={{ marginTop: '1rem', border: 'var(--border-width) solid var(--border-color)', padding: '0.5rem', display: 'inline-block', backgroundColor: 'var(--bg-card)' }}>
                    <img src={placementPhoto} alt="Placement Spot Preview" style={{ maxWidth: '150px', maxHeight: '150px', display: 'block' }} />
                    <button 
                      type="button" 
                      className="btn btn-outline" 
                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem', marginTop: '0.5rem', width: '100%' }}
                      onClick={() => setPlacementPhoto('')}
                    >
                      ลบรูปภาพ
                    </button>
                  </div>
                )}
              </div>

              <div style={{ marginTop: '2.5rem' }}>
                <button type="submit" className="btn btn-gold" style={{ width: '100%' }}>ส่งคำขอจองคิวสัก</button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Booking Tracker View */}
      {activeTab === 'tracker' && (
        <div className="container" style={{ maxWidth: '600px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Check Status</span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '2.5rem', marginTop: '0.5rem' }}>ตรวจสอบสถานะการจองคิว</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>ป้อนรหัสคิวสัก (เช่น 157-BK-XXXX) หรืออีเมลเพื่อดูรายละเอียดคิว</p>
          </div>

          <form onSubmit={handleTrackerSearch} style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem' }}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="กรอกรหัสการจอง หรือ อีเมล"
              value={searchId}
              onChange={e => setSearchId(e.target.value)}
            />
            <button type="submit" className="btn btn-gold" style={{ whiteSpace: 'nowrap' }}><Search size={18} /> ตรวจสอบ</button>
          </form>

          {searchError && (
            <div style={{ backgroundColor: 'rgba(225, 29, 72, 0.1)', border: '1px solid rgba(225, 29, 72, 0.3)', borderRadius: '0px', padding: '1rem', color: '#e11d48', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={18} /> {searchError}
            </div>
          )}

          {trackedBooking && (
            <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', borderRadius: '0px', padding: '2rem', boxShadow: 'var(--shadow-flat)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: 'var(--border-width) solid var(--border-color)', paddingBottom: '1rem' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Booking ID</span>
                  <h4 style={{ color: 'var(--accent-color)', fontFamily: 'monospace', fontSize: '1.2rem', fontWeight: 'bold' }}>{trackedBooking.id}</h4>
                </div>
                <div>
                  {getStatusBadge(trackedBooking.status)}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>ผู้จอง:</span>
                  <span>{trackedBooking.customer_name}</span>
                </div>
                {trackedBooking.medical_conditions && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>โรคประจำตัว:</span>
                    <span style={{ color: '#e11d48', fontWeight: 'bold' }}>{trackedBooking.medical_conditions}</span>
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>สไตล์รอยสัก:</span>
                  <span>{trackedBooking.tattoo_style}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>ตำแหน่ง / ขนาด:</span>
                  <span>{trackedBooking.placement} / ประมาณ {trackedBooking.size_cm} ซม.</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>วัน-เวลาจอง:</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14} /> {trackedBooking.preferred_date} &nbsp; <Clock size={14} /> {trackedBooking.preferred_time} น.</span>
                </div>

                {/* Price assessed details */}
                {trackedBooking.total_price && trackedBooking.total_price > 0 ? (
                  <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '1rem 0', margin: '0.5rem 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>ราคาประเมินรวม:</span>
                      <strong style={{ color: 'var(--accent-color)', fontSize: '1.2rem' }}>฿{trackedBooking.total_price.toLocaleString()}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>เงินมัดจำที่ต้องชำระ (เพื่อยืนยันคิว):</span>
                      <strong style={{ color: '#f59e0b', fontSize: '1.2rem' }}>฿{trackedBooking.deposit_amount?.toLocaleString() || '1,000'}</strong>
                    </div>
                  </div>
                ) : null}

                {/* Reference image thumbnail */}
                {trackedBooking.reference_image_url && (
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>รูปภาพอ้างอิงที่อัปโหลด:</span>
                    <img src={trackedBooking.reference_image_url} alt="Reference" style={{ maxWidth: '200px', maxHeight: '200px', display: 'block', border: '1px solid var(--border-color)' }} />
                  </div>
                )}

                {/* Placement spot photo */}
                {trackedBooking.placement_photo_url && (
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>ภาพถ่ายบริเวณที่จะสัก (เพื่อประเมินสรีระ):</span>
                    <img src={trackedBooking.placement_photo_url} alt="Placement Area" style={{ maxWidth: '200px', maxHeight: '200px', display: 'block', border: '1px solid var(--border-color)' }} />
                  </div>
                )}
                
                {trackedBooking.artist_notes && (
                  <div style={{ backgroundColor: 'var(--bg-darker)', border: 'var(--border-width) solid var(--border-color)', borderRadius: '0px', padding: '1rem', marginTop: '0.5rem' }}>
                    <h5 style={{ color: 'var(--accent-color)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}><Info size={14} /> หมายเหตุจากช่างสัก:</h5>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>{trackedBooking.artist_notes}</p>
                  </div>
                )}

                {/* Client Deposit slip upload section */}
                {trackedBooking.status === 'pending' && trackedBooking.total_price && trackedBooking.total_price > 0 && !trackedBooking.deposit_slip_url && (
                  <div style={{ marginTop: '1.5rem', padding: '1.5rem', backgroundColor: 'var(--bg-darker)', border: '1px dashed var(--border-color)', textAlign: 'center' }}>
                    <h5 style={{ color: '#f59e0b', fontSize: '1rem', marginBottom: '0.75rem' }}>แนบสลิปโอนมัดจำเพื่อยืนยันวันนัดคิวสัก</h5>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.2rem' }}>โอนเงินจำนวน <strong>฿{trackedBooking.deposit_amount || 1000}</strong> เข้าบัญชี ธ.กสิกรไทย 157-X-XXXXX-X (ร้าน 157 Tattoo)</p>
                    
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="form-input" 
                      style={{ padding: '0.5rem', width: '100%', marginBottom: '1rem' }} 
                      onChange={handleSlipChange} 
                    />

                    {isScanningSlip && (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', margin: '1rem 0' }}>
                        <div className="spinner" style={{ width: '32px', height: '32px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#f59e0b', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>ระบบกำลังจำลองการสแกนความถูกต้องของสลิปโอนเงิน...</span>
                      </div>
                    )}

                    {slipData && (
                      <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1rem', marginBottom: '1rem', textAlign: 'left', fontSize: '0.85rem' }}>
                        <div style={{ color: '#10b981', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '0.5rem' }}>
                          <CheckCircle2 size={16} /> ตรวจสอบ e-Slip สำเร็จ (จำลอง)
                        </div>
                        <div>ธนาคารผู้โอน: {slipData.bank}</div>
                        <div>วันที่ทำรายการ: {slipData.date}</div>
                        <div>ยอดเงินโอนมัดจำ: ฿{slipData.amount} (ตรงตามยอด)</div>
                        <div>เลขที่อ้างอิง: {slipData.ref}</div>
                      </div>
                    )}

                    {slipPreview && (
                      <div style={{ marginBottom: '1.2rem' }}>
                        <img src={slipPreview} alt="Slip" style={{ maxWidth: '150px', border: '1px solid var(--border-color)' }} />
                      </div>
                    )}

                    <button 
                      className="btn btn-gold" 
                      style={{ width: '100%' }} 
                      disabled={!slipPreview || isScanningSlip}
                      onClick={async () => {
                        try {
                          const updated = await bookingService.updateSlip(trackedBooking.id, slipPreview);
                          if (updated) {
                            setTrackedBooking(updated);
                            setSlipPreview('');
                            setSlipData(null);
                            alert('ส่งหลักฐานสลิปโอนมัดจำเรียบร้อยแล้ว ช่างจะเข้าตรวจสอบระบบคิวและปรับปรุงสถานะคิวเป็นยืนยันเร็วๆ นี้');
                          }
                        } catch (err) {
                          alert('เกิดข้อผิดพลาดในการบันทึกสลิป');
                        }
                      }}
                    >
                      ส่งหลักฐานสลิปโอนเงินมัดจำ
                    </button>
                  </div>
                )}

                {/* If deposit slip submitted but status is still pending (Waiting for verification) */}
                {trackedBooking.status === 'pending' && trackedBooking.deposit_slip_url && (
                  <div style={{ marginTop: '1.5rem', padding: '1.5rem', backgroundColor: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)', textAlign: 'center' }}>
                    <h5 style={{ color: '#f59e0b', fontSize: '1rem', marginBottom: '0.5rem' }}>ระบบได้รับหลักฐานการโอนมัดจำของคุณแล้ว</h5>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>ช่างสักกำลังตรวจสอบสลิปการโอนเงิน คิวสักของคุณจะได้รับการยืนยันหลังจากตรวจสอบยอดเสร็จสมบูรณ์</p>
                  </div>
                )}

                {/* If booking is completed, show aftercare guidelines */}
                {trackedBooking.status === 'completed' && (
                  <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '1.5rem', paddingTop: '1.5rem' }}>
                    <h5 style={{ color: '#10b981', fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      🛡️ คู่มือการดูแลแผลหลังสัก (Aftercare Guidelines)
                    </h5>
                    <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1.2rem', whiteSpace: 'pre-wrap', fontSize: '0.9rem', lineHeight: '1.6', color: 'var(--text-primary)' }}>
                      {aftercareGuidelines}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Artist Login View */}
      {activeTab === 'login' && (
        <div className="container" style={{ maxWidth: '450px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ color: '#e11d48', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Shop Management Portal</span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '2.3rem', marginTop: '0.5rem' }}>เข้าสู่ระบบสำหรับช่างสัก</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>เข้าถึงระบบจัดการหลังร้าน 157 TATTOO</p>
          </div>

          <form onSubmit={handleLogin} style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', borderRadius: '0px', padding: '2.5rem', boxShadow: 'var(--shadow-flat)' }}>
            {loginError && (
              <div style={{ backgroundColor: 'rgba(225, 29, 72, 0.1)', border: '1px solid rgba(225, 29, 72, 0.3)', borderRadius: '0px', padding: '0.75rem', color: '#e11d48', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                {loginError}
              </div>
            )}
            
            <div className="form-group">
              <label className="form-label">Username</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="ชื่อผู้ใช้งานช่างสัก" 
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="รหัสผ่านเข้าหลังร้าน"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <div style={{ margin: '1rem 0', fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span>* Demo Credentials:</span>
              <span>- Username: <strong style={{color: 'var(--accent-color)'}}>artist157</strong></span>
              <span>- Password: <strong style={{color: 'var(--accent-color)'}}>tattoo157</strong></span>
            </div>

            <button type="submit" className="btn btn-crimson" style={{ width: '100%', marginTop: '1rem' }}><LogIn size={18} /> เข้าสู่ระบบ</button>
          </form>
        </div>
      )}

      {/* Artist Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="artist-dashboard-theme">
          <div className="dashboard-grid">
          {/* Sidebar */}
          <aside className="sidebar">
            <div className="nav-logo" style={{ fontSize: '1.4rem' }}>
              <Flame size={24} style={{color: '#f59e0b'}} />
              157 <span>DASH</span>
            </div>
            
            <div className="sidebar-menu">
              <button 
                className={`sidebar-btn ${dashSection === 'bookings' ? 'active' : ''}`}
                onClick={() => setDashSection('bookings')}
              >
                <Calendar size={18} />
                คิวจอง & ปฏิทิน
              </button>
              <button 
                className={`sidebar-btn ${dashSection === 'crm' ? 'active' : ''}`}
                onClick={() => setDashSection('crm')}
              >
                <Users size={18} />
                ฐานข้อมูลลูกค้า (CRM)
              </button>
              <button 
                className={`sidebar-btn ${dashSection === 'sessions' ? 'active' : ''}`}
                onClick={() => setDashSection('sessions')}
              >
                <Layers size={18} />
                ผลงาน & ความคืบหน้า
              </button>
              <button 
                className={`sidebar-btn ${dashSection === 'payments' ? 'active' : ''}`}
                onClick={() => setDashSection('payments')}
              >
                <DollarSign size={18} />
                การชำระเงิน & มัดจำ
              </button>
              <button 
                className={`sidebar-btn ${dashSection === 'aftercare' ? 'active' : ''}`}
                onClick={() => setDashSection('aftercare')}
              >
                <Shield size={18} />
                คู่มือการดูแลหลังสัก
              </button>
            </div>

            {/* Toggle Theme in Dashboard Sidebar Footer */}
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button 
                onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')} 
                className="sidebar-btn"
                style={{ color: 'var(--text-primary)', width: '100%' }}
              >
                {themeMode === 'light' ? <Moon size={18} /> : <Sun size={18} style={{ color: '#f59e0b' }} />}
                {themeMode === 'light' ? 'โหมดกลางคืน' : 'โหมดกลางวัน'}
              </button>
              <button 
                className="sidebar-btn" 
                style={{ color: '#e11d48', width: '100%' }}
                onClick={() => { setIsLoggedIn(false); setActiveTab('home'); }}
              >
                <LogOut size={18} />
                ออกจากระบบ
              </button>
            </div>
          </aside>

          {/* Dashboard Area */}
          <main className="dashboard-content">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>แผงควบคุมหลักช่างสัก</span>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 800 }}>
                  {dashSection === 'bookings' && 'ระบบจัดการคิวงานจอง'}
                  {dashSection === 'crm' && 'ทะเบียนประวัติข้อมูลลูกค้า'}
                  {dashSection === 'sessions' && 'บันทึกเซสชันรอยสัก & ความคืบหน้า'}
                  {dashSection === 'payments' && 'จัดการการชำระเงิน & ตรวจสอบมัดจำ'}
                  {dashSection === 'aftercare' && 'ตั้งค่าคู่มือการดูแลหลังสัก'}
                </h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.03)', padding: '0.5rem 1rem', border: 'var(--border-width) solid var(--border-color)' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: isSupabaseConfigured ? '#10b981' : '#f59e0b' }}></span>
                <span style={{ fontSize: '0.85rem' }}>
                  {isSupabaseConfigured ? 'Supabase Connected' : 'Local Storage Mode'}
                </span>
              </div>
            </header>

                                                                                    {/* Bookings Queue Panel - Bento Grid Layout */}
            {dashSection === 'bookings' && (
              <div className="bento-grid-container">
                {/* Stats Row */}
                <div className="bento-stats-grid">
                  <div className="bento-stat-card">
                    <div>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 'bold' }}>รอประเมินราคา</span>
                      <div className="bento-stat-num">
                        {bookings.filter(b => b.status === 'pending' && (!b.total_price || b.total_price === 0)).length}
                      </div>
                    </div>
                    <Clock3 size={24} style={{ color: '#f59e0b' }} />
                  </div>
                  <div className="bento-stat-card">
                    <div>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 'bold' }}>รอตรวจสลิป</span>
                      <div className="bento-stat-num" style={{ color: '#3b82f6' }}>
                        {bookings.filter(b => b.status === 'pending' && b.deposit_slip_url).length}
                      </div>
                    </div>
                    <Layers size={24} style={{ color: '#3b82f6' }} />
                  </div>
                  <div className="bento-stat-card">
                    <div>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 'bold' }}>คิวงานวันนี้</span>
                      <div className="bento-stat-num" style={{ color: '#10b981' }}>
                        {(() => {
                          const todayStr = (() => {
                            const today = new Date();
                            const yyyy = today.getFullYear();
                            const mm = String(today.getMonth() + 1).padStart(2, '0');
                            const dd = String(today.getDate()).padStart(2, '0');
                            return `${yyyy}-\ ${mm}-\ ${dd}`.replace(/\s/g, '');
                          })();
                          return bookings.filter(b => b.preferred_date === todayStr).length;
                        })()}
                      </div>
                    </div>
                    <CheckCircle2 size={24} style={{ color: '#10b981' }} />
                  </div>
                  <div className="bento-stat-card">
                    <div>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 'bold' }}>ยอดมัดจำเดือนนี้</span>
                      <div className="bento-stat-num" style={{ color: '#f59e0b' }}>
                        {(() => {
                          const today = new Date();
                          const currentMonth = today.getMonth() + 1;
                          const currentYear = today.getFullYear();
                          const sum = bookings
                            .filter(b => {
                              if (!b.preferred_date || (b.status !== 'approved' && b.status !== 'completed')) return false;
                              const parts = b.preferred_date.split('-');
                              return parseInt(parts[0]) === currentYear && parseInt(parts[1]) === currentMonth;
                            })
                            .reduce((acc, curr) => acc + (curr.deposit_amount || 0), 0);
                          return `฿${sum.toLocaleString()}`;
                        })()}
                      </div>
                    </div>
                    <Sparkles size={24} style={{ color: '#f59e0b' }} />
                  </div>
                </div>

                {/* Workspace Row (3 Columns) */}
                <div className="bento-workspace-row">
                  {/* Column 1: Pending Action Case */}
                  {(() => {
                    const activeBooking = selectedBentoBooking || bookings.find(b => b.status === 'pending' && (!b.total_price || b.total_price === 0));
                    
                    return (
                      <div className="bento-card active-glow" style={{ borderColor: '#e11d48' }}>
                        <div className="bento-card-title">
                          <Flame size={16} style={{ color: '#e11d48' }} />
                          รายการที่ต้องจัดการด่วน
                        </div>
                        {activeBooking ? (
                          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                            <div style={{ fontSize: '0.85rem', lineHeight: '1.6', color: 'var(--text-primary)' }}>
                              <div><strong>รหัสใบจอง:</strong> #{activeBooking.id}</div>
                              <div><strong>ลูกค้า:</strong> {activeBooking.customer_name}</div>
                              <div><strong>ตำแหน่งสัก:</strong> {activeBooking.placement} ({activeBooking.size_cm}x{activeBooking.size_cm} ซม.)</div>
                              <div><strong>วันที่จอง:</strong> {formatThaiDate(activeBooking.preferred_date)}</div>
                            </div>
                            
                            {/* Thumbnails Row */}
                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                              {activeBooking.reference_image_url ? (
                                <div style={{ flex: 1, textAlign: 'center' }}>
                                  <img 
                                    src={activeBooking.reference_image_url} 
                                    alt="Ref 1" 
                                    style={{ width: '100%', height: '80px', objectFit: 'cover', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                                    onClick={() => setZoomedImage(activeBooking.reference_image_url || null)}
                                  />
                                  <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>ภาพอ้างอิง 1</span>
                                </div>
                              ) : null}
                              {activeBooking.placement_photo_url ? (
                                <div style={{ flex: 1, textAlign: 'center' }}>
                                  <img 
                                    src={activeBooking.placement_photo_url} 
                                    alt="Ref 2" 
                                    style={{ width: '100%', height: '80px', objectFit: 'cover', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                                    onClick={() => setZoomedImage(activeBooking.placement_photo_url || null)}
                                  />
                                  <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>ภาพตำแหน่งสรีระ</span>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        ) : (
                          <div style={{ color: 'var(--text-secondary)', textAlign: 'center', margin: 'auto', fontSize: '0.85rem' }}>
                            ไม่มีงานค้างประเมินราคา
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Column 2: Action Panel */}
                  {(() => {
                    const activeBooking = selectedBentoBooking || bookings.find(b => b.status === 'pending' && (!b.total_price || b.total_price === 0));
                    
                    return (
                      <div className="bento-card">
                        <div className="bento-card-title">
                          <Sparkles size={16} style={{ color: 'var(--accent-color)' }} />
                          ประเมินส่งยอดมัดจำ
                        </div>
                        {activeBooking ? (
                          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                            <div>
                              <div className="bento-input-group">
                                <label className="bento-input-label">ราคาประเมินรวม (บาท)</label>
                                <input 
                                  type="number" 
                                  className="bento-input" 
                                  placeholder="ราคาประเมิน ฿" 
                                  value={inputTotalPrice || ''}
                                  onChange={e => setInputTotalPrice(parseInt(e.target.value) || 0)}
                                />
                              </div>
                              <div className="bento-input-group">
                                <label className="bento-input-label">มัดจำที่ต้องชำระ (บาท)</label>
                                <input 
                                  type="number" 
                                  className="bento-input" 
                                  placeholder="มัดจำ ฿" 
                                  value={inputDepositAmount}
                                  onChange={e => setInputDepositAmount(parseInt(e.target.value) || 0)}
                                />
                              </div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem', lineHeight: '1.4' }}>
                                <strong>บันทึก/โรคประจำตัว:</strong> {activeBooking.medical_conditions ? `⚠️ ${activeBooking.medical_conditions}` : 'ไม่มีประวัติ'}
                              </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                              <button 
                                className="btn btn-gold" 
                                style={{ width: '100%', fontSize: '0.8rem', padding: '0.5rem' }}
                                onClick={async () => {
                                  if (!inputTotalPrice || !inputDepositAmount) {
                                    alert('กรุณากรอกราคาและเงินมัดจำก่อนทำการบันทึก');
                                    return;
                                  }
                                  try {
                                    const updated = await bookingService.assessPrice(activeBooking.id, inputTotalPrice, inputDepositAmount);
                                    if (updated) {
                                      setBookings(prev => prev.map(item => item.id === activeBooking.id ? updated : item));
                                      setSelectedBentoBooking(null);
                                      setInputTotalPrice(0);
                                      setInputDepositAmount(1000);
                                      alert('ส่งยอดประเมินราคาคิวสักเรียบร้อยแล้ว คิวจะเปลี่ยนสถานะเป็นรอชำระมัดจำ');
                                    }
                                  } catch (err) {
                                    alert('เกิดข้อผิดพลาด');
                                  }
                                }}
                              >
                                ส่งยอดมัดจำชำระเงิน
                              </button>
                              <button 
                                className="btn btn-outline" 
                                style={{ width: '100%', fontSize: '0.8rem', padding: '0.5rem', color: '#e11d48', borderColor: 'rgba(225,29,72,0.2)' }}
                                onClick={() => updateStatus(activeBooking.id, 'cancelled')}
                              >
                                ปฏิเสธคิวจอง
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div style={{ color: 'var(--text-secondary)', textAlign: 'center', margin: 'auto', fontSize: '0.85rem' }}>
                            กรุณาเลือกคิวงานเพื่อส่งยอด
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Column 3: Calendar View */}
                  <div className="bento-card">
                    <div className="bento-card-title">
                      <Calendar size={16} />
                      มุมมองปฏิทิน
                    </div>
                    
                    {/* Monthly Navigator */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', fontSize: '0.8rem' }}>
                      <button 
                        type="button"
                        style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}
                        onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1))}
                      >
                        ◀
                      </button>
                      <span style={{ fontWeight: 'bold', color: 'var(--accent-color)' }}>
                        {(() => {
                          const monthStr = calendarDate.toLocaleDateString('th-TH', { month: 'long' });
                          const yearBE = calendarDate.getFullYear() + 543;
                          return `${monthStr} พ.ศ. ${yearBE}`;
                        })()}
                      </span>
                      <button 
                        type="button"
                        style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}
                        onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1))}
                      >
                        ▶
                      </button>
                    </div>

                    {/* Small Calendar Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', textAlign: 'center', fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                      {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(d => <div key={d}>{d}</div>)}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', fontSize: '0.7rem' }}>
                      {(() => {
                        const year = calendarDate.getFullYear();
                        const month = calendarDate.getMonth();
                        const firstDay = new Date(year, month, 1).getDay();
                        const totalDays = new Date(year, month + 1, 0).getDate();
                        const gridCells = [];
                        
                        for (let i = 0; i < firstDay; i++) {
                          gridCells.push(<div key={`empty-bento-${i}`} />);
                        }
                        
                        for (let day = 1; day <= totalDays; day++) {
                          const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                          const isSelected = selectedCalendarDateString === dateString;
                          const hasBookings = bookings.some(b => b.preferred_date === dateString);
                          const isBlocked = blockedDates.includes(dateString);
                          
                          gridCells.push(
                            <div 
                              key={`day-bento-${day}`}
                              onClick={() => setSelectedCalendarDateString(dateString)}
                              style={{
                                padding: '4px 2px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                border: isSelected ? '1px solid var(--accent-color)' : 'none',
                                backgroundColor: isSelected ? 'rgba(255,255,255,0.05)' : isBlocked ? 'rgba(225,29,72,0.1)' : 'transparent',
                                color: isBlocked ? '#e11d48' : isSelected ? 'var(--accent-color)' : 'var(--text-primary)',
                                position: 'relative'
                              }}
                            >
                              {day}
                              {hasBookings && !isBlocked ? (
                                <span style={{ position: 'absolute', bottom: '1px', left: '50%', transform: 'translateX(-50%)', width: '3px', height: '3px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
                              ) : null}
                            </div>
                          );
                        }
                        return gridCells;
                      })()}
                    </div>

                    {/* Schedule detail for selected date */}
                    <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '0.75rem', paddingTop: '0.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>
                          {(() => {
                            const d = new Date(selectedCalendarDateString);
                            if (isNaN(d.getTime())) return selectedCalendarDateString;
                            const day = d.getDate();
                            const month = d.toLocaleDateString('th-TH', { month: 'short' });
                            const year = d.getFullYear() + 543;
                            return `${day} ${month} ${year}`;
                          })()}
                        </span>
                        
                        {/* Block date toggle */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>บล็อกวันนี้</span>
                          <input 
                            type="checkbox" 
                            checked={blockedDates.includes(selectedCalendarDateString)}
                            onChange={(e) => {
                              const isChecked = e.target.checked;
                              let newBlocked = [...blockedDates];
                              if (isChecked) {
                                newBlocked.push(selectedCalendarDateString);
                              } else {
                                newBlocked = newBlocked.filter(d => d !== selectedCalendarDateString);
                              }
                              setBlockedDates(newBlocked);
                              localStorage.setItem('157_blocked_dates', JSON.stringify(newBlocked));
                            }}
                            style={{ width: '12px', height: '12px', cursor: 'pointer' }}
                          />
                        </div>
                      </div>

                      {/* Daily Bookings List */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', maxHeight: '75px', overflowY: 'auto', fontSize: '0.7rem' }}>
                        {(() => {
                          const daily = bookings.filter(b => b.preferred_date === selectedCalendarDateString);
                          if (daily.length === 0) {
                            return <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>ไม่มีคิวจองในวันนี้</div>;
                          }
                          return daily.map(b => (
                            <div 
                              key={b.id} 
                              onClick={() => { setSelectedBentoBooking(b); setSelectedQueueBooking(b); }}
                              style={{ 
                                padding: '2px 4px', 
                                backgroundColor: 'rgba(255,255,255,0.03)', 
                                cursor: 'pointer', 
                                borderLeft: `2.5px solid ${b.status === 'approved' ? '#10b981' : b.status === 'completed' ? '#3b82f6' : '#f59e0b'}`,
                                display: 'flex',
                                justifyContent: 'space-between'
                              }}
                            >
                              <span>{b.preferred_time} - {b.customer_name}</span>
                              <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>({b.placement})</span>
                            </div>
                          ));
                        })()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Bookings Queue & Management & Artist Private Notes */}
                <div className="bento-bottom-row">
                  {/* Left Column: Bookings Queue */}
                  <div className="bento-card" style={{ padding: '1rem' }}>
                    <div className="bento-card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Layers size={16} />
                        คิวงานและการจัดการ
                      </div>
                      
                      {/* Filter Badges inline style */}
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        {['all', 'pending', 'approved', 'completed'].map(status => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setFilterStatus(status)}
                            style={{
                              padding: '2px 6px',
                              fontSize: '0.65rem',
                              fontFamily: 'Space Grotesk',
                              backgroundColor: filterStatus === status ? 'var(--accent-color)' : 'transparent',
                              color: filterStatus === status ? (themeMode === 'light' ? '#fff' : '#000') : 'var(--text-secondary)',
                              border: '1px solid var(--border-color)',
                              cursor: 'pointer'
                            }}
                          >
                            {status === 'all' && 'ทั้งหมด'}
                            {status === 'pending' && 'รอประเมิน'}
                            {status === 'approved' && 'ยืนยันแล้ว'}
                            {status === 'completed' && 'เสร็จสิ้น'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Compact Table */}
                    <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-color)' }}>
                      <table className="admin-table" style={{ fontSize: '0.75rem' }}>
                        <thead>
                          <tr>
                            <th style={{ padding: '0.4rem' }}>รหัสคิว</th>
                            <th style={{ padding: '0.4rem' }}>ชื่อลูกค้า</th>
                            <th style={{ padding: '0.4rem' }}>ตำแหน่ง</th>
                            <th style={{ padding: '0.4rem' }}>วันที่นัดหมาย</th>
                            <th style={{ padding: '0.4rem' }}>สถานะ</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bookings
                            .filter(b => filterStatus === 'all' || b.status === filterStatus)
                            .map(b => (
                              <tr 
                                key={b.id} 
                                onClick={() => { setSelectedQueueBooking(selectedQueueBooking?.id === b.id ? null : b); setSelectedBentoBooking(b); }}
                                style={{ 
                                  cursor: 'pointer',
                                  backgroundColor: selectedQueueBooking?.id === b.id ? 'rgba(255,255,255,0.05)' : 'transparent'
                                }}
                              >
                                <td style={{ padding: '0.4rem', fontFamily: 'monospace' }}>#{b.id}</td>
                                <td style={{ padding: '0.4rem', fontWeight: 'bold' }}>{b.customer_name}</td>
                                <td style={{ padding: '0.4rem' }}>{b.placement}</td>
                                <td style={{ padding: '0.4rem' }}>{formatThaiDate(b.preferred_date)}</td>
                                <td style={{ padding: '0.4rem' }}>{getStatusBadge(b.status)}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Row Drawer Modal Detail */}
                    {selectedQueueBooking && (
                      <div className="bento-row-drawer" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '1rem', marginTop: '1rem', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-darker)' }}>
                        {/* Bookings Modal Detail Column */}
                        <div>
                          <div style={{ borderBottom: '1px solid var(--border-color)', fontWeight: 'bold', fontSize: '0.75rem', marginBottom: '0.4rem', paddingBottom: '0.2rem' }}>
                            รายละเอียดการจองคิว
                          </div>
                          <div style={{ fontSize: '0.7rem', lineHeight: '1.5' }}>
                            <strong>ข้อมูลติดต่อลูกค้า:</strong><br />
                            📞 {selectedQueueBooking.customer_phone}<br />
                            📧 {selectedQueueBooking.customer_email}<br />
                            <strong>รายละเอียดลายสัก:</strong><br />
                            {selectedQueueBooking.tattoo_style} / {selectedQueueBooking.size_cm} ซม.<br />
                            <strong>ราคาประเมิน:</strong> {selectedQueueBooking.total_price ? `฿${selectedQueueBooking.total_price}` : 'ยังไม่ประเมิน'}
                          </div>
                        </div>

                        {/* Slip Image Column */}
                        <div>
                          <div style={{ borderBottom: '1px solid var(--border-color)', fontWeight: 'bold', fontSize: '0.75rem', marginBottom: '0.4rem', paddingBottom: '0.2rem' }}>
                            หลักฐานการชำระเงิน
                          </div>
                          {selectedQueueBooking.deposit_slip_url ? (
                            <img 
                              src={selectedQueueBooking.deposit_slip_url} 
                              alt="slip" 
                              style={{ width: '100%', height: '80px', objectFit: 'contain', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                              onClick={() => setZoomedImage(selectedQueueBooking.deposit_slip_url || null)}
                            />
                          ) : (
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>ไม่มีการอัปโหลดสลิป</span>
                          )}
                        </div>

                        {/* Payments Slip Verification Actions Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.4rem' }}>
                          <div style={{ fontWeight: 'bold', fontSize: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.2rem', marginBottom: '0.2rem' }}>
                            ตรวจสลิปมัดจำ
                          </div>
                          {selectedQueueBooking.deposit_slip_url && selectedQueueBooking.status === 'pending' ? (
                            <>
                              <button 
                                type="button"
                                className="btn btn-gold" 
                                style={{ fontSize: '0.65rem', padding: '4px' }}
                                onClick={async () => {
                                  try {
                                    const updated = await bookingService.updateStatus(selectedQueueBooking.id, 'approved');
                                    if (updated) {
                                      setBookings(prev => prev.map(item => item.id === selectedQueueBooking.id ? updated : item));
                                      setSelectedQueueBooking(updated);
                                      alert('ยืนยันเงินมัดจำ คิวได้รับการเปลี่ยนเป็นยืนยันแล้ว (Approved)');
                                    }
                                  } catch (e) {
                                    alert('เกิดข้อผิดพลาด');
                                  }
                                }}
                              >
                                อนุมัติสลิป & ยืนยันคิวสัก
                              </button>
                              <button 
                                type="button"
                                className="btn btn-outline" 
                                style={{ fontSize: '0.65rem', padding: '4px', color: '#e11d48', borderColor: 'rgba(225,29,72,0.2)' }}
                                onClick={async () => {
                                  try {
                                    const updated = await bookingService.clearSlip(selectedQueueBooking.id);
                                    if (updated) {
                                      setBookings(prev => prev.map(item => item.id === selectedQueueBooking.id ? updated : item));
                                      setSelectedQueueBooking(updated);
                                      alert('ปฏิเสธยอดสลิปสำเร็จ คิวจะแสดงสถานะรออัปโหลดมัดจำใหม่');
                                    }
                                  } catch (e) {
                                    alert('เกิดข้อผิดพลาด');
                                  }
                                }}
                              >
                                สลิปไม่ถูกต้อง
                              </button>
                            </>
                          ) : (
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>ไม่มีความเคลื่อนไหวชำระเงิน</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Private Notes */}
                  <div className="bento-card" style={{ padding: '1rem' }}>
                    <div className="bento-card-title">
                      <Sparkles size={16} />
                      บันทึกส่วนตัวช่างสัก
                    </div>
                    
                    {/* Notes List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto', maxHeight: '160px', flex: 1, fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                      {privateNotes.map((note, index) => (
                        <div 
                          key={index} 
                          style={{ 
                            padding: '6px 8px', 
                            backgroundColor: 'rgba(255,255,255,0.03)', 
                            borderLeft: '3px solid var(--accent-color)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start'
                          }}
                        >
                          <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', flex: 1 }}>{note}</span>
                          <button 
                            type="button"
                            onClick={() => {
                              const newNotes = privateNotes.filter((_, i) => i !== index);
                              setPrivateNotes(newNotes);
                              localStorage.setItem('157_private_notes', JSON.stringify(newNotes));
                            }}
                            style={{ background: 'none', border: 'none', color: '#e11d48', cursor: 'pointer', fontSize: '0.8rem', paddingLeft: '4px' }}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add note field */}
                    <div style={{ display: 'flex', gap: '0.4rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                      <input 
                        type="text" 
                        className="bento-input" 
                        placeholder="เพิ่มบันทึกส่วนตัวช่างสัก..." 
                        style={{ flex: 1, padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                        value={newPrivateNote}
                        onChange={e => setNewPrivateNote(e.target.value)}
                      />
                      <button 
                        type="button"
                        className="btn btn-gold" 
                        style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                        onClick={() => {
                          if (!newPrivateNote.trim()) return;
                          const newNotes = [...privateNotes, newPrivateNote];
                          setPrivateNotes(newNotes);
                          localStorage.setItem('157_private_notes', JSON.stringify(newNotes));
                          setNewPrivateNote('');
                        }}
                      >
                        เพิ่ม
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CRM Customers Panel */}
            {dashSection === 'crm' && (
              <div>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', maxWidth: '400px' }}>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="ค้นหาชื่อลูกค้า, อีเมล หรือ เบอร์โทร..."
                    value={crmSearch}
                    onChange={e => setCrmSearch(e.target.value)}
                  />
                </div>

                <div className="table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ชื่อลูกค้า</th>
                        <th>ข้อมูลติดต่อ</th>
                        <th>จำนวนการจองคิวสัก</th>
                        <th>สไตล์ที่เคยสัก</th>
                      </tr>
                    </thead>
                    <tbody>
                      {crmCustomers.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                            ไม่พบประวัติลูกค้าในระบบ
                          </td>
                        </tr>
                      ) : (
                        crmCustomers.map((c, i) => (
                          <tr key={i}>
                            <td style={{ fontWeight: '600', color: 'var(--accent-color)' }}>{c.name}</td>
                            <td>
                              <div style={{ fontSize: '0.9rem' }}>{c.phone}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{c.email}</div>
                            </td>
                            <td>
                              <div style={{ fontSize: '0.95rem' }}>
                                ทั้งหมด: <strong>{c.totalBookings} ครั้ง</strong>
                              </div>
                              <div style={{ fontSize: '0.8rem', color: '#10b981' }}>
                                ชิ้นงานสำเร็จ: {c.completedBookings} ครั้ง
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                                {c.stylesUsed.map((style, idx) => (
                                  <span key={idx} style={{ fontSize: '0.75rem', backgroundColor: 'rgba(255,255,255,0.05)', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>{style}</span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

                                                            {/* Session Progress Panel */}
            {dashSection === 'sessions' && (
              <div className="bento-grid-container">
                {/* Upper Section: 2-Column Portfolio Manager */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1.25rem' }}>
                  
                  {/* Left Column: Form Card */}
                  <div className="bento-card active-glow">
                    <div className="bento-card-title">
                      <Sparkles size={16} style={{ color: 'var(--accent-color)' }} />
                      {editingPortfolioId ? 'แก้ไขข้อมูลผลงานสัก' : 'อัปโหลดผลงานสักลงคลัง'}
                    </div>

                    <form 
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!newPortfolioTitle || !newPortfolioImage) {
                          alert('กรุณากรอกชื่อผลงานและอัปโหลดรูปภาพผลงาน');
                          return;
                        }
                        try {
                          if (editingPortfolioId) {
                            const updatedItem = await bookingService.updatePortfolioItem(editingPortfolioId, {
                              title: newPortfolioTitle,
                              style: newPortfolioStyle,
                              placement: newPortfolioPlacement,
                              time: newPortfolioTime,
                              description: newPortfolioDesc,
                              img: newPortfolioImage,
                              artist: 'artist157'
                            });
                            if (updatedItem) {
                              setPortfolioItems(prev => prev.map(p => p.id === editingPortfolioId ? updatedItem : p));
                              setEditingPortfolioId(null);
                              setNewPortfolioTitle('');
                              setNewPortfolioDesc('');
                              setNewPortfolioImage('');
                              alert('อัปเดตข้อมูลผลงานสำเร็จ');
                            }
                          } else {
                            const newItem = await bookingService.addPortfolioItem({
                              title: newPortfolioTitle,
                              style: newPortfolioStyle,
                              placement: newPortfolioPlacement,
                              time: newPortfolioTime,
                              description: newPortfolioDesc,
                              img: newPortfolioImage,
                              artist: 'artist157'
                            });
                            if (newItem) {
                              setPortfolioItems(prev => [...prev, newItem]);
                              setNewPortfolioTitle('');
                              setNewPortfolioDesc('');
                              setNewPortfolioImage('');
                              alert('เพิ่มผลงานลงคลังแกลเลอรีสำเร็จ');
                            }
                          }
                        } catch (err) {
                          alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
                        }
                      }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', height: '100%', justifyContent: 'space-between' }}
                    >
                      <div>
                        <div className="bento-input-group">
                          <label className="bento-input-label">ชื่อผลงานลายสัก</label>
                          <input 
                            type="text" 
                            className="bento-input" 
                            placeholder="ระบุชื่อผลงาน..."
                            value={newPortfolioTitle}
                            onChange={e => setNewPortfolioTitle(e.target.value)}
                          />
                        </div>

                        <div className="bento-input-group">
                          <label className="bento-input-label">สไตล์ลายสัก</label>
                          <select 
                            className="bento-input" 
                            value={newPortfolioStyle} 
                            onChange={e => setNewPortfolioStyle(e.target.value)}
                          >
                            <option value="Minimalist Line Art">Minimalist Line Art</option>
                            <option value="Black and Grey Realism">Black and Grey Realism</option>
                            <option value="Cyberpunk Gothic">Cyberpunk Gothic</option>
                            <option value="Traditional Thai">Traditional Thai</option>
                            <option value="Minimal Luxury">Minimal Luxury</option>
                          </select>
                        </div>

                        <div className="bento-input-group">
                          <label className="bento-input-label">ตำแหน่งที่สัก</label>
                          <input 
                            type="text" 
                            className="bento-input" 
                            placeholder="เช่น แขน, ขา, หน้าอก..."
                            value={newPortfolioPlacement}
                            onChange={e => setNewPortfolioPlacement(e.target.value)}
                          />
                        </div>

                        <div className="bento-input-group">
                          <label className="bento-input-label">จำนวนรอบที่สัก (Sessions)</label>
                          <input 
                            type="text" 
                            className="bento-input" 
                            placeholder="เช่น 1 รอบ (Session)"
                            value={newPortfolioTime}
                            onChange={e => setNewPortfolioTime(e.target.value)}
                          />
                        </div>

                        <div className="bento-input-group">
                          <label className="bento-input-label">คำอธิบายเพิ่มเติม</label>
                          <textarea 
                            className="bento-input" 
                            rows={2} 
                            placeholder="อธิบายลายสัก..."
                            value={newPortfolioDesc}
                            onChange={e => setNewPortfolioDesc(e.target.value)}
                          />
                        </div>

                        {/* Drag and Drop Zone style */}
                        <div className="bento-input-group" style={{ marginTop: '0.25rem' }}>
                          <label className="bento-input-label">รูปภาพผลงาน</label>
                          <div 
                            style={{ 
                              border: '1.5px dashed var(--border-color)', 
                              backgroundColor: 'var(--bg-main)', 
                              padding: '1rem', 
                              textAlign: 'center', 
                              cursor: 'pointer',
                              position: 'relative',
                              outline: '1px solid rgba(217, 119, 6, 0.2)'
                            }}
                            onClick={() => document.getElementById('portfolio-file-upload')?.click()}
                          >
                            {newPortfolioImage ? (
                              <img 
                                src={newPortfolioImage} 
                                alt="Preview" 
                                style={{ maxHeight: '90px', maxWidth: '100%', objectFit: 'contain' }} 
                              />
                            ) : (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                📁 คลิกเพื่ออัปโหลดรูปภาพผลงาน
                              </div>
                            )}
                            <input 
                              id="portfolio-file-upload"
                              type="file" 
                              accept="image/*" 
                              style={{ display: 'none' }}
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  if (file.size > 10 * 1024 * 1024) {
                                    alert('รูปภาพมีขนาดเกิน 10MB');
                                    return;
                                  }
                                  try {
                                    const compressedBase64 = await compressImage(file, 1200, 1200, 0.7);
                                    setNewPortfolioImage(compressedBase64);
                                  } catch (err) {
                                    alert('เกิดข้อผิดพลาดในการโหลดรูปภาพ');
                                  }
                                }
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                        <button 
                          type="submit" 
                          className="btn btn-gold" 
                          style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }}
                        >
                          {editingPortfolioId ? 'บันทึกการแก้ไข' : 'บันทึกผลงานลงคลัง'}
                        </button>
                        {editingPortfolioId && (
                          <button 
                            type="button" 
                            className="btn btn-outline" 
                            style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }}
                            onClick={() => {
                              setEditingPortfolioId(null);
                              setNewPortfolioTitle('');
                              setNewPortfolioDesc('');
                              setNewPortfolioImage('');
                            }}
                          >
                            ยกเลิก
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  {/* Right Column: Portfolio Showcase Grid */}
                  <div className="bento-card">
                    <div className="bento-card-title">
                      <Layers size={16} />
                      คลังผลงานแกลเลอรีปัจจุบัน ({portfolioItems.length} รายการ)
                    </div>

                    <div 
                      style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(2, 1fr)', 
                        gap: '0.75rem', 
                        overflowY: 'auto', 
                        maxHeight: '400px',
                        paddingRight: '4px'
                      }}
                    >
                      {portfolioItems.length === 0 ? (
                        <div style={{ gridColumn: 'span 2', textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem', fontSize: '0.85rem' }}>
                          ไม่มีผลงานสักในระบบขณะนี้
                        </div>
                      ) : (
                        portfolioItems.map(item => (
                          <div 
                            key={item.id} 
                            style={{ 
                              backgroundColor: 'var(--bg-main)', 
                              border: '1px solid var(--border-color)', 
                              padding: '0.6rem',
                              display: 'flex', 
                              flexDirection: 'column', 
                              justifyContent: 'space-between',
                              boxShadow: 'var(--shadow-flat)'
                            }}
                          >
                            <img 
                              src={item.img} 
                              alt={item.title} 
                              style={{ width: '100%', height: '110px', objectFit: 'cover', border: '1px solid var(--border-color)', cursor: 'pointer', marginBottom: '0.4rem' }}
                              onClick={() => setZoomedImage(item.img)}
                            />
                            <div>
                              <div style={{ fontWeight: 'bold', fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {item.title}
                              </div>
                              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                                {item.style} / {item.placement}
                              </div>
                              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                                {item.time}
                              </div>
                            </div>
                            
                            <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.5rem' }}>
                              <button 
                                className="btn btn-outline" 
                                style={{ flex: 1, padding: '2px 4px', fontSize: '0.65rem' }}
                                onClick={() => {
                                  setEditingPortfolioId(item.id);
                                  setNewPortfolioTitle(item.title);
                                  setNewPortfolioStyle(item.style);
                                  setNewPortfolioPlacement(item.placement);
                                  setNewPortfolioTime(item.time);
                                  setNewPortfolioDesc(item.description || '');
                                  setNewPortfolioImage(item.img);
                                }}
                              >
                                แก้ไข
                              </button>
                              <button 
                                className="btn btn-outline" 
                                style={{ flex: 1, padding: '2px 4px', fontSize: '0.65rem', color: '#e11d48', borderColor: 'rgba(225,29,72,0.2)' }}
                                onClick={async () => {
                                  if (confirm('คุณต้องการลบผลงานนี้ออกจากคลังหรือไม่?')) {
                                    try {
                                      const success = await bookingService.deletePortfolioItem(item.id);
                                      if (success) {
                                        setPortfolioItems(prev => prev.filter(p => p.id !== item.id));
                                        if (editingPortfolioId === item.id) {
                                          setEditingPortfolioId(null);
                                          setNewPortfolioTitle('');
                                          setNewPortfolioDesc('');
                                          setNewPortfolioImage('');
                                        }
                                        alert('ลบผลงานเรียบร้อยแล้ว');
                                      }
                                    } catch (e) {
                                      alert('เกิดข้อผิดพลาดในการลบ');
                                    }
                                  }
                                }}
                              >
                                ลบ
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Section: Tattoo Session Progress Logs */}
                <div className="bento-card" style={{ marginTop: '0.5rem' }}>
                  <div className="bento-card-title">
                    <Clock size={16} />
                    บันทึกความคืบหน้าการลงเข็มคิวลูกค้า
                  </div>
                  
                  <div 
                    style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(3, 1fr)', 
                      gap: '1rem', 
                      maxHeight: '220px', 
                      overflowY: 'auto' 
                    }}
                  >
                    {bookings.filter(b => b.status === 'approved' || b.status === 'completed').length === 0 ? (
                      <div style={{ gridColumn: 'span 3', padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        ไม่มีคิวงานสักที่อนุมัติแล้วในขณะนี้
                      </div>
                    ) : (
                      bookings.filter(b => b.status === 'approved' || b.status === 'completed').map(b => (
                        <div 
                          key={b.id} 
                          style={{ 
                            backgroundColor: 'var(--bg-main)', 
                            border: '1px solid var(--border-color)', 
                            padding: '0.75rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            boxShadow: 'var(--shadow-flat)'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem', marginBottom: '0.4rem' }}>
                              <span style={{ fontWeight: 'bold', fontSize: '0.75rem', color: 'var(--accent-color)' }}>{b.customer_name}</span>
                              <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>#{b.id}</span>
                            </div>
                            <div style={{ fontSize: '0.7rem', lineHeight: '1.4' }}>
                              <div><strong>สไตล์สัก:</strong> {b.tattoo_style} / {b.placement}</div>
                              <div style={{ marginTop: '0.25rem', color: 'var(--text-secondary)', maxHeight: '45px', overflowY: 'auto', border: '1px solid var(--border-color)', padding: '2px' }}>
                                <strong>ความคืบหน้า:</strong><br />
                                <span style={{ color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>{b.artist_notes || 'ไม่มีบันทึก'}</span>
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.4rem' }}>
                            <input 
                              type="text" 
                              className="bento-input" 
                              placeholder="โน้ตรอบล่าสุด..."
                              style={{ padding: '0.25rem', fontSize: '0.7rem' }}
                              value={b.id === sessionBookingId ? sessionNotes : ''}
                              onChange={e => {
                                setSessionBookingId(b.id);
                                setSessionNotes(e.target.value);
                              }}
                            />
                            <button 
                              className="btn btn-gold" 
                              style={{ padding: '3px', fontSize: '0.7rem' }}
                              onClick={async () => {
                                if (b.id !== sessionBookingId || !sessionNotes.trim()) {
                                  alert('กรุณาระบุข้อมูลความคืบหน้าในช่องโน้ตรอบล่าสุดของคิวนี้ก่อนบันทึก');
                                  return;
                                }
                                try {
                                  const updatedNotes = b.artist_notes 
                                    ? `${b.artist_notes}\n[อัปเดต: ${new Date().toLocaleDateString('th-TH')}]: ${sessionNotes}` 
                                    : `[อัปเดต: ${new Date().toLocaleDateString('th-TH')}]: ${sessionNotes}`;
                                  const updated = await bookingService.updateProgress(b.id, updatedNotes, b.reference_image_url || '');
                                  if (updated) {
                                    setBookings(prev => prev.map(item => item.id === b.id ? updated : item));
                                    setSessionNotes('');
                                    setSessionBookingId(null);
                                    alert('บันทึกความคืบหน้าของเซสชันสำเร็จ');
                                  }
                                } catch (err) {
                                  alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
                                }
                              }}
                            >
                              บันทึกความคืบหน้า
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}{dashSection === 'payments' && (
              <div>
                <h4 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: 'var(--accent-color)' }}>ตรวจสอบหลักฐานสลิปเงินมัดจำของลูกค้า</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
                  {bookings.filter(b => b.deposit_slip_url).length === 0 ? (
                    <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', width: '100%' }}>
                      ไม่มีการส่งหลักฐานสลิปโอนมัดจำในขณะนี้
                    </div>
                  ) : (
                    bookings.filter(b => b.deposit_slip_url).map(b => (
                      <div key={b.id} style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                          <div>
                            <span style={{ fontWeight: 'bold' }}>{b.customer_name}</span>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{b.customer_phone}</div>
                          </div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--accent-color)', fontFamily: 'monospace' }}>{b.id}</span>
                        </div>
                        <div style={{ fontSize: '0.85rem' }}>
                          <div>สไตล์สัก: {b.tattoo_style}</div>
                          <div>ราคาประเมินรวม: ฿{b.total_price?.toLocaleString()}</div>
                          <div style={{ color: '#f59e0b', fontWeight: 'bold', marginTop: '4px' }}>ยอดมัดจำที่ต้องชำระ: ฿{b.deposit_amount?.toLocaleString() || '1,000'}</div>
                        </div>

                        {/* Display uploaded e-Slip */}
                        <div>
                          <span style={{ fontSize: '0.85rem', display: 'block', marginBottom: '0.5rem' }}>รูปภาพสลิปโอนเงิน:</span>
                          <img 
                            src={b.deposit_slip_url} 
                            alt="e-Slip Proof" 
                            style={{ width: '100%', maxHeight: '300px', objectFit: 'contain', border: '1px solid var(--border-color)' }} 
                          />
                        </div>

                        {/* Actions for slip verification */}
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button 
                            className="btn btn-gold" 
                            style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }}
                            onClick={async () => {
                              try {
                                const updated = await bookingService.updateStatus(b.id, 'approved');
                                if (updated) {
                                  setBookings(prev => prev.map(item => item.id === b.id ? updated : item));
                                  alert('ยืนยันยอดเงินมัดจำเรียบร้อยแล้ว คิวได้รับการเปลี่ยนสถานะเป็นยืนยันแล้ว (Approved)');
                                }
                              } catch (err) {
                                alert('เกิดข้อผิดพลาดในการตรวจสอบ');
                              }
                            }}
                          >
                            อนุมัติยอดมัดจำ
                          </button>
                          <button 
                            className="btn btn-outline" 
                            style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem', color: '#e11d48', borderColor: 'rgba(225, 29, 72, 0.2)' }}
                            onClick={async () => {
                              try {
                                // Clear slip and keep pending
                                const updated = await bookingService.clearSlip(b.id);
                                if (updated) {
                                  setBookings(prev => prev.map(item => item.id === b.id ? updated : item));
                                  alert('ปฏิเสธหลักฐานสลิปเรียบร้อยแล้ว คิวจะกลับไปสถานะรอสลิปโอนเงิน');
                                }
                              } catch (err) {
                                alert('เกิดข้อผิดพลาด');
                              }
                            }}
                          >
                            ปฏิเสธสลิป
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Aftercare Guidelines Editor Panel */}
            {dashSection === 'aftercare' && (
              <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', padding: '2.5rem', maxWidth: '800px' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--accent-color)', fontSize: '1.4rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  แก้ไขคู่มือการดูแลหลังสัก (Tattoo Aftercare Guidelines)
                </h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                  ข้อความคำแนะนำด้านล่างนี้จะแสดงบนหน้าเช็คสถานะคิวของลูกค้าโดยอัตโนมัติ เมื่อคิวสักเปลี่ยนสถานะเป็น "สักเสร็จสิ้น" (Completed) เพื่อช่วยแนะนำดูแลรักษาแผลหลังสัก
                </p>

                <div className="form-group">
                  <label className="form-label">คำแนะนำการดูแลแผลหลังสัก</label>
                  <textarea 
                    rows={8} 
                    className="form-textarea" 
                    value={aftercareGuidelines}
                    onChange={e => setAftercareGuidelines(e.target.value)}
                    placeholder="เขียนข้อความคำแนะนำดูแลแผล..."
                  />
                </div>

                <button 
                  className="btn btn-gold" 
                  style={{ width: '100%', marginTop: '1rem' }}
                  onClick={() => {
                    localStorage.setItem('157_aftercare_guidelines', aftercareGuidelines);
                    alert('บันทึกคู่มือดูแลรักษาหลังสักเรียบร้อยแล้ว ข้อมูลจะอัปเดตไปแสดงผลที่ลูกค้าทันที');
                  }}
                >
                  บันทึกคู่มือหลังสัก
                </button>
              </div>
            )}
          </main>
        </div>
        </div>
      )}

      {/* Safety Standards Modal */}
      {showSafetyModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backdropFilter: 'blur(8px)' }} onClick={() => setShowSafetyModal(false)}>
          <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', maxWidth: '550px', width: '100%', padding: '2.5rem', position: 'relative', boxShadow: 'var(--shadow-flat)' }} onClick={e => e.stopPropagation()}>
            <button style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-primary)' }} onClick={() => setShowSafetyModal(false)}>✕</button>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', color: 'var(--accent-color)', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>🛡️ มาตรฐานความปลอดภัย 100%</h3>
            <ul style={{ paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', lineHeight: '1.6', fontSize: '0.95rem' }}>
              <li><strong>เข็มและอุปกรณ์สัมผัสผิวหนัง:</strong> เปลี่ยนใหม่ 100% สำหรับลูกค้าทุกคน แกะกล่องใหม่ให้เห็นต่อหน้าก่อนเริ่มงานสักทุกครั้ง</li>
              <li><strong>เครื่องมือหลัก (Tattoo Machine & Grips):</strong> ผ่านระบบการอบฆ่าเชื้อประสิทธิภาพสูงด้วยตู้อบแรงดันไอน้ำ Autoclave มาตรฐานทางการแพทย์</li>
              <li><strong>สีสักพรีเมียม (Premium Ink Colors):</strong> ใช้สีนำเข้าของแท้ (USA/EU) ปราศจากสารโลหะหนักที่เป็นอันตราย ไม่ระคายเคืองต่อผิวหนัง</li>
              <li><strong>มาตรการป้องกันความสะอาด:</strong> ช่างสักสวมถุงมือไนไตรล์แพทย์และคลุมพื้นผิวสัมผัสอุปกรณ์ด้วยพลาสติกป้องกันสิ่งสกปรกทุกตารางนิ้ว</li>
            </ul>
          </div>
        </div>
      )}

      {/* Private Studio Modal */}
      {showStudioModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backdropFilter: 'blur(8px)' }} onClick={() => setShowStudioModal(false)}>
          <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', maxWidth: '700px', width: '100%', padding: '2.5rem', position: 'relative', boxShadow: 'var(--shadow-flat)' }} onClick={e => e.stopPropagation()}>
            <button style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-primary)' }} onClick={() => setShowStudioModal(false)}>✕</button>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', color: 'var(--accent-color)', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>✨ บรรยากาศพรีเมียม Private Studio</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>เราจัดสภาพแวดล้อมที่สะอาด สบาย และมีความเป็นส่วนตัวสูง เพื่อลดความตึงเครียดและเพิ่มสมาธิให้ลูกค้าในระหว่างรับการลงเข็ม</p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <img src="https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=400&auto=format&fit=crop" alt="Studio Area 1" style={{ width: '100%', height: '180px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
              <img src="https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?q=80&w=400&auto=format&fit=crop" alt="Studio Area 2" style={{ width: '100%', height: '180px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
            </div>

            <div style={{ fontSize: '0.9rem', lineHeight: '1.5' }}>
              🛋️ <strong>สิ่งอำนวยความสะดวก:</strong> โซฟาพักผ่อนระดับพรีเมียม, เครื่องดื่มชา-กาแฟบริการฟรี, ระบบเครื่องเสียงส่วนตัว (ปรับแต่งแนวเพลงที่ชอบฟังได้), และความเป็นส่วนตัวสำหรับชั่วโมงลงเข็มอันยาวนาน
            </div>
          </div>
        </div>
      )}

      {/* Consultation Modal */}
      {showConsultModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backdropFilter: 'blur(8px)' }} onClick={() => setShowConsultModal(false)}>
          <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', maxWidth: '500px', width: '100%', padding: '2.5rem', position: 'relative', boxShadow: 'var(--shadow-flat)', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <button style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-primary)' }} onClick={() => setShowConsultModal(false)}>✕</button>
            
            <div style={{ background: 'rgba(245, 158, 11, 0.1)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.2rem auto', border: '1px solid var(--border-color)' }}>
              <Flame size={32} style={{ color: '#f59e0b' }} />
            </div>
            
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', color: 'var(--accent-color)', marginBottom: '0.5rem' }}>ปรึกษางานสัก</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>คุณสามารถส่งไอเดียลายสักที่ชอบเพื่อสอบถามขนาด ตำแหน่ง และราคาประเมินเบื้องต้นได้ฟรีผ่านทางช่องทางติดต่อหลักของเรา</p>
            
            {/* QR Code Placeholder */}
            <div style={{ display: 'inline-block', backgroundColor: '#fff', padding: '0.75rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
              <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://line.me/ti/p/~@157tattoo" alt="LINE QR Code" style={{ display: 'block', width: '150px', height: '150px' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'left', fontSize: '0.9rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.2rem' }}>
              <div>💬 <strong>LINE ID:</strong> @157tattoo (พิมพ์เครื่องหมาย @ ด้วย)</div>
              <div>📸 <strong>Instagram:</strong> @157tattoo_studio</div>
              <div>📞 <strong>เบอร์โทรร้าน:</strong> 02-157-XXXX (10:00 - 21:00 น.)</div>
            </div>
          </div>
        </div>
      )}

      {/* Calendar Booking Details Modal */}
      {selectedBookingDetails && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backdropFilter: 'blur(8px)' }} onClick={() => setSelectedBookingDetails(null)}>
          <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', maxWidth: '650px', width: '100%', padding: '2.5rem', position: 'relative', boxShadow: 'var(--shadow-flat)', fontFamily: 'Space Grotesk, sans-serif' }} onClick={e => e.stopPropagation()}>
            <button style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-primary)' }} onClick={() => setSelectedBookingDetails(null)}>✕</button>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', color: 'var(--accent-color)', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              📋 รายละเอียดคิวจอง #{selectedBookingDetails.id}
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem', lineHeight: '1.6' }}>
              <div>
                <strong>ชื่อลูกค้า:</strong> {selectedBookingDetails.customer_name}<br />
                <strong>เบอร์โทรศัพท์:</strong> {selectedBookingDetails.customer_phone}<br />
                <strong>อีเมล:</strong> {selectedBookingDetails.customer_email}<br />
                <strong>วันที่จอง:</strong> {selectedBookingDetails.preferred_date}<br />
                <strong>เวลา:</strong> {selectedBookingDetails.preferred_time} น.
              </div>
              <div>
                <strong>สไตล์งานสัก:</strong> {selectedBookingDetails.tattoo_style}<br />
                <strong>ตำแหน่งสรีระ:</strong> {selectedBookingDetails.placement}<br />
                <strong>ขนาดประเมิน:</strong> ประมาณ {selectedBookingDetails.size_cm} ซม.<br />
                <strong>ราคาประเมินรวม:</strong> ฿{selectedBookingDetails.total_price || 'ยังไม่ระบุ'}<br />
                <strong>เงินมัดจำ:</strong> ฿{selectedBookingDetails.deposit_amount || 'ยังไม่ระบุ'}
              </div>
            </div>

            {selectedBookingDetails.medical_conditions && (
              <div style={{ padding: '0.5rem 1rem', backgroundColor: 'rgba(225, 29, 72, 0.1)', borderLeft: '4px solid #e11d48', color: '#e11d48', fontSize: '0.85rem', marginBottom: '1.5rem', fontWeight: 'bold' }}>
                ⚠️ ข้อจำกัดทางการแพทย์: {selectedBookingDetails.medical_conditions}
              </div>
            )}

            {selectedBookingDetails.artist_notes && (
              <div style={{ padding: '0.5rem 1rem', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderLeft: '4px solid #f59e0b', color: '#f59e0b', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                📝 โน้ตช่างสัก: {selectedBookingDetails.artist_notes}
              </div>
            )}

            {/* Images Row */}
            <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              {selectedBookingDetails.reference_image_url && (
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <span style={{ fontSize: '0.75rem', display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>ภาพอ้างอิง/แบบร่าง</span>
                  <img 
                    src={selectedBookingDetails.reference_image_url} 
                    alt="Reference" 
                    style={{ width: '100%', height: '120px', objectFit: 'cover', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                    onClick={() => { setZoomedImage(selectedBookingDetails.reference_image_url || null); }}
                  />
                </div>
              )}
              {selectedBookingDetails.placement_photo_url && (
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <span style={{ fontSize: '0.75rem', display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>ภาพผิวหนัง/สรีระจริง</span>
                  <img 
                    src={selectedBookingDetails.placement_photo_url} 
                    alt="Skin Spot" 
                    style={{ width: '100%', height: '120px', objectFit: 'cover', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                    onClick={() => { setZoomedImage(selectedBookingDetails.placement_photo_url || null); }}
                  />
                </div>
              )}
              {selectedBookingDetails.deposit_slip_url && (
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <span style={{ fontSize: '0.75rem', display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>สลิปมัดจำ</span>
                  <img 
                    src={selectedBookingDetails.deposit_slip_url} 
                    alt="Deposit Slip" 
                    style={{ width: '100%', height: '120px', objectFit: 'cover', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                    onClick={() => { setZoomedImage(selectedBookingDetails.deposit_slip_url || null); }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Zoomed Image Preview Modal */}
      {zoomedImage && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.92)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backdropFilter: 'blur(10px)' }} onClick={() => setZoomedImage(null)}>
          <div style={{ position: 'relative', maxWidth: '90%', maxHeight: '90%', display: 'flex', flexDirection: 'column', alignItems: 'center' }} onClick={e => e.stopPropagation()}>
            <button style={{ position: 'absolute', top: '-2.5rem', right: 0, background: 'none', border: 'none', fontSize: '2rem', cursor: 'pointer', color: '#fff' }} onClick={() => setZoomedImage(null)}>✕</button>
            <img src={zoomedImage} alt="Zoomed View" style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain', border: '2px solid var(--border-color)', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
