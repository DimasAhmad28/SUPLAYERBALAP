import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Sales from './components/Sales';
import Reports from './components/Reports';
import WarehouseMgmt from './components/WarehouseMgmt';
import UserMgmt from './components/UserMgmt';
import AppSettings from './components/AppSettings';
import Profile from './components/Profile';
import api from './api';
import { LogOut, Package, LayoutDashboard, History, FileText, Menu, X, User as UserIcon, Building2, Users, Settings as SettingsIcon, Bell, Send, UserCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

const NavLink = ({ to, icon: Icon, children, onClick }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group",
        isActive 
          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" 
          : "text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
      )}
    >
      <Icon size={20} className={cn(isActive ? "text-white" : "text-slate-400 group-hover:text-indigo-600")} />
      <span className="font-semibold">{children}</span>
    </Link>
  );
};

function AppContent() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [appSettings, setAppSettings] = useState({ app_name: 'StokKu', logo_url: '', owner_phone: '', report_time: '17:00', auto_report_enabled: 1 });
  const [showAutoReport, setShowAutoReport] = useState(false);
  const [lastReportDate, setLastReportDate] = useState('');
  const location = useLocation();

  useEffect(() => {
    fetchSettings();
    window.addEventListener('settingsUpdated', fetchSettings);

    const timer = setInterval(() => {
      checkSchedule();
    }, 30000); // Check every 30 seconds

    return () => {
      window.removeEventListener('settingsUpdated', fetchSettings);
      clearInterval(timer);
    };
  }, [appSettings.report_time, appSettings.auto_report_enabled, lastReportDate]);

  // Update Page Title and Favicon dynamically
  useEffect(() => {
    if (appSettings.app_name) {
      document.title = appSettings.app_name;
    }
    
    const favicon = document.getElementById('favicon');
    if (favicon && appSettings.logo_url) {
      favicon.href = appSettings.logo_url;
    } else if (favicon) {
      favicon.href = 'https://cdn-icons-png.flaticon.com/512/407/407826.png'; // Default icon
    }
  }, [appSettings]);

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/settings');
      setAppSettings(data);
    } catch (err) {
      console.error('Gagal memuat pengaturan');
    }
  };

  const checkSchedule = () => {
    if (!appSettings.report_time || user.role === 'employee' || !appSettings.auto_report_enabled) return;

    const now = new Date();
    const currentTime = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
    const currentDate = now.toLocaleDateString('id-ID');

    if (currentTime === appSettings.report_time && lastReportDate !== currentDate) {
      setShowAutoReport(true);
    }
  };

  const handleSendAutoReport = async () => {
    try {
      const { data: products } = await api.get('/products');
      const lowStock = products.filter(p => p.stock <= p.min_stock);
      
      if (lowStock.length === 0) {
        alert('Tidak ada stok menipis hari ini. Laporan tidak dikirim.');
        setShowAutoReport(false);
        setLastReportDate(new Date().toLocaleDateString('id-ID'));
        return;
      }

      const dateStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      let message = `🚨 *PEMBERITAHUAN STOK MENIPIS* 🚨\n`;
      message += `━━━━━━━━━━━━━━━━━━━━\n`;
      message += `🏪 *Sistem:* ${appSettings.app_name}\n`;
      message += `📅 *Tanggal:* ${dateStr}\n`;
      message += `━━━━━━━━━━━━━━━━━━━━\n\n`;
      message += `⚠️ *DAFTAR BARANG KRITIS:*\n\n`;
      
      lowStock.forEach((p, i) => {
        message += `${i + 1}. *${p.name.toUpperCase()}*\n`;
        message += `   ❗ Sisa: *${p.stock} ${p.unit}*\n`;
        message += `   📉 Batas: ${p.min_stock} ${p.unit}\n`;
        message += `   ───────────────\n`;
      });

      message += `\n📢 _Mohon segera lakukan restok barang di atas. Terima kasih._`;
      
      // Bersihkan nomor HP dari karakter yang tidak diinginkan
      let phone = appSettings.owner_phone.replace(/[^0-9]/g, '');
      if (phone.startsWith('0')) {
        phone = '62' + phone.slice(1);
      }

      const encodedMessage = encodeURIComponent(message);
      // Gunakan api.whatsapp.com yang lebih stabil daripada wa.me
      window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encodedMessage}`, '_blank');
      
      setLastReportDate(new Date().toLocaleDateString('id-ID'));
      setShowAutoReport(false);
    } catch (err) {
      console.error('Gagal mengirim laporan otomatis');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  if (!user && location.pathname !== '/login') {
    return <Navigate to="/login" />;
  }

  const AppLogo = ({ size = 20, className = "" }) => (
    <div className={cn("bg-indigo-600 rounded-lg shadow-md shadow-indigo-100 flex items-center justify-center overflow-hidden bg-white", className)}>
      {appSettings.logo_url ? (
        <img 
          src={appSettings.logo_url} 
          alt="Logo" 
          className="w-full h-full object-contain p-0.5" 
          onError={(e) => {
            e.target.onerror = null; 
            e.target.src = 'https://cdn-icons-png.flaticon.com/512/407/407826.png'; // Fallback icon
          }}
        />
      ) : (
        <Package className="text-white" size={size} />
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {user && location.pathname !== '/login' && (
        <>
          {/* Mobile Header */}
          <div className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-50">
            <div className="flex items-center space-x-2">
              <AppLogo size={16} className="w-8 h-8" />
              <h1 className="font-bold text-xl text-slate-800 uppercase tracking-tighter">{appSettings.app_name}</h1>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/profile" className="p-2 bg-slate-50 rounded-lg text-slate-600 hover:text-indigo-600">
                <UserIcon size={20} />
              </Link>
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <aside className={cn(
            "fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out md:relative md:translate-x-0",
            isMenuOpen ? "translate-x-0" : "-translate-x-full"
          )}>
            <div className="flex flex-col h-full p-6">
              <div className="flex items-center space-x-3 mb-10 px-2">
                <AppLogo size={20} className="w-10 h-10" />
                <div className="overflow-hidden">
                  <h1 className="text-xl font-black text-slate-800 tracking-tighter truncate leading-none uppercase">{appSettings.app_name}</h1>
                  <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mt-1">Inventory Pro</p>
                </div>
              </div>

              <nav className="flex-1 space-y-2 overflow-y-auto">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-4">Menu Utama</p>
                <NavLink to="/" icon={LayoutDashboard} onClick={() => setIsMenuOpen(false)}>Dashboard</NavLink>
                <NavLink to="/inventory" icon={Package} onClick={() => setIsMenuOpen(false)}>Inventory</NavLink>
                <NavLink to="/sales" icon={History} onClick={() => setIsMenuOpen(false)}>Riwayat Jual</NavLink>
                {user.role !== 'employee' && (
                  <NavLink to="/reports" icon={FileText} onClick={() => setIsMenuOpen(false)}>Laporan WA</NavLink>
                )}

                {user.role === 'owner' && (
                  <>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-8 mb-2 px-4">Manajemen Bisnis</p>
                    <NavLink to="/warehouses" icon={Building2} onClick={() => setIsMenuOpen(false)}>Kelola Gudang</NavLink>
                    <NavLink to="/staff" icon={Users} onClick={() => setIsMenuOpen(false)}>Kelola Staf</NavLink>
                    <NavLink to="/settings" icon={SettingsIcon} onClick={() => setIsMenuOpen(false)}>Pengaturan App</NavLink>
                  </>
                )}
              </nav>

              <div className="mt-auto pt-6 border-t border-slate-100">
                <div className="bg-slate-50 rounded-2xl p-4 mb-4">
                  <Link to="/profile" className="flex items-center space-x-3 mb-3 p-2 hover:bg-white rounded-xl transition-all group">
                    <div className="bg-white p-2 rounded-lg shadow-sm group-hover:bg-indigo-50">
                      <UserIcon size={18} className="text-indigo-600" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-bold text-slate-800 truncate">{user.username}</p>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">{user.role}</p>
                    </div>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center justify-center space-x-2 w-full py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all"
                  >
                    <LogOut size={16} />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {isMenuOpen && (
            <div 
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-30 md:hidden"
              onClick={() => setIsMenuOpen(false)}
            />
          )}
        </>
      )}

      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-4 md:p-8 lg:p-10">
          <Routes>
            <Route path="/login" element={<Login setUser={setUser} appSettings={appSettings} />} />
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/inventory" element={<PrivateRoute><Inventory user={user} /></PrivateRoute>} />
            <Route path="/sales" element={<PrivateRoute><Sales /></PrivateRoute>} />
            <Route path="/reports" element={<PrivateRoute><Reports user={user} appSettings={appSettings} /></PrivateRoute>} />
            <Route path="/warehouses" element={<PrivateRoute><WarehouseMgmt /></PrivateRoute>} />
            <Route path="/staff" element={<PrivateRoute><UserMgmt /></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><AppSettings /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><Profile user={user} setUser={setUser} /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </main>

      {/* Auto Report Modal */}
      {showAutoReport && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 transform animate-in zoom-in duration-300">
            <div className="p-8 bg-indigo-600 text-white relative">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Bell size={120} />
              </div>
              <div className="relative z-10">
                <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-4">
                  <Bell size={24} />
                </div>
                <h3 className="text-2xl font-black tracking-tight mb-2 text-white">Waktunya Laporan!</h3>
                <p className="text-indigo-100 font-medium">Sistem menjadwalkan pengiriman rekap stok menipis pada jam ini ({appSettings.report_time}).</p>
              </div>
            </div>
            <div className="p-8 space-y-4">
              <button
                onClick={handleSendAutoReport}
                className="w-full bg-[#25D366] text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-[#20ba59] transition-all shadow-xl shadow-green-100 group"
              >
                <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                Kirim ke WhatsApp Sekarang
              </button>
              <button
                onClick={() => {
                  setShowAutoReport(false);
                  setLastReportDate(new Date().toLocaleDateString('id-ID'));
                }}
                className="w-full py-4 text-slate-400 font-bold hover:text-slate-600 transition-colors"
              >
                Ingatkan Besok Saja
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
