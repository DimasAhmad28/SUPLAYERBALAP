import React, { useState, useEffect } from 'react';
import api from '../api';
import { Send, FileText, Smartphone, CheckCircle, Info, ShieldAlert, Copy, Check } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

function Reports({ user, appSettings }) {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  const [phone, setPhone] = useState(appSettings.owner_phone || '');
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    try {
      const { data } = await api.get('/warehouses');
      setWarehouses(data);
      if (user.role !== 'owner' && user.warehouse_id) {
        setSelectedWarehouse(user.warehouse_id.toString());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const generateMessage = () => {
    const warehouseName = warehouses.find(w => w.id.toString() === selectedWarehouse)?.name || 'Semua Gudang';
    const filteredProducts = selectedWarehouse 
      ? products.filter(p => p.warehouse_id.toString() === selectedWarehouse)
      : products;

    const date = new Date().toLocaleDateString('id-ID', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    let message = `📦 *LAPORAN STOK HARIAN* 📦\n`;
    message += `------------------------------------------\n`;
    message += `*Gudang:* ${warehouseName.toUpperCase()}\n`;
    message += `*Sistem:* ${appSettings.app_name}\n`;
    message += `*Tanggal:* ${date}\n`;
    message += `------------------------------------------\n\n`;
    message += `*RINCIAN BARANG:*\n\n`;

    filteredProducts.forEach((p, i) => {
      const statusText = p.stock <= p.min_stock ? '⚠️ MENIPIS' : '✅ AMAN';
      
      message += `*${i + 1}. ${p.name.toUpperCase()}*\n`;
      message += `   Stok: *${p.stock} ${p.unit}*\n`;
      message += `   Status: ${statusText}\n`;
      message += `   Harga: Rp ${p.price.toLocaleString()}\n`;
      message += `   --------------------------------\n`;
    });

    message += `\n_Laporan otomatis oleh ${appSettings.app_name}_`;
    return message;
  };

  const handleCopy = () => {
    const message = generateMessage();
    navigator.clipboard.writeText(message);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const sendWhatsApp = async () => {
    if (!phone) {
      alert('Masukkan nomor WhatsApp tujuan');
      return;
    }

    if (!selectedWarehouse && user.role === 'owner') {
      alert('Pilih gudang terlebih dahulu');
      return;
    }

    const message = generateMessage();

    // Jika ada token Fonnte, kirim via Fonnte
    if (appSettings.fonnte_token) {
      try {
        await api.post('/send-whatsapp', { 
          message, 
          target: phone // Gunakan nomor yang diinput atau ID grup
        });
        alert('Pesan berhasil dikirim otomatis via Fonnte!');
        return;
      } catch (err) {
        alert('Gagal via Fonnte, beralih ke WhatsApp Web...');
      }
    }

    const encodedMessage = encodeURIComponent(message);
    const formattedPhone = phone.startsWith('0') ? '62' + phone.slice(1) : phone;
    
    window.open(`https://wa.me/${formattedPhone}?text=${encodedMessage}`, '_blank');
  };

  const displayedProducts = selectedWarehouse 
    ? products.filter(p => p.warehouse_id.toString() === selectedWarehouse)
    : products;

  if (user && user.role === 'employee') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
        <div className="bg-red-50 p-6 rounded-[40px] text-red-500 mb-6">
          <ShieldAlert size={64} />
        </div>
        <h2 className="text-3xl font-black text-slate-800 mb-2">Akses Dibatasi</h2>
        <p className="text-slate-500 font-medium max-w-md">
          Mohon maaf, fitur pengiriman rekap stok hanya dapat diakses oleh Owner atau Admin Gudang.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Laporan WhatsApp</h2>
        <p className="text-slate-500 font-medium">Kirim ringkasan stok harian berdasarkan gudang pilihan Anda.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col justify-between hover-card">
            <div>
              <div className="bg-green-50 w-16 h-16 rounded-2xl flex items-center justify-center text-green-600 mb-8">
                <Smartphone size={32} />
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">Kirim Rekap Gudang</h3>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 ml-1">Pilih Gudang</label>
                  <select
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-green-600 transition-all font-bold text-slate-700"
                    value={selectedWarehouse}
                    onChange={e => setSelectedWarehouse(e.target.value)}
                    disabled={user.role !== 'owner'}
                  >
                    <option value="">-- Pilih Gudang --</option>
                    {warehouses.map(w => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 ml-1">Nomor WhatsApp Tujuan</label>
                  <input
                    type="text"
                    placeholder="Contoh: 08123456789"
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-green-600 transition-all font-bold"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                  />
                </div>
                <button
                  onClick={sendWhatsApp}
                  className="w-full bg-[#25D366] text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-[#20ba59] transition-all shadow-xl shadow-green-100 group"
                >
                  <Send size={22} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  Kirim Rekap {warehouses.find(w => w.id.toString() === selectedWarehouse)?.name || ''}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden h-full flex flex-col">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-slate-50 p-2.5 rounded-xl text-slate-400">
                  <FileText size={20} />
                </div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">Pratinjau Pesan</h3>
              </div>
              <button
                onClick={handleCopy}
                disabled={!selectedWarehouse && user.role === 'owner'}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all",
                  isCopied 
                    ? "bg-green-500 text-white" 
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                {isCopied ? <Check size={16} /> : <Copy size={16} />}
                {isCopied ? 'Tersalin!' : 'Salin Pesan'}
              </button>
            </div>
            
            <div className="flex-1 p-8 bg-slate-50/50">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-inner h-[500px] overflow-y-auto font-medium text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">
                <p className="font-black text-slate-800 text-base mb-1">*REKAP STOK - {(warehouses.find(w => w.id.toString() === selectedWarehouse)?.name || 'PILIH GUDANG').toUpperCase()}*</p>
                <p className="font-bold text-slate-700 mb-4">{appSettings.app_name.toUpperCase()}</p>
                
                {displayedProducts.length > 0 ? (
                  displayedProducts.map((p, i) => (
                    <div key={p.id} className="mb-6 pb-4 border-b border-slate-50 last:border-0">
                      <p className="font-black text-slate-800">{i + 1}. {p.name}</p>
                      <p className="flex items-center gap-2">
                        Stok: <span className={p.stock <= p.min_stock ? 'text-red-500 font-black' : 'font-bold'}>{p.stock} {p.unit}</span> 
                        | Status: {p.stock <= p.min_stock ? '⚠️ MENIPIS' : '✅ AMAN'}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 italic text-center py-20">Silakan pilih gudang untuk melihat pratinjau stok.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Reports;