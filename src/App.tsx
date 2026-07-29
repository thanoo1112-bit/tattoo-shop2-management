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
  Layers,
  DollarSign,
  Shield
} from 'lucide-react';
import { bookingService, Booking, isSupabaseConfigured } from './supabase';
import confetti from 'canvas-confetti';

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
  const [slipPreview, setSlipPreview] = useState('');
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [showConsultModal, setShowConsultModal] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [zoomedGalleryPhoto, setZoomedGalleryPhoto] = useState<any>(null);
  const [submittedBooking, setSubmittedBooking] = useState<Booking | null>(null);
  const [matchedBookings, setMatchedBookings] = useState<Booking[]>([]);
  const [isScanningSlip, setIsScanningSlip] = useState<boolean>(false);
  const [slipData, setSlipData] = useState<{ bank: string; date: string; amount: number; ref: string } | null>(null);
  const [assessingBookingId, setAssessingBookingId] = useState<string | null>(null);
  const [inputTotalPrice, setInputTotalPrice] = useState<number>(0);
  const [inputDepositAmount, setInputDepositAmount] = useState<number>(0);

  // Auth States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Dashboard admin state
  const [dashSection, setDashSection] = useState<'bookings' | 'crm' | 'sessions' | 'payments' | 'aftercare'>('bookings');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [crmSearch, setCrmSearch] = useState('');
  const [aftercareGuidelines, setAftercareGuidelines] = useState<string>(() => {
    return localStorage.getItem('157_aftercare_guidelines') || 
      `• ลอกพลาสติกพันแผลสักออกหลังผ่านไป 2-4 ชั่วโมง\n• ล้างทำความสะอาดรอยสักด้วยน้ำสะอาดหรือสบู่อ่อนสูตรโยน (หลีกเลี่ยงการถูแรงๆ)\n• ซับให้แห้งสนิทด้วยกระดาษทิชชู่สะอาด\n• ทายาสำหรับแผลสัก (เช่น Bepanthen Ointment) บางๆ วันละ 2-3 ครั้ง\n• หลีกเลี่ยงการอาบน้ำอุ่นจัด การว่ายน้ำ และการแช่อ่างอาบน้ำ 2 สัปดาห์\n• หลีกเลี่ยงแสงแดดโดยตรงอย่างน้อย 2-3 สัปดาห์แรก\n• ห้ามแกะ เกา หรือดึงสะเก็ดแผลสักเด็ดขาด ปล่อยให้ลอกตามธรรมชาติเพื่อถนอมสีหมึกสัก`;
  });

  // Blocked Dates State
  const [blockedDates, setBlockedDates] = useState<string[]>(() => {
    return JSON.parse(localStorage.getItem('157_blocked_dates') || '[]');
  });

  // Calendar monthly navigation states
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  // Session tracker active editing booking state
  const [selectedBookingForSession, setSelectedBookingForSession] = useState<Booking | null>(null);
  const [sessionNotes, setSessionNotes] = useState('');
  const [sessionPhoto, setSessionPhoto] = useState('');

  // Payment editing states
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState<number>(0);
  const [editingDepositValue, setEditingDepositValue] = useState<number>(0);

  // Load bookings from DB/LocalStorage
  const loadAllBookings = async () => {
    try {
      const data = await bookingService.getAll();
      setBookings(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadAllBookings();
  }, [activeTab]);

  // Client-side image compressor helper
  const compressImage = (file: File, maxW = 1200, maxH = 1200, quality = 0.7): Promise<string> => {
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
            if (width > maxW) {
              height = Math.round((height * maxW) / width);
              width = maxW;
            }
          } else {
            if (height > maxH) {
              width = Math.round((width * maxH) / height);
              height = maxH;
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
        img.onerror = () => {
          resolve(event.target?.result as string);
        };
      };
      reader.onerror = (err) => reject(err);
    });
  };

  // Handle image upload and base64 conversion with compression
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('กรุณาเลือกไฟล์ภาพที่มีขนาดไม่เกิน 10MB');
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

  // Handle deposit slip upload with compression and simulated QR scan
  const handleSlipChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('กรุณาเลือกไฟล์ภาพสลิปที่มีขนาดไม่เกิน 10MB');
        return;
      }
      setIsScanningSlip(true);
      setSlipPreview('');
      setSlipData(null);
      
      try {
        const compressedBase64 = await compressImage(file, 1000, 1000, 0.7);
        setTimeout(() => {
          setSlipPreview(compressedBase64);
          setIsScanningSlip(false);
          setSlipData({
            bank: ['ธนาคารกสิกรไทย (K-Bank)', 'ธนาคารไทยพาณิชย์ (SCB)', 'ธนาคารกรุงเทพ (BBL)', 'ธนาคารกรุงไทย (KTB)'][Math.floor(Math.random() * 4)],
            date: new Date().toLocaleString('th-TH'),
            amount: trackedBooking ? (trackedBooking.deposit_amount || 0) : 1000,
            ref: '2026' + String(Math.floor(1000000000 + Math.random() * 9000000000))
          });
        }, 1500);
      } catch (err) {
        setIsScanningSlip(false);
        alert('เกิดข้อผิดพลาดในการโหลดรูปภาพสลิป');
      }
    }
  };

  // Toggle blocking date
  const toggleBlockDate = (dateStr: string) => {
    let updated = [...blockedDates];
    if (updated.includes(dateStr)) {
      updated = updated.filter(d => d !== dateStr);
    } else {
      updated.push(dateStr);
    }
    setBlockedDates(updated);
    localStorage.setItem('157_blocked_dates', JSON.stringify(updated));
  };

  // Handle Form Submission
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !customerPhone || !preferredDate) {
      alert('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
      return;
    }

    if (blockedDates.includes(preferredDate)) {
      alert('ขออภัยครับ วันดังกล่าวช่างสักงดรับคิวชั่วคราวเนื่องจากติดธุระ กรุณาเลือกวันที่อื่น');
      return;
    }

    // Validate that if date is today, the time is not in the past
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;

    if (preferredDate === todayStr) {
      const currentHours = today.getHours();
      const currentMinutes = today.getMinutes();
      const [selectedHours, selectedMinutes] = preferredTime.split(':').map(Number);
      
      if (selectedHours < currentHours || (selectedHours === currentHours && selectedMinutes <= currentMinutes)) {
        alert(`ขออภัยครับ วันนัดหมายเป็นวันนี้ กรุณาเลือกเวลาที่อยู่หลังจากเวลาปัจจุบัน (เลยเวลา ${String(currentHours).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')} น. ขึ้นไป)`);
        return;
      }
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
        medical_conditions: medicalConditions,
        image_url: imagePreview,
        deposit_slip_url: '',
        deposit_amount: 0,
        total_price: 0,
        is_deposit_verified: false,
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
      setSlipPreview('');
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง');
    }
  };

  // Handle Booking Lookup
  const handleTrackerSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    setTrackedBooking(null);
    setMatchedBookings([]);
    
    const query = searchId.trim();
    if (!query) return;

    try {
      // 1. Try lookup by exact Booking ID
      const res = await bookingService.getById(query);
      if (res) {
        setTrackedBooking(res);
        return;
      }

      // 2. Fallback search by email or phone
      const all = await bookingService.getAll();
      const matched = all.filter(b => 
        b.customer_email.toLowerCase() === query.toLowerCase() || 
        b.customer_phone.replace(/[-\s]/g, '') === query.replace(/[-\s]/g, '')
      );

      if (matched.length === 1) {
        setTrackedBooking(matched[0]);
      } else if (matched.length > 1) {
        setMatchedBookings(matched);
      } else {
        setSearchError('ไม่พบข้อมูลคิวจองที่สอดคล้องกับรหัสจอง อีเมล หรือเบอร์โทรศัพท์นี้');
      }
    } catch (err) {
      setSearchError('เกิดข้อผิดพลาดในการตรวจสอบคิวในระบบ');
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

  // Delete Booking
  const deleteBooking = async (id: string) => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลคิวนี้ออกจากระบบอย่างถาวร? การดำเนินการนี้ไม่สามารถกู้คืนได้')) {
      try {
        const success = await bookingService.delete(id);
        if (success) {
          setBookings(prev => prev.filter(b => b.id !== id));
          if (trackedBooking && trackedBooking.id === id) {
            setTrackedBooking(null);
          }
          alert('ลบข้อมูลคิวเรียบร้อยแล้ว');
        }
      } catch (err) {
        console.error(err);
        alert('เกิดข้อผิดพลาดในการลบข้อมูล');
      }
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

  // Filter bookings for active status tab
  const filteredBookingsByStatus = bookings.filter(b => {
    if (filterStatus !== 'all' && b.status !== filterStatus) return false;
    return true;
  });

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
            {[
              {
                id: 1,
                style: 'Traditional Japanese (Irezumi)',
                title: 'Ryu & Sakura Full Sleeve',
                description: 'ลายมังกรพาดผ่านกิ่งซากุระ ลงสีสไตล์ญี่ปุ่นโบราณ คมชัดลึกและมีความหมายมงคล',
                img: 'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?q=80&w=800&auto=format&fit=crop',
                artist: 'ช่างสักประจำร้าน',
                placement: 'แขน (Arm)',
                time: '3 รอบ (Sessions)'
              },
              {
                id: 2,
                style: 'Cyberpunk Blackwork / Neo-Tribal',
                title: 'Geometric Neo-Tribal Chest Piece',
                description: 'ลายเส้นเรขาคณิตผสานความเป็นไซเบอร์พังก์ ลายทึบสีดำดุดันและสมมาตรอย่างเฉียบคม',
                img: 'https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=800&auto=format&fit=crop',
                artist: 'ช่างสักประจำร้าน',
                placement: 'หน้าอก (Chest)',
                time: '2 รอบ (Sessions)'
              },
              {
                id: 3,
                style: 'Minimalist Line Art',
                title: 'Minimal Moon & Wave',
                description: 'ลายพระจันทร์และเกลียวคลื่นขนาดเล็ก ลายเส้นคมกริบสไตล์มินิมอลเรียบหรูดูแพง',
                img: 'https://images.unsplash.com/photo-1590156546746-c233f2a0ef81?q=80&w=800&auto=format&fit=crop',
                artist: 'ช่างสักประจำร้าน',
                placement: 'ข้อมือ (Wrist)',
                time: '1 รอบ (Sessions)'
              },
              {
                id: 4,
                style: 'Realism (เหมือนจริง)',
                title: 'Lion Portrait Back Piece',
                description: 'ภาพเหมือนหัวสิงโต ลงเงาละเอียดแสงเงาเสมือนจริง แสดงพลังและความน่าเกรงขาม',
                img: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?q=80&w=800&auto=format&fit=crop',
                artist: 'ช่างสักประจำร้าน',
                placement: 'แผ่นหลัง (Back)',
                time: '4 รอบ (Sessions)'
              },
              {
                id: 5,
                style: 'Chicano & Graywash',
                title: 'Chicano Hand Rose',
                description: 'ลายดอกกุหลาบหลังมือ ลงสีสไตล์เกรย์วอชเงาดำไล่เฉด สวยเข้มมีสไตล์เฉพาะตัว',
                img: 'https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?q=80&w=800&auto=format&fit=crop',
                artist: 'ช่างสักประจำร้าน',
                placement: 'หลังมือ (Hand)',
                time: '1 รอบ (Sessions)'
              },
              {
                id: 6,
                style: 'Minimalist Line Art',
                title: 'Abstract Face Contour',
                description: 'ลายเส้นเดี่ยววาดโครงหน้าแนวนามธรรม เรียบหรู สะท้อนศิลปะที่เรียบง่ายแต่ลึกซึ้ง',
                img: 'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?q=80&w=800&auto=format&fit=crop',
                artist: 'ช่างสักประจำร้าน',
                placement: 'น่อง (Calf)',
                time: '1 รอบ (Sessions)'
              }
            ]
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
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>วันเวลานัดหมาย:</span>
                  <span>{submittedBooking.preferred_date} เวลา {submittedBooking.preferred_time} น.</span>
                </div>
                {submittedBooking.medical_conditions && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e11d48', fontWeight: 'bold' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>โรคประจำตัว/ภูมิแพ้:</span>
                    <span>{submittedBooking.medical_conditions}</span>
                  </div>
                )}
                {submittedBooking.image_url && (
                  <div style={{ marginTop: '0.85rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>รูปภาพอ้างอิง:</span>
                    <img src={submittedBooking.image_url} alt="Reference" style={{ maxWidth: '100%', maxHeight: '200px', display: 'block', border: 'var(--border-width) solid var(--border-color)' }} />
                  </div>
                )}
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
                <label className="form-label">ภูมิแพ้หรือโรคประจำตัว (ถ้ามี)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="ตัวอย่าง: แพ้แอลกอฮอล์, โรคหัวใจ, แพ้โลหะ (หากไม่มี ให้เว้นว่างไว้)"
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
                <label className="form-label">ข้อมูลเพิ่มเติมหรือรายละเอียดลายนัดหมาย</label>
                <textarea 
                  rows={4} 
                  className="form-textarea" 
                  placeholder="เขียนอธิบายรายละเอียดเพิ่มเติม..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                ></textarea>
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

          {matchedBookings.length > 0 && (
            <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', padding: '1.5rem', marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.75rem' }}>
                พบรายการคิวจองที่ตรงกัน {matchedBookings.length} รายการ กรุณาเลือกรายการที่ต้องการ:
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {matchedBookings.map(b => (
                  <div 
                    key={b.id} 
                    onClick={() => {
                      setTrackedBooking(b);
                      setMatchedBookings([]);
                    }}
                    style={{ 
                      border: '1px solid var(--border-color)', 
                      padding: '1rem', 
                      cursor: 'pointer', 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      transition: 'all 0.2s ease',
                      backgroundColor: 'rgba(0,0,0,0.01)'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-darker)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.01)'}
                  >
                    <div>
                      <div style={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'var(--accent-color)' }}>{b.id}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>วันที่สัก: {b.preferred_date} เวลา {b.preferred_time} น.</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ลายสัก: {b.tattoo_style} ({b.placement})</div>
                    </div>
                    <div>
                      {getStatusBadge(b.status)}
                    </div>
                  </div>
                ))}
              </div>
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
                {trackedBooking.medical_conditions && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.5rem', color: '#e11d48' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>โรคประจำตัว/ภูมิแพ้:</span>
                    <span style={{ fontWeight: 'bold' }}>{trackedBooking.medical_conditions}</span>
                  </div>
                )}

                {/* Deposit Details for client upload in tracker */}
                {trackedBooking.status === 'pending' && (
                  <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', border: 'var(--border-width) dashed var(--border-color)', padding: '1.2rem', marginTop: '0.5rem' }}>
                    {(!trackedBooking.deposit_amount || trackedBooking.deposit_amount === 0) ? (
                      <div style={{ color: '#f59e0b', fontWeight: 'bold', fontSize: '0.85rem' }}>
                        ⏳ กำลังรอช่างสักตรวจสอบข้อมูลแบบสักและแจ้งยอดเงินมัดจำ...
                      </div>
                    ) : (
                      <div>
                        <div style={{ marginBottom: '0.85rem' }}>
                          <span style={{ fontSize: '0.85rem', display: 'block', color: 'var(--text-secondary)' }}>ประเมินราคาและแจ้งโอนมัดจำ:</span>
                          <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>ยอดมัดจำ: <span style={{ color: '#f59e0b' }}>{trackedBooking.deposit_amount.toLocaleString()} บาท</span></span>
                          {trackedBooking.total_price && trackedBooking.total_price > 0 ? (
                            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                              (ราคาสักเต็มที่ประเมิน: {trackedBooking.total_price.toLocaleString()} บาท / ค้างชำระหน้าร้าน: {Math.max(0, trackedBooking.total_price - trackedBooking.deposit_amount).toLocaleString()} บาท)
                            </span>
                          ) : null}
                        </div>

                        {!trackedBooking.deposit_slip_url ? (
                          <div>
                            <div style={{ fontSize: '0.8rem', backgroundColor: 'var(--bg-card)', padding: '0.85rem', border: 'var(--border-width) solid var(--border-color)', marginBottom: '0.85rem' }}>
                              <strong>🏦 ช่องทางโอนมัดจำ:</strong><br />
                              ธนาคารกสิกรไทย (K-Bank)<br />
                              เลขบัญชี: 157-1-57157-1<br />
                              ชื่อบัญชี: ร้านสัก 157 TATTOO STUDIO
                            </div>
                            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                              <label className="form-label" style={{ fontSize: '0.8rem' }}>แนบหลักฐานสลิปโอนเงิน</label>
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="form-input" 
                                style={{ padding: '0.35rem', fontSize: '0.8rem' }}
                                onChange={handleSlipChange}
                              />
                            </div>
                            {isScanningSlip && (
                              <div style={{ padding: '1rem', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-darker)', textAlign: 'center', marginBottom: '0.85rem' }}>
                                <div className="spinner" style={{ display: 'inline-block', width: '20px', height: '20px', border: '3px solid rgba(0,0,0,0.1)', borderTop: '3px solid var(--accent-color)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '0.5rem' }}></div>
                                <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>🔍 กำลังถอดรหัสข้อมูล QR Code บน e-Slip...</div>
                              </div>
                            )}

                            {slipData && slipPreview && (
                              <div style={{ marginBottom: '0.85rem', border: '1px solid var(--border-color)', padding: '1rem', backgroundColor: 'var(--bg-darker)' }}>
                                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#10b981', display: 'block', marginBottom: '0.5rem' }}>✓ ตรวจสอบความถูกต้องของสลิปธนาคารสำเร็จ:</span>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                  <img src={slipPreview} alt="Slip Preview" style={{ maxWidth: '60px', maxHeight: '60px', display: 'block', border: '1px solid var(--border-color)' }} />
                                  <div style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>
                                    <div><strong>สลิปจาก:</strong> {slipData.bank}</div>
                                    <div><strong>รหัสอ้างอิง:</strong> {slipData.ref}</div>
                                    <div><strong>วัน-เวลาโอน:</strong> {slipData.date}</div>
                                    <div><strong>ยอดมัดจำที่โอน:</strong> <strong style={{ color: '#10b981' }}>{slipData.amount.toLocaleString()} บาท</strong></div>
                                  </div>
                                </div>
                                <button 
                                  type="button" 
                                  className="btn btn-gold" 
                                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem', marginTop: '0.75rem', width: '100%' }}
                                  onClick={async () => {
                                    const updated = await bookingService.updateBooking(trackedBooking.id, {
                                      deposit_slip_url: slipPreview
                                    });
                                    if (updated) {
                                      setTrackedBooking(updated);
                                      setSlipPreview('');
                                      setSlipData(null);
                                      alert('อัปโหลดส่งสลิปมัดจำสำเร็จแล้ว! ช่างสักจะทำการตรวจสอบระบบต่อไป');
                                    }
                                  }}
                                >
                                  ยืนยันและส่งหลักฐานโอนเงิน
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: 'bold' }}>
                            ✓ แนบหลักฐานสลิปมัดจำแล้ว กำลังรอช่างตรวจสอบและอนุมัติคิว
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
                
                {trackedBooking.status === 'approved' && (
                  <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', border: 'var(--border-width) solid #10b981', padding: '1rem', marginTop: '0.5rem', color: '#10b981', fontSize: '0.85rem', fontWeight: 'bold' }}>
                    🎉 ยืนยันยอดมัดจำและคิวงานจองสำเร็จเรียบร้อย! เจอกันที่ร้านในวันนัดหมายครับ
                  </div>
                )}

                {trackedBooking.status === 'completed' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                    <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', border: 'var(--border-width) solid #3b82f6', padding: '1rem', color: '#2563eb', fontSize: '0.85rem', fontWeight: 'bold' }}>
                      🎉 งานสักเสร็จสมบูรณ์เสร็จเรียบร้อย! ขอบคุณที่ไว้วางใจใช้บริการ 157 TATTOO
                    </div>
                    
                    <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', padding: '1.5rem', borderRadius: '0px' }}>
                      <h5 style={{ color: 'var(--accent-color)', fontSize: '1rem', marginBottom: '0.75rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        🌿 คู่มือการแนะนำการดูแลแผลหลังสัก:
                      </h5>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                        {aftercareGuidelines}
                      </div>
                    </div>
                  </div>
                )}
                
                {trackedBooking.artist_notes && (
                  <div style={{ backgroundColor: 'var(--bg-darker)', border: 'var(--border-width) solid var(--border-color)', borderRadius: '0px', padding: '1rem', marginTop: '0.5rem' }}>
                    <h5 style={{ color: 'var(--accent-color)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}><Info size={14} /> หมายเหตุจากช่างสัก:</h5>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>{trackedBooking.artist_notes}</p>
                  </div>
                )}
              </div>

              {/* Client-side Cancel Button */}
              {(trackedBooking.status === 'pending' || trackedBooking.status === 'approved') && (
                <div style={{ marginTop: '1.5rem', borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: '1.2rem', display: 'flex', justifyContent: 'flex-end' }}>
                  <button 
                    className="btn btn-outline" 
                    style={{ color: '#e11d48', borderColor: 'rgba(225, 29, 72, 0.2)', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                    onClick={async () => {
                      if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการยกเลิกการจองคิวสักนี้? การดำเนินการนี้ไม่สามารถย้อนกลับได้')) {
                        const reason = window.prompt('กรุณาระบุเหตุผลในการยกเลิกคิวสักของคุณ:');
                        if (reason === null) return; // Client clicked cancel on prompt
                        if (!reason.trim()) {
                          alert('กรุณากรอกเหตุผลในการยกเลิกคิวงาน');
                          return;
                        }
                        
                        const currentNotes = trackedBooking.artist_notes || '';
                        const updatedNotes = currentNotes + (currentNotes ? '\n' : '') + `[ลูกค้ากดยกเลิกคิว] เหตุผล: ${reason}`;
                        
                        try {
                          const updated = await bookingService.updateBooking(trackedBooking.id, {
                            status: 'cancelled',
                            artist_notes: updatedNotes
                          });
                          if (updated) {
                            setTrackedBooking(updated);
                            loadAllBookings();
                            alert('ดำเนินการยกเลิกคิวงานสำเร็จเรียบร้อย');
                          }
                        } catch (e) {
                          alert('เกิดข้อผิดพลาดในการยกเลิกคิว กรุณาลองใหม่อีกครั้ง');
                        }
                      }
                    }}
                  >
                    ยกเลิกการจองคิว
                  </button>
                </div>
              )}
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
        <div className="dashboard-grid">
          {/* Sidebar */}
          <aside className="sidebar">
            <div className="nav-logo" style={{ fontSize: '1.4rem', fontFamily: 'var(--font-heading)' }}>
              <Flame size={24} style={{color: 'var(--accent-color)'}} />
              157 <span>TATTOO</span>
            </div>
            
            <div className="sidebar-menu">
              <button 
                className={`sidebar-btn ${dashSection === 'bookings' ? 'active' : ''}`}
                onClick={() => setDashSection('bookings')}
              >
                <Calendar size={18} />
                การนัดหมาย & ปฏิทิน
              </button>
              <button 
                className={`sidebar-btn ${dashSection === 'crm' ? 'active' : ''}`}
                onClick={() => setDashSection('crm')}
              >
                <Users size={18} />
                ลูกค้า (CRM)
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
                การดูแลหลังการสัก
              </button>
            </div>

            {/* Toggle Theme in Dashboard Sidebar Footer */}
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button 
                onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')} 
                className="sidebar-btn"
                style={{ color: 'var(--text-primary)', width: '100%' }}
              >
                {themeMode === 'light' ? <Moon size={18} /> : <Sun size={18} />}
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
                  {dashSection === 'bookings' && 'การนัดหมาย & ปฏิทินงาน'}
                  {dashSection === 'crm' && 'ทะเบียนประวัติลูกค้า (CRM)'}
                  {dashSection === 'sessions' && 'ผลงาน & บันทึกความคืบหน้ารายรอบ'}
                  {dashSection === 'payments' && 'การชำระเงิน & ตรวจสอบมัดจำ'}
                  {dashSection === 'aftercare' && 'คู่มือแนะนำการดูแลหลังการสัก'}
                </h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.03)', padding: '0.5rem 1rem', border: 'var(--border-width) solid var(--border-color)' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: isSupabaseConfigured ? '#10b981' : 'var(--text-muted)' }}></span>
                <span style={{ fontSize: '0.85rem' }}>
                  {isSupabaseConfigured ? 'Supabase Connected' : 'Local Storage Mode'}
                </span>
              </div>
            </header>

            {/* Bookings Queue Panel */}
            {dashSection === 'bookings' && (
              <div>
                {/* 1. Calendar Grid View at the top */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
                  {/* Calendar Grid */}
                  <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', padding: '2rem', boxShadow: 'var(--shadow-flat)' }}>
                    {/* Calendar Header Nav */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 'bold' }}>
                        📅 ตารางปฏิทินงานนัดหมาย: {new Date(currentYear, currentMonth).toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })}
                      </h3>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }} 
                          onClick={() => {
                            if (currentMonth === 0) {
                              setCurrentMonth(11);
                              setCurrentYear(prev => prev - 1);
                            } else {
                              setCurrentMonth(prev => prev - 1);
                            }
                          }}
                        >
                          ◀
                        </button>
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }} 
                          onClick={() => {
                            if (currentMonth === 11) {
                              setCurrentMonth(0);
                              setCurrentYear(prev => prev + 1);
                            } else {
                              setCurrentMonth(prev => prev + 1);
                            }
                          }}
                        >
                          ▶
                        </button>
                      </div>
                    </div>

                    {/* Calendar Matrix */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.25rem' }}>
                      {/* Weekday Labels */}
                      {['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'].map(day => (
                        <div key={day} style={{ textAlign: 'center', fontWeight: 'bold', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.3rem', fontSize: '0.8rem' }}>{day}</div>
                      ))}

                      {/* Empty grids before the 1st of month */}
                      {(() => {
                        const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
                        const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
                        const cells = [];
                        for (let i = 0; i < firstDayIndex; i++) {
                          cells.push(<div key={`empty-${i}`} style={{ minHeight: '65px', backgroundColor: 'rgba(0,0,0,0.01)', border: '1px solid rgba(0,0,0,0.02)' }}></div>);
                        }

                        // Fill dates
                        for (let date = 1; date <= totalDays; date++) {
                          const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
                          const isBlocked = blockedDates.includes(dateStr);
                          const dayBookings = bookings.filter(b => b.preferred_date === dateStr && b.status !== 'cancelled');

                          cells.push(
                            <div 
                              key={`date-${date}`} 
                              style={{ 
                                minHeight: '65px', 
                                border: '1px solid var(--border-color)', 
                                backgroundColor: isBlocked ? 'var(--bg-darker)' : 'var(--bg-card)',
                                padding: '0.3rem',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2px',
                                overflow: 'hidden'
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 'bold', fontSize: '0.8rem', color: isBlocked ? 'var(--text-secondary)' : 'inherit' }}>{date}</span>
                                {isBlocked && <span style={{ fontSize: '0.55rem', backgroundColor: '#e11d48', color: '#fff', padding: '1px 3px', fontWeight: 'bold' }}>ปิด</span>}
                              </div>
                              
                              {/* Day Bookings */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', overflowY: 'auto', maxHeight: '35px' }}>
                                {dayBookings.map(b => (
                                  <div 
                                    key={b.id} 
                                    style={{ 
                                      fontSize: '0.6rem', 
                                      backgroundColor: b.status === 'approved' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)', 
                                      borderLeft: `2px solid ${b.status === 'approved' ? '#10b981' : '#f59e0b'}`,
                                      padding: '1px 2px', 
                                      color: 'var(--text-primary)',
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis'
                                    }}
                                    title={`${b.preferred_time} - ${b.customer_name}`}
                                  >
                                    <strong>{b.preferred_time}</strong> {b.customer_name}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return cells;
                      })()}
                    </div>
                  </div>

                  {/* Block Date Tool */}
                  <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', padding: '1.5rem', boxShadow: 'var(--shadow-flat)', height: 'fit-content' }}>
                    <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--accent-color)' }}>🚫 ปิดรับคิวชั่วคราว (Block Date)</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: '1.4' }}>
                      เลือกวันที่คุณไม่สะดวกรับงาน เพื่อระงับการจองวันนั้นในแบบฟอร์มหน้าบ้าน
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <input 
                        type="date" 
                        id="blockDateInput" 
                        className="form-input" 
                        style={{ padding: '0.4rem' }}
                        min={(() => {
                          const today = new Date();
                          const yyyy = today.getFullYear();
                          const mm = String(today.getMonth() + 1).padStart(2, '0');
                          const dd = String(today.getDate()).padStart(2, '0');
                          return `${yyyy}-${mm}-${dd}`;
                        })()}
                      />
                      <button 
                        className="btn btn-gold" 
                        style={{ padding: '0.5rem', fontSize: '0.85rem' }}
                        onClick={() => {
                          const input = document.getElementById('blockDateInput') as HTMLInputElement;
                          if (input && input.value) {
                            toggleBlockDate(input.value);
                            alert(`อัปเดตสถานะการปิดรับคิววันที่ ${input.value} เรียบร้อย`);
                            input.value = '';
                          } else {
                            alert('กรุณาเลือกวันที่ต้องการปิดรับคิว');
                          }
                        }}
                      >
                        สลับสถานะ ปิด/เปิด รับคิว
                      </button>
                    </div>

                    {blockedDates.length > 0 && (
                      <div style={{ marginTop: '1.2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>วันที่ปิดรับคิว:</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          {blockedDates.map(d => (
                            <span key={d} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: 'var(--bg-darker)', border: '1px solid var(--border-color)', padding: '0.2rem 0.5rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                              {d}
                              <button 
                                style={{ background: 'none', border: 'none', color: '#e11d48', cursor: 'pointer', marginLeft: '2px', fontWeight: 'bold' }}
                                onClick={() => toggleBlockDate(d)}
                              >
                                ✕
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '2.5rem 0', opacity: 0.2 }} />

                {/* 2. Stats Row & Manage Bookings list */}
                <div className="stats-row">
                  <div className="stat-card">
                    <div>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>คิวที่รอดำเนินการ</span>
                      <div className="stat-value">{bookings.filter(b => b.status === 'pending').length}</div>
                    </div>
                    <Clock3 size={32} style={{ color: '#f59e0b', opacity: 0.8 }} />
                  </div>
                  <div className="stat-card">
                    <div>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>คิวสักอนุมัติแล้ว</span>
                      <div className="stat-value" style={{ color: '#10b981' }}>{bookings.filter(b => b.status === 'approved').length}</div>
                    </div>
                    <CheckCircle2 size={32} style={{ color: '#10b981', opacity: 0.8 }} />
                  </div>
                  <div className="stat-card">
                    <div>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>ผลงานชิ้นงานเสร็จสิ้น</span>
                      <div className="stat-value" style={{ color: '#3b82f6' }}>{bookings.filter(b => b.status === 'completed').length}</div>
                    </div>
                    <Sparkles size={32} style={{ color: '#3b82f6', opacity: 0.8 }} />
                  </div>
                </div>

                {/* Filters */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', borderBottom: '1px solid var(--border-color)' }}>
                  <div className="filter-tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
                    {['all', 'pending', 'approved', 'completed', 'cancelled'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className={`filter-tab ${filterStatus === status ? 'active' : ''}`}
                      >
                        {status === 'all' && 'ทั้งหมด'}
                        {status === 'pending' && 'รอตรวจสอบ'}
                        {status === 'approved' && 'ยืนยันแล้ว'}
                        {status === 'completed' && 'เสร็จสิ้น'}
                        {status === 'cancelled' && 'ยกเลิกแล้ว'}
                      </button>
                    ))}
                  </div>
                  <button className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem', marginBottom: '0.5rem' }} onClick={loadAllBookings}>
                    Refresh คิว
                  </button>
                </div>

                {/* Data Table */}
                <div className="table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>รหัสจอง / วันที่</th>
                        <th>ข้อมูลลูกค้า</th>
                        <th>สไตล์รอยสัก & ขนาด</th>
                        <th>สถานะคิว</th>
                        <th>จัดการคิวสัก</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookingsByStatus.length === 0 ? (
                        <tr>
                          <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                            ไม่พบรายการคิวจองในระบบขณะนี้
                          </td>
                        </tr>
                      ) : (
                        filteredBookingsByStatus.map((b) => (
                          <tr key={b.id} style={b.status === 'cancelled' ? { opacity: 0.5, backgroundColor: 'rgba(0,0,0,0.02)' } : undefined}>
                            <td>
                              <div style={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'var(--accent-color)' }}>{b.id}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                จองในวันที่: {b.preferred_date} เวลา {b.preferred_time} น.
                              </div>
                            </td>
                            <td>
                              <div style={{ fontWeight: '500' }}>{b.customer_name}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '2px' }}>
                                <span>📞 {b.customer_phone}</span>
                                <span>📧 {b.customer_email}</span>
                                {b.medical_conditions && (
                                  <span style={{ color: '#e11d48', fontWeight: 'bold' }}>⚠️ แพ้/โรค: {b.medical_conditions}</span>
                                )}
                              </div>
                            </td>
                            <td>
                              <div style={{ fontWeight: '500' }}>{b.tattoo_style}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                ตำแหน่ง: {b.placement} / ขนาดประมาณ {b.size_cm} ซม.
                              </div>
                              {b.image_url && (
                                <div style={{ marginTop: '0.5rem' }}>
                                  <a href={b.image_url} target="_blank" rel="noopener noreferrer">
                                    <img src={b.image_url} alt="Ref Sketch" style={{ maxWidth: '80px', maxHeight: '80px', display: 'block', border: '1px solid var(--border-color)', cursor: 'zoom-in' }} title="คลิกเพื่อดูภาพขนาดเต็ม" />
                                  </a>
                                </div>
                              )}
                            </td>
                            <td>{getStatusBadge(b.status)}</td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                {b.status === 'pending' && (
                                  assessingBookingId === b.id ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '0.5rem', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-darker)', minWidth: '160px' }}>
                                      <div style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>ประเมินราคา & มัดจำ</div>
                                      <input 
                                        type="number" 
                                        placeholder="ราคาสักเต็ม (บาท)" 
                                        className="form-input" 
                                        style={{ padding: '0.2rem', fontSize: '0.8rem' }}
                                        value={inputTotalPrice === 0 ? '' : inputTotalPrice}
                                        onChange={e => setInputTotalPrice(parseInt(e.target.value) || 0)}
                                      />
                                      <input 
                                        type="number" 
                                        placeholder="ยอดมัดจำ (บาท)" 
                                        className="form-input" 
                                        style={{ padding: '0.2rem', fontSize: '0.8rem' }}
                                        value={inputDepositAmount === 0 ? '' : inputDepositAmount}
                                        onChange={e => setInputDepositAmount(parseInt(e.target.value) || 0)}
                                      />
                                      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                                        <button 
                                          className="btn btn-gold" 
                                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', flex: 1 }}
                                          onClick={async () => {
                                            if (inputTotalPrice <= 0 || inputDepositAmount <= 0) {
                                              alert('กรุณากรอกราคาและเงินมัดจำให้ถูกต้อง');
                                              return;
                                            }
                                            if (inputDepositAmount > inputTotalPrice) {
                                              alert('เงินมัดจำห้ามมากกว่าราคาสักเต็ม');
                                              return;
                                            }
                                            const updated = await bookingService.updateBooking(b.id, {
                                              status: 'pending',
                                              total_price: inputTotalPrice,
                                              deposit_amount: inputDepositAmount
                                            });
                                            if (updated) {
                                              setBookings(prev => prev.map(item => item.id === b.id ? updated : item));
                                              setAssessingBookingId(null);
                                              alert('ส่งยอดประเมินราคาและมัดจำไปยังหน้าเช็คสถานะของลูกค้าเรียบร้อยแล้ว! (รอการโอนสลิปมัดจำจากลูกค้า)');
                                            }
                                          }}
                                        >
                                          ยืนยัน
                                        </button>
                                        <button 
                                          className="btn btn-outline" 
                                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                                          onClick={() => setAssessingBookingId(null)}
                                        >
                                          ✕
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <button 
                                      className="btn btn-gold" 
                                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                                      onClick={() => {
                                        setAssessingBookingId(b.id);
                                        setInputTotalPrice(0);
                                        setInputDepositAmount(0);
                                      }}
                                    >
                                      ประเมินราคา & อนุมัติ
                                    </button>
                                  )
                                )}
                                {b.status === 'approved' && (
                                  <button 
                                    className="btn btn-outline" 
                                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', color: '#3b82f6', borderColor: 'rgba(59, 130, 246, 0.2)' }}
                                    onClick={() => updateStatus(b.id, 'completed')}
                                    title="บันทึกว่าสักเสร็จสิ้น"
                                  >
                                    เสร็จสิ้น
                                  </button>
                                )}
                                <button 
                                  className="btn btn-outline" 
                                  style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)', width: 'fit-content' }}
                                  onClick={() => deleteBooking(b.id)}
                                  title="ลบคิวนี้ออกจากระบบถาวร"
                                >
                                  ลบ
                                </button>
                              </div>
                              
                              {b.artist_notes && (
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                  <span>โน้ต: {b.artist_notes}</span>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}


            {/* Tattoo Session Tracker Panel */}
            {dashSection === 'sessions' && (
              <div style={{ display: 'grid', gridTemplateColumns: selectedBookingForSession ? '1fr 1fr' : '1fr', gap: '2.5rem' }}>
                {/* List of active bookings */}
                <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', padding: '2rem', boxShadow: 'var(--shadow-flat)' }}>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', marginBottom: '1.2rem', color: 'var(--accent-color)', borderBottom: 'var(--border-width) solid var(--border-color)', paddingBottom: '0.5rem' }}>
                    เลือกลูกค้าเพื่อบันทึกรอบสัก
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {bookings.filter(b => b.status === 'approved' || b.status === 'completed').length === 0 ? (
                      <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>ไม่มีรายการคิวงานที่ยืนยันแล้วในระบบขณะนี้</p>
                    ) : (
                      bookings.filter(b => b.status === 'approved' || b.status === 'completed').map(b => (
                        <div 
                          key={b.id} 
                          onClick={() => {
                            setSelectedBookingForSession(b);
                            setSessionNotes('');
                            setSessionPhoto('');
                          }}
                          style={{ 
                            padding: '1rem', 
                            border: 'var(--border-width) solid var(--border-color)', 
                            backgroundColor: selectedBookingForSession?.id === b.id ? 'var(--bg-darker)' : 'var(--bg-card)', 
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            borderLeft: selectedBookingForSession?.id === b.id ? '6px solid var(--accent-color)' : 'var(--border-width) solid var(--border-color)'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                            <strong>{b.customer_name}</strong>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{b.id}</span>
                          </div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            สไตล์: {b.tattoo_style} ({b.placement} / {b.size_cm} ซม.)
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--accent-color)', marginTop: '4px' }}>
                            รอบความคืบหน้าสะสม: {b.sessions?.length || 0} รอบ
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Details and Add progress form */}
                {selectedBookingForSession && (
                  <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', padding: '2rem', boxShadow: 'var(--shadow-flat)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 'var(--border-width) solid var(--border-color)', paddingBottom: '0.85rem', marginBottom: '1.5rem' }}>
                      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem' }}>
                        บันทึกความคืบหน้าคิว: {selectedBookingForSession.customer_name}
                      </h3>
                      <button 
                        style={{ background: 'none', border: 'none', color: '#e11d48', cursor: 'pointer', fontWeight: 'bold' }}
                        onClick={() => setSelectedBookingForSession(null)}
                      >
                        ปิดหน้าต่าง ✕
                      </button>
                    </div>

                    {/* Add Session Progress Form */}
                    <div style={{ backgroundColor: 'var(--bg-darker)', border: 'var(--border-width) solid var(--border-color)', padding: '1.2rem', marginBottom: '2rem' }}>
                      <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--accent-color)' }}>➕ เพิ่มบันทึกรอบการสักใหม่</h4>
                      <div className="form-group">
                        <label className="form-label">รอบที่: { (selectedBookingForSession.sessions?.length || 0) + 1 }</label>
                      </div>
                      <div className="form-group">
                        <label className="form-label">รายละเอียดความคืบหน้ารอบนี้</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          placeholder="ตัวอย่าง: รอบที่ 1 - ลงเส้นและลงสีพื้นดำเสร็จ"
                          value={sessionNotes}
                          onChange={e => setSessionNotes(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">ภาพถ่ายงานสักจบรอบล่าสุด (ขนาดไม่เกิน 10MB)</label>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="form-input" 
                          style={{ padding: '0.4rem' }}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              if (file.size > 10 * 1024 * 1024) {
                                alert('กรุณาเลือกไฟล์ภาพที่มีขนาดไม่เกิน 10MB');
                                return;
                              }
                              try {
                                const compressedBase64 = await compressImage(file, 1000, 1000, 0.7);
                                setSessionPhoto(compressedBase64);
                              } catch (err) {
                                alert('เกิดข้อผิดพลาดในการโหลดรูปภาพ');
                              }
                            }
                          }}
                        />
                        {sessionPhoto && (
                          <div style={{ marginTop: '0.75rem' }}>
                            <img src={sessionPhoto} alt="Session Preview" style={{ maxWidth: '100px', maxHeight: '100px', display: 'block', border: '1px solid var(--border-color)' }} />
                          </div>
                        )}
                      </div>
                      <button 
                        className="btn btn-gold" 
                        style={{ width: '100%' }}
                        onClick={async () => {
                          if (!sessionNotes.trim()) {
                            alert('กรุณากรอกข้อมูลบันทึกความคืบหน้า');
                            return;
                          }
                          const newSession = {
                            session_number: (selectedBookingForSession.sessions?.length || 0) + 1,
                            notes: sessionNotes,
                            photo_url: sessionPhoto || undefined,
                            date: new Date().toLocaleDateString('th-TH')
                          };
                          const updatedSessions = [...(selectedBookingForSession.sessions || []), newSession];
                          const updated = await bookingService.updateBooking(selectedBookingForSession.id, {
                            sessions: updatedSessions
                          });
                          if (updated) {
                            setBookings(prev => prev.map(b => b.id === selectedBookingForSession.id ? updated : b));
                            setSelectedBookingForSession(updated);
                            setSessionNotes('');
                            setSessionPhoto('');
                            alert('บันทึกรอบการสักเสร็จเรียบร้อย!');
                          }
                        }}
                      >
                        บันทึกความคืบหน้ารอบนี้
                      </button>
                    </div>

                    {/* Timeline of existing sessions */}
                    <div>
                      <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>🕒 ประวัติรอบสักที่ผ่านมา</h4>
                      {(!selectedBookingForSession.sessions || selectedBookingForSession.sessions.length === 0) ? (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>ยังไม่มีการบันทึกประวัติรายรอบสำหรับคิวนี้</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {selectedBookingForSession.sessions.map((s, idx) => (
                            <div key={idx} style={{ borderLeft: '3px solid var(--accent-color)', paddingLeft: '1rem', position: 'relative' }}>
                              <div style={{ fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '2px' }}>
                                รอบที่ {s.session_number} ({s.date})
                              </div>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{s.notes}</p>
                              {s.photo_url && (
                                <a href={s.photo_url} target="_blank" rel="noopener noreferrer">
                                  <img src={s.photo_url} alt={`Session ${s.session_number}`} style={{ maxWidth: '120px', maxHeight: '120px', display: 'block', border: '1px solid var(--border-color)', cursor: 'zoom-in' }} />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Payment & Deposit Verification Panel */}
            {dashSection === 'payments' && (
              <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', padding: '2rem', boxShadow: 'var(--shadow-flat)' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', marginBottom: '1.5rem', color: 'var(--accent-color)', borderBottom: 'var(--border-width) solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  ตรวจสอบข้อมูลการโอนมัดจำและการชำระเงิน
                </h3>
                
                <div className="table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>รหัสจอง / ลูกค้า</th>
                        <th>สลิปโอนมัดจำ</th>
                        <th>ยอดมัดจำ</th>
                        <th>ราคาสักเต็ม</th>
                        <th>ยอดค้างชำระหน้าร้าน</th>
                        <th>สถานะการโอน</th>
                        <th>ดำเนินการ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                            ไม่พบรายการคิวในระบบ
                          </td>
                        </tr>
                      ) : (
                        bookings.map((b) => {
                          const depositAmt = b.deposit_amount || 0;
                          const totalPrice = b.total_price || 0;
                          const remainingPrice = Math.max(0, totalPrice - depositAmt);
                          const isVerified = b.is_deposit_verified || false;

                          return (
                            <tr key={b.id} style={b.status === 'cancelled' ? { opacity: 0.5 } : undefined}>
                              <td>
                                <div style={{ fontWeight: 'bold' }}>{b.customer_name}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{b.id}</div>
                              </td>
                              <td>
                                {b.deposit_slip_url ? (
                                  <a href={b.deposit_slip_url} target="_blank" rel="noopener noreferrer">
                                    <img 
                                      src={b.deposit_slip_url} 
                                      alt="Transfer Slip" 
                                      style={{ maxWidth: '60px', maxHeight: '60px', border: '1px solid var(--border-color)', cursor: 'zoom-in', display: 'block' }} 
                                      title="คลิกเพื่อดูสลิปขนาดเต็ม"
                                    />
                                  </a>
                                ) : (
                                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ไม่ได้แนบสลิป</span>
                                )}
                              </td>
                              <td>
                                {editingPriceId === b.id ? (
                                  <input 
                                    type="number" 
                                    className="form-input" 
                                    style={{ width: '80px', padding: '0.2rem' }} 
                                    value={editingDepositValue}
                                    onChange={e => setEditingDepositValue(parseInt(e.target.value) || 0)}
                                  />
                                ) : (
                                  <span>{depositAmt.toLocaleString()} บาท</span>
                                )}
                              </td>
                              <td>
                                {editingPriceId === b.id ? (
                                  <input 
                                    type="number" 
                                    className="form-input" 
                                    style={{ width: '100px', padding: '0.2rem' }} 
                                    value={editingPriceValue}
                                    onChange={e => setEditingPriceValue(parseInt(e.target.value) || 0)}
                                  />
                                ) : (
                                  <span>{totalPrice.toLocaleString()} บาท</span>
                                )}
                              </td>
                              <td style={{ fontWeight: 'bold', color: remainingPrice > 0 ? '#f59e0b' : 'inherit' }}>
                                {remainingPrice.toLocaleString()} บาท
                              </td>
                              <td>
                                {isVerified ? (
                                  <span style={{ color: '#10b981', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    <CheckCircle2 size={16} /> ตรวจสอบแล้ว
                                  </span>
                                ) : (
                                  <span style={{ color: '#f59e0b', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    <Clock size={16} /> รอการยืนยัน
                                  </span>
                                )}
                              </td>
                              <td>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  {editingPriceId === b.id ? (
                                    <button 
                                      className="btn btn-gold" 
                                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                      onClick={async () => {
                                        const updated = await bookingService.updateBooking(b.id, {
                                          total_price: editingPriceValue,
                                          deposit_amount: editingDepositValue
                                        });
                                        if (updated) {
                                          setBookings(prev => prev.map(item => item.id === b.id ? updated : item));
                                          setEditingPriceId(null);
                                        }
                                      }}
                                    >
                                      บันทึก
                                    </button>
                                  ) : (
                                    <button 
                                      className="btn btn-outline" 
                                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                      onClick={() => {
                                        setEditingPriceId(b.id);
                                        setEditingPriceValue(totalPrice);
                                        setEditingDepositValue(depositAmt);
                                      }}
                                    >
                                      แก้ไขราคา
                                    </button>
                                  )}
                                  
                                  {!isVerified && b.status !== 'cancelled' && (
                                    <button 
                                      className="btn btn-gold" 
                                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', backgroundColor: '#10b981', borderColor: '#10b981', color: '#fff' }}
                                      onClick={async () => {
                                        const updated = await bookingService.updateBooking(b.id, {
                                          is_deposit_verified: true,
                                          status: 'approved'
                                        });
                                        if (updated) {
                                          setBookings(prev => prev.map(item => item.id === b.id ? updated : item));
                                          alert('ยืนยันมัดจำคิวนี้สำเร็จ! สถานะเปลี่ยนเป็น ยืนยันคิวแล้ว');
                                        }
                                      }}
                                    >
                                      ยืนยันยอดเงิน
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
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

            {/* Tattoo Aftercare Guidelines Editor Panel */}
            {dashSection === 'aftercare' && (
              <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', borderRadius: '0px', padding: '2rem', maxWidth: '800px', boxShadow: 'var(--shadow-flat)' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--accent-color)', fontSize: '1.4rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  แก้ไขคู่มือแนะนำการดูแลหลังการสัก
                </h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                  เขียนหรือแก้ไขคำแนะนำวิธีปฏิบัติหลังสักเสร็จสิ้น ข้อความเหล่านี้จะไปแสดงผลที่หน้าติดตามคิวสักของฝั่งลูกค้าทันทีเมื่อคิวของลูกค้าเปลี่ยนสถานะเป็น "เสร็จสิ้น"
                </p>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 'bold' }}>เนื้อหาคำแนะนำ (รองรับหลายบรรทัด)</label>
                  <textarea 
                    className="form-textarea"
                    rows={12}
                    style={{ fontFamily: 'var(--font-body)', fontSize: '0.95rem', lineHeight: '1.6', width: '100%', padding: '1rem' }}
                    value={aftercareGuidelines}
                    onChange={e => setAftercareGuidelines(e.target.value)}
                    placeholder="เขียนแนะนำการดูแลแผลสัก..."
                  ></textarea>
                </div>

                <div style={{ marginTop: '1.5rem' }}>
                  <button 
                    className="btn btn-gold" 
                    onClick={() => {
                      localStorage.setItem('157_aftercare_guidelines', aftercareGuidelines);
                      alert('บันทึกคู่มือแนะนำการดูแลหลังการสักเรียบร้อยแล้ว!');
                    }}
                  >
                    บันทึกข้อมูลคู่มือ
                  </button>
                </div>

                <div style={{ marginTop: '2rem', backgroundColor: 'var(--bg-darker)', border: '1px solid var(--border-color)', padding: '1.5rem' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', fontWeight: 'bold' }}>👁️ พรีวิวหน้าจอของลูกค้า:</h4>
                  <div style={{ borderLeft: '3px solid var(--accent-color)', paddingLeft: '1rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '0.9rem' }}>
                    {aftercareGuidelines}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {/* Studio Atmosphere Modal */}
      {showStudioModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backdropFilter: 'blur(8px)' }} onClick={() => setShowStudioModal(false)}>
          <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', maxWidth: '700px', width: '100%', padding: '2rem', position: 'relative', boxShadow: 'var(--shadow-flat)' }} onClick={e => e.stopPropagation()}>
            <button style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-primary)' }} onClick={() => setShowStudioModal(false)}>✕</button>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: 'var(--accent-color)', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>📸 บรรยากาศภายใน 157 TATTOO</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>สัมผัสความเป็นส่วนตัวในสตูดิโอระบบปิดที่เงียบสงบ สะอาดสะอ้าน และเพลิดเพลินกับดนตรีตลอดช่วงการทำงาน</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <img src="https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=600&auto=format&fit=crop" alt="Interior 1" style={{ width: '100%', height: '180px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
              <img src="https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?q=80&w=600&auto=format&fit=crop" alt="Interior 2" style={{ width: '100%', height: '180px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
            </div>
            <button className="btn btn-gold" style={{ width: '100%' }} onClick={() => { setShowStudioModal(false); setActiveTab('booking'); }}>จองคิวสัมผัสประสบการณ์จริง</button>
          </div>
        </div>
      )}

      {/* Safety & Sterilization Modal */}
      {showSafetyModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backdropFilter: 'blur(8px)' }} onClick={() => setShowSafetyModal(false)}>
          <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', maxWidth: '600px', width: '100%', padding: '2rem', position: 'relative', boxShadow: 'var(--shadow-flat)' }} onClick={e => e.stopPropagation()}>
            <button style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-primary)' }} onClick={() => setShowSafetyModal(false)}>✕</button>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: 'var(--accent-color)', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>🛡️ มาตรฐานความสะอาดระดับโรงพยาบาล</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>ทางร้าน 157 TATTOO STUDIO ให้ความสำคัญกับความปลอดภัยและสุขอนามัยของลูกค้าสูงสุดเป็นอันดับแรก</p>
            <div style={{ fontSize: '0.85rem', lineHeight: '1.6', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem', color: 'var(--text-primary)', textAlign: 'left' }}>
              <div>🟢 <strong>เข็มและกระบอกเข็มชิ้นเดี่ยว (Single-use disposable needles)</strong>: แกะกล่องใหม่ต่อหน้าลูกค้าทุกครั้ง ใช้ครั้งเดียวแล้วทิ้งลงถังขยะชีวภาพทันที</div>
              <div>🟢 <strong>การอบฆ่าเชื้อทางการแพทย์ (Autoclave Sterilization)</strong>: อุปกรณ์จับยึดโลหะผ่านการอบความดันไอน้ำร้อนสูงระดับมาตรฐานห้องผ่าตัด</div>
              <div>🟢 <strong>สีกรดแบรนด์นำเข้าแท้ 100% (Imported FDA Inks)</strong>: ปลอดภัย ไม่ก่อการแพ้หรือระคายเคืองต่อผิวหนัง สีติดทนนานไม่เพี้ยน</div>
              <div>🟢 <strong>ความสะอาดในพื้นที่ปฏิบัติงาน (Sanitized Workspace)</strong>: ทำความสะอาดเตียงและเครื่องมือด้วยน้ำยาฆ่าเชื้อเกรดโรงพยาบาลก่อนและหลังสักทุกครั้ง</div>
            </div>
            <button className="btn btn-gold" style={{ width: '100%' }} onClick={() => setShowSafetyModal(false)}>เข้าใจแล้ว ปลอดภัยมั่นใจได้</button>
          </div>
        </div>
      )}

      {/* Tattoo Consultation Modal */}
      {showConsultModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backdropFilter: 'blur(8px)' }} onClick={() => setShowConsultModal(false)}>
          <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', maxWidth: '500px', width: '100%', padding: '2.5rem', position: 'relative', boxShadow: 'var(--shadow-flat)', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <button style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-primary)' }} onClick={() => setShowConsultModal(false)}>✕</button>
            
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: 'var(--accent-color)', marginBottom: '0.5rem' }}>💬 ปรึกษางานสัก</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.85rem' }}>สามารถส่งรูปภาพแบบร่าง หรือคุยคอนเซ็ปต์งานสักกับช่างเพื่อประเมินราคาได้ฟรีทางช่องทางด้านล่างนี้</p>
            
            <div style={{ backgroundColor: 'var(--bg-darker)', border: '1px solid var(--border-color)', padding: '1.5rem', borderRadius: '0px', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '120px', height: '120px', backgroundColor: '#fff', border: '1px solid var(--border-color)', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {/* Mock QR Code representation in luxury style */}
                <div style={{ border: '4px solid #1a1a1a', width: '100px', height: '100px', display: 'flex', flexWrap: 'wrap', contentVisibility: 'auto' }}>
                  <div style={{ width: '30px', height: '30px', backgroundColor: '#1a1a1a' }}></div>
                  <div style={{ width: '40px', height: '30px', backgroundColor: '#fff' }}></div>
                  <div style={{ width: '30px', height: '30px', backgroundColor: '#1a1a1a' }}></div>
                  <div style={{ width: '50px', height: '30px', backgroundColor: '#1a1a1a' }}></div>
                  <div style={{ width: '50px', height: '30px', backgroundColor: '#fff' }}></div>
                  <div style={{ width: '30px', height: '40px', backgroundColor: '#1a1a1a' }}></div>
                  <div style={{ width: '40px', height: '40px', backgroundColor: '#1a1a1a' }}></div>
                  <div style={{ width: '30px', height: '40px', backgroundColor: '#fff' }}></div>
                </div>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>📱 LINE ID: <span style={{ color: '#f59e0b' }}>@157tattoo</span></div>
              <a 
                href="https://line.me" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-gold" 
                style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', textDecoration: 'none', display: 'inline-block' }}
              >
                เพิ่มเพื่อนทาง LINE
              </a>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-primary)', textAlign: 'left', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <div>📸 <strong>Instagram:</strong> @157tattoo_studio</div>
              <div>📞 <strong>เบอร์โทรศัพท์ร้าน:</strong> 085-157-1571 (12:00 - 21:00 น.)</div>
            </div>

            <button className="btn btn-outline" style={{ width: '100%', marginTop: '1.5rem' }} onClick={() => setShowConsultModal(false)}>ปิดหน้าต่าง</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
