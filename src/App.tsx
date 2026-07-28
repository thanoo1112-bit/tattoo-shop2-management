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
  Sliders,
  Check,
  X,
  Flame,
  Info,
  Sun,
  Moon
} from 'lucide-react';
import { bookingService, Booking, isSupabaseConfigured } from './supabase';
import confetti from 'canvas-confetti';

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'booking' | 'tracker' | 'login' | 'dashboard'>('home');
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
  const [submittedBooking, setSubmittedBooking] = useState<Booking | null>(null);

  // Auth States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Dashboard admin state
  const [dashSection, setDashSection] = useState<'bookings' | 'crm' | 'about'>('bookings');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState('');
  const [crmSearch, setCrmSearch] = useState('');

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

  // Handle image upload and base64 conversion
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('กรุณาเลือกไฟล์ภาพที่มีขนาดไม่เกิน 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Form Submission
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !customerPhone || !preferredDate) {
      alert('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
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
        medical_conditions: medicalConditions,
        image_url: imagePreview,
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
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง');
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

  // Save notes
  const saveNotes = async (id: string) => {
    try {
      const updated = await bookingService.updateStatus(
        id, 
        bookings.find(b => b.id === id)?.status || 'pending', 
        tempNotes
      );
      if (updated) {
        setBookings(prev => prev.map(b => b.id === id ? updated : b));
        setEditingNotesId(null);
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
            <a className={`nav-link ${activeTab === 'tracker' ? 'active' : ''}`} onClick={() => setActiveTab('tracker')}>ติดตามคิวสัก</a>
            {isLoggedIn ? (
              <>
                <a className="nav-link" onClick={() => setActiveTab('dashboard')}>แดชบอร์ดช่าง</a>
                <button className="nav-link" onClick={() => { setIsLoggedIn(false); setActiveTab('home'); }} style={{background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer'}}><LogOut size={16} /> ออกจากระบบ</button>
              </>
            ) : (
              <a className={`nav-link ${activeTab === 'login' ? 'active' : ''}`} onClick={() => setActiveTab('login')} style={{display: 'flex', alignItems: 'center', gap: '4px'}}><LogIn size={16} /> ช่างสักล็อกอิน</a>
            )}
            
            {/* Theme Toggle Button */}
            <button 
              onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')} 
              className="nav-link"
              style={{ background: 'none', border: '1px solid var(--border-color)', borderRadius: '0px', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0.4rem 0.6rem' }}
              title={themeMode === 'light' ? 'เปิดโหมดกลางคืน (Dark Mode)' : 'เปิดโหมดกลางวัน (Light Mode)'}
            >
              {themeMode === 'light' ? <Moon size={16} /> : <Sun size={16} style={{ color: '#f59e0b' }} />}
            </button>

            <a className="nav-link nav-link-btn" onClick={() => { setSubmittedBooking(null); setActiveTab('booking'); }}>จองคิวออนไลน์</a>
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
            <div className="bento-card large">
              <div className="bento-card-overlay"></div>
              <img 
                src="https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?q=80&w=1000&auto=format&fit=crop" 
                alt="Japanese Irezumi" 
                className="bento-card-bg"
              />
              <div className="bento-card-content">
                <span className="bento-tag">Featured Style</span>
                <h3 className="bento-title">Traditional Japanese Irezumi</h3>
                <p className="bento-desc">งานสไตล์ญี่ปุ่นโบราณ สีสด คมชัดลึก สวยสะกดตา ลงรายละเอียดประณีตเต็มแขน/เต็มหลัง</p>
              </div>
            </div>

            <div className="bento-card tall">
              <div className="bento-card-overlay"></div>
              <img 
                src="https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=1000&auto=format&fit=crop" 
                alt="Neo-Tribal & Cyberpunk" 
                className="bento-card-bg"
              />
              <div className="bento-card-content">
                <span className="bento-tag">Modern Art</span>
                <h3 className="bento-title">Cyberpunk Blackwork</h3>
                <p className="bento-desc">ลายเส้นทึบที่เฉียบคมและทรงพลัง ดีไซน์สตรีทล้ำสมัยสไตล์อนาคต</p>
              </div>
            </div>

            <div className="bento-card">
              <div className="bento-card-content">
                <div style={{ background: 'rgba(245, 158, 11, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.2rem' }}>
                  <Calendar style={{ color: '#f59e0b' }} />
                </div>
                <h3 className="bento-title" style={{ fontSize: '1.3rem' }}>จองออนไลน์ 24 ชม.</h3>
                <p className="bento-desc">กรอกรายละเอียดเพื่อจองวันเวลาที่สะดวก พร้อมช่างสามารถเข้าตรวจสอบระบบคิวงานได้ทันที</p>
              </div>
            </div>

            <div className="bento-card">
              <div className="bento-card-content">
                <div style={{ background: 'rgba(225, 29, 72, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.2rem' }}>
                  <Scissors style={{ color: '#e11d48' }} />
                </div>
                <h3 className="bento-title" style={{ fontSize: '1.3rem' }}>สะอาด ปลอดภัย 100%</h3>
                <p className="bento-desc">อุปกรณ์และเข็มสักผ่านการฆ่าเชื้อด้วยระบบสเตอริไลซ์มาตรฐานโรงพยาบาล สบายใจไร้กังวล</p>
              </div>
            </div>

            <div className="bento-card wide">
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

            <div className="bento-card wide">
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
                <label className="form-label">อัปโหลดภาพอ้างอิง/แบบร่าง (ขนาดไม่เกิน 2MB)</label>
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
                        await updateStatus(trackedBooking.id, 'cancelled');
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
            <div className="nav-logo" style={{ fontSize: '1.4rem' }}>
              <Flame size={24} style={{color: '#f59e0b'}} />
              157 <span>TATTOO</span>
            </div>
            
            <div className="sidebar-menu">
              <button 
                className={`sidebar-btn ${dashSection === 'bookings' ? 'active' : ''}`}
                onClick={() => setDashSection('bookings')}
              >
                <Calendar size={18} />
                จัดการคำขอจองคิว
              </button>
              <button 
                className={`sidebar-btn ${dashSection === 'crm' ? 'active' : ''}`}
                onClick={() => setDashSection('crm')}
              >
                <Users size={18} />
                ฐานข้อมูลลูกค้า (CRM)
              </button>
              <button 
                className={`sidebar-btn ${dashSection === 'about' ? 'active' : ''}`}
                onClick={() => setDashSection('about')}
              >
                <Sliders size={18} />
                ตั้งค่าร้าน & Supabase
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
                  {dashSection === 'about' && 'การตั้งค่าระบบฐานข้อมูล'}
                </h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.03)', padding: '0.5rem 1rem', border: 'var(--border-width) solid var(--border-color)' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: isSupabaseConfigured ? '#10b981' : '#f59e0b' }}></span>
                <span style={{ fontSize: '0.85rem' }}>
                  {isSupabaseConfigured ? 'Supabase Connected' : 'Local Storage Mode'}
                </span>
              </div>
            </header>

            {/* Bookings Queue Panel */}
            {dashSection === 'bookings' && (
              <div>
                {/* Stats Row */}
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {['all', 'pending', 'approved', 'completed', 'cancelled'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className="btn btn-outline"
                        style={{
                          padding: '0.4rem 0.85rem',
                          fontSize: '0.85rem',
                          borderColor: filterStatus === status ? 'var(--accent-color)' : 'var(--border-color)',
                          color: filterStatus === status ? 'var(--accent-color)' : 'var(--text-secondary)'
                        }}
                      >
                        {status === 'all' && 'ทั้งหมด'}
                        {status === 'pending' && 'รอตรวจสอบ'}
                        {status === 'approved' && 'ยืนยันแล้ว'}
                        {status === 'completed' && 'เสร็จสิ้น'}
                        {status === 'cancelled' && 'ยกเลิกแล้ว'}
                      </button>
                    ))}
                  </div>
                  <button className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }} onClick={loadAllBookings}>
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
                              <div style={{ display: 'flex', gap: '0.25rem' }}>
                                {b.status === 'pending' && (
                                  <button 
                                    className="btn btn-outline" 
                                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.2)' }}
                                    onClick={() => updateStatus(b.id, 'approved')}
                                    title="อนุมัติคิวจอง"
                                  >
                                    อนุมัติ
                                  </button>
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
                                {b.status !== 'cancelled' && b.status !== 'completed' && (
                                  <button 
                                    className="btn btn-outline" 
                                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', color: '#e11d48', borderColor: 'rgba(225, 29, 72, 0.2)' }}
                                    onClick={() => updateStatus(b.id, 'cancelled')}
                                    title="ยกเลิกคิว"
                                  >
                                    ยกเลิก
                                  </button>
                                )}
                                <button 
                                  className="btn btn-outline" 
                                  style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                                  onClick={() => deleteBooking(b.id)}
                                  title="ลบคิวนี้ออกจากระบบถาวร"
                                >
                                  ลบ
                                </button>
                              </div>
                              
                              {editingNotesId === b.id ? (
                                <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.25rem' }}>
                                  <input 
                                    type="text" 
                                    className="form-input" 
                                    style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}
                                    value={tempNotes}
                                    onChange={e => setTempNotes(e.target.value)}
                                    placeholder="โน้ตช่างสัก..."
                                  />
                                  <button className="btn btn-gold" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }} onClick={() => saveNotes(b.id)}><Check size={12} /></button>
                                  <button className="btn btn-outline" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }} onClick={() => setEditingNotesId(null)}><X size={12} /></button>
                                </div>
                              ) : (
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '0.25rem' }}>
                                  <span>โน้ต: {b.artist_notes || '-'}</span>
                                  <button 
                                    style={{ background: 'none', border: 'none', color: 'var(--accent-color)', cursor: 'pointer', fontSize: '0.75rem', textDecoration: 'underline' }}
                                    onClick={() => { setEditingNotesId(b.id); setTempNotes(b.artist_notes || ''); }}
                                  >
                                    แก้ไข
                                  </button>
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

            {/* Database & Setup Guide Panel */}
            {dashSection === 'about' && (
              <div style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-width) solid var(--border-color)', borderRadius: '0px', padding: '2.5rem', maxWidth: '800px', lineHeight: '1.6' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--accent-color)', fontSize: '1.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  ระบบฐานข้อมูลปัจจุบัน
                </h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                  ระบบเว็บแอปพลิเคชัน 157 TATTOO เขียนขึ้นมาให้มีความยืดหยุ่นในการเก็บข้อมูล โดยเมื่ออัปโหลดขึ้น GitHub/Vercel สามารถป้อน API Key ของ **Supabase** ทาง Environment Variables ได้ทันที
                </p>

                <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: '0px', padding: '1rem 1.5rem', marginBottom: '2rem' }}>
                  <h4 style={{ color: 'var(--accent-color)', fontSize: '1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}><Info size={16} /> โหมดทดลองใช้งานปัจจุบัน:</h4>
                  <p style={{ fontSize: '0.9rem' }}>
                    {isSupabaseConfigured 
                      ? 'คุณเชื่อมต่อฐานข้อมูล Supabase สำเร็จแล้ว ข้อมูลจะถูกเก็บในระบบคลาวด์' 
                      : 'ระบบตรวจไม่พบ Supabase Credentials (VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY ใน environment variables) จึงสลับมาใช้งานระบบบันทึกข้อมูลจำลองบนเบราว์เซอร์ (LocalStorage) อัตโนมัติ เพื่อให้ระบบหลังบ้านและหน้าบ้านทดสอบใช้งานได้ 100%'}
                  </p>
                </div>

                <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--accent-slate)', fontSize: '1.4rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  วิธีเชื่อมต่อ Supabase & เผยแพร่เว็บ
                </h3>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                  การนำโค้ดขึ้น GitHub และเผยแพร่บน Vercel ให้เปิดใช้งานการเชื่อมต่อฐานข้อมูลโดยสร้างตาราง SQL ต่อไปนี้ในเครื่องมือรัน SQL ของ Supabase:
                </p>
                
                <pre style={{ backgroundColor: 'var(--bg-darker)', color: '#10b981', padding: '1rem', borderRadius: '0px', fontSize: '0.8rem', overflowX: 'auto', border: '1px solid var(--border-color)', fontFamily: 'monospace' }}>
{`CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  tattoo_style TEXT NOT NULL,
  placement TEXT NOT NULL,
  size_cm INTEGER NOT NULL,
  preferred_date TEXT NOT NULL,
  preferred_time TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  artist_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- เปิดเผยการทำงานร่วมกับนโยบาย RLS (หรือเปิดชั่วคราวเพื่อใช้งานสาธารณะ)
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public full access" ON bookings FOR ALL USING (true);`}
                </pre>
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
