import React, { useState, useEffect } from 'react';
import api from '../api';
import { Save, Globe, Image as ImageIcon, CheckCircle, Clock, Smartphone } from 'lucide-react';

function AppSettings() {
  const [settings, setSettings] = useState({ 
    app_name: '', 
    logo_url: '', 
    owner_phone: '', 
    report_time: '17:00',
    auto_report_enabled: 1
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    const { data } = await api.get('/settings');
    setSettings(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/settings', settings);
      setMessage('Pengaturan berhasil disimpan! Sistem penjadwalan diperbarui.');
      setTimeout(() => setMessage(''), 3000);
      window.dispatchEvent(new Event('settingsUpdated'));
    } catch (err) {
      alert('Gagal menyimpan pengaturan');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Pengaturan Aplikasi</h2>
        <p className="text-slate-500 font-medium">Kustomisasi identitas dan penjadwalan laporan otomatis.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 ml-1">
                    <Globe size={16} className="text-indigo-600" /> Nama Aplikasi
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-bold text-lg"
                    value={settings.app_name}
                    onChange={e => setSettings({...settings, app_name: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 ml-1">
                    <Smartphone size={16} className="text-green-600" /> No. WhatsApp Owner
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: 08123456789"
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-green-600 transition-all font-bold"
                    value={settings.owner_phone}
                    onChange={e => setSettings({...settings, owner_phone: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 ml-1">
                    <Clock size={16} className="text-orange-600" /> Jam Laporan Otomatis
                  </label>
                  <div className="flex gap-4 items-center">
                    <input
                      type="time"
                      required
                      className="flex-1 p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-orange-500 transition-all font-bold"
                      value={settings.report_time}
                      onChange={e => setSettings({...settings, report_time: e.target.value})}
                    />
                    <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border-2 border-transparent">
                      <label className="switch relative inline-block w-12 h-6">
                        <input 
                          type="checkbox" 
                          className="opacity-0 w-0 h-0"
                          checked={settings.auto_report_enabled === 1}
                          onChange={e => setSettings({...settings, auto_report_enabled: e.target.checked ? 1 : 0})}
                        />
                        <span className={`slider round absolute cursor-pointer top-0 left-0 right-0 bottom-0 rounded-full transition-all duration-300 ${settings.auto_report_enabled ? 'bg-green-500' : 'bg-slate-300'}`}>
                          <span className={`absolute h-4 w-4 left-1 bottom-1 bg-white rounded-full transition-all duration-300 ${settings.auto_report_enabled ? 'translate-x-6' : ''}`} />
                        </span>
                      </label>
                      <span className={`text-xs font-black uppercase ${settings.auto_report_enabled ? 'text-green-600' : 'text-slate-400'}`}>
                        {settings.auto_report_enabled ? 'AKTIF' : 'MATI'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 ml-1">
                    <ImageIcon size={16} className="text-indigo-600" /> URL Logo (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="https://link-gambar.com/logo.png"
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                    value={settings.logo_url}
                    onChange={e => setSettings({...settings, logo_url: e.target.value})}
                  />
                </div>
              </div>

              <div className="p-6 bg-green-50 rounded-3xl space-y-6 border border-green-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-green-600 p-2 rounded-xl text-white">
                    <Smartphone size={20} />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800">Integrasi Fonnte (Otomatis)</h3>
                    <p className="text-xs text-slate-500 font-medium">Agar pesan terkirim otomatis ke grup tanpa klik.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 ml-1 uppercase tracking-wider">Fonnte API Token</label>
                    <input
                      type="password"
                      placeholder="Masukkan Token Fonnte"
                      className="w-full p-4 bg-white border-2 border-transparent rounded-2xl outline-none focus:border-green-600 transition-all font-medium text-sm"
                      value={settings.fonnte_token}
                      onChange={e => setSettings({...settings, fonnte_token: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 ml-1 uppercase tracking-wider">ID Grup / No. Tujuan</label>
                    <input
                      type="text"
                      placeholder="Contoh: 12036302xxx@g.us atau 0812xxx"
                      className="w-full p-4 bg-white border-2 border-transparent rounded-2xl outline-none focus:border-green-600 transition-all font-medium text-sm"
                      value={settings.target_group}
                      onChange={e => setSettings({...settings, target_group: e.target.value})}
                    />
                  </div>
                </div>
                <p className="text-[10px] text-green-700 font-bold leading-relaxed italic">
                  * Dapatkan Token di fonnte.com. Untuk grup, pastikan bot Fonnte sudah masuk ke grup tersebut.
                </p>
              </div>

              {message && (
                <div className="bg-green-50 text-green-600 p-4 rounded-2xl flex items-center gap-3 font-bold border border-green-100 animate-in zoom-in duration-300">
                  <CheckCircle size={20} />
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
              >
                <Save size={22} />
                Simpan Pengaturan
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-600 p-8 rounded-[32px] text-white shadow-xl shadow-indigo-100">
            <h3 className="text-xl font-black mb-4">Cara Kerja Penjadwalan</h3>
            <ul className="space-y-4 text-sm font-medium text-indigo-100">
              <li className="flex gap-3">
                <div className="bg-white/20 p-1 rounded-md h-fit mt-1">1</div>
                <span>Atur jam laporan (misal: 17:00 saat toko akan tutup).</span>
              </li>
              <li className="flex gap-3">
                <div className="bg-white/20 p-1 rounded-md h-fit mt-1">2</div>
                <span>Pastikan nomor WhatsApp Owner sudah benar.</span>
              </li>
              <li className="flex gap-3">
                <div className="bg-white/20 p-1 rounded-md h-fit mt-1">3</div>
                <span>Sistem akan memunculkan jendela konfirmasi otomatis di jam tersebut untuk mengirim rekap stok menipis.</span>
              </li>
            </ul>
          </div>

          <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 text-center">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Status Penjadwalan</p>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-full font-black text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Aktif: Setiap Hari {settings.report_time}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AppSettings;
