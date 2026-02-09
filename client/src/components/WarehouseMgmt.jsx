import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Building2, MapPin, X, Trash2 } from 'lucide-react';

function WarehouseMgmt() {
  const [warehouses, setWarehouses] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', location: '' });

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    const { data } = await api.get('/warehouses');
    setWarehouses(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/warehouses', formData);
    setIsModalOpen(false);
    setFormData({ name: '', location: '' });
    fetchWarehouses();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Manajemen Gudang</h2>
          <p className="text-slate-500 font-medium">Kelola lokasi penyimpanan barang Anda.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
        >
          <Plus size={22} />
          Tambah Gudang
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {warehouses.map(w => (
          <div key={w.id} className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 hover-card group">
            <div className="bg-indigo-50 w-14 h-14 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
              <Building2 size={28} />
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">{w.name}</h3>
            <div className="flex items-center text-slate-400 gap-2 mb-6">
              <MapPin size={16} />
              <span className="text-sm font-bold uppercase tracking-wider">{w.location}</span>
            </div>
            <div className="pt-6 border-t border-slate-50">
              <p className="text-xs font-black text-slate-300 uppercase tracking-widest">ID Gudang: #{w.id}</p>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-md overflow-hidden border border-slate-100">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-indigo-600 text-white">
              <h3 className="text-2xl font-black tracking-tight">Tambah Gudang Baru</h3>
              <button onClick={() => setIsModalOpen(false)} className="bg-white/10 p-2 rounded-xl hover:bg-white/20 transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 ml-1">Nama Gudang</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Gudang Surabaya"
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 ml-1">Lokasi / Alamat</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Jl. Industri No. 123"
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
              >
                Simpan Gudang
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WarehouseMgmt;
