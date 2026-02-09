import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, UserPlus, X, Trash2, Shield, Building2 } from 'lucide-react';

function UserMgmt() {
  const [users, setUsers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ 
    username: '', 
    password: '', 
    role: 'employee', 
    warehouse_id: '' 
  });

  useEffect(() => {
    fetchUsers();
    fetchWarehouses();
  }, []);

  const fetchUsers = async () => {
    const { data } = await api.get('/users');
    setUsers(data);
  };

  const fetchWarehouses = async () => {
    const { data } = await api.get('/warehouses');
    setWarehouses(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', formData);
      setIsModalOpen(false);
      setFormData({ username: '', password: '', role: 'employee', warehouse_id: '' });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah user');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus akun ini?')) {
      await api.delete(`/users/${id}`);
      fetchUsers();
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Manajemen Staf</h2>
          <p className="text-slate-500 font-medium">Buat akun untuk karyawan di gudang tertentu.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
        >
          <UserPlus size={22} />
          Tambah Staf
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 text-slate-400 text-[11px] uppercase font-black tracking-widest">
            <tr>
              <th className="px-8 py-5">Username</th>
              <th className="px-8 py-5">Role</th>
              <th className="px-8 py-5">Wilayah Tugas (Gudang)</th>
              <th className="px-8 py-5 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-8 py-6 font-bold text-slate-800">{u.username}</td>
                <td className="px-8 py-6">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    u.role === 'owner' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    <Shield size={12} />
                    {u.role}
                  </span>
                </td>
                <td className="px-8 py-6 font-medium text-slate-500">
                  {u.role === 'owner' ? 'Seluruh Gudang' : (u.warehouse_name || 'Belum Ditentukan')}
                </td>
                <td className="px-8 py-6 text-center">
                  {u.role !== 'owner' && (
                    <button 
                      onClick={() => handleDelete(u.id)}
                      className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-md overflow-hidden border border-slate-100">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-indigo-600 text-white">
              <h3 className="text-2xl font-black tracking-tight">Tambah Staf Baru</h3>
              <button onClick={() => setIsModalOpen(false)} className="bg-white/10 p-2 rounded-xl hover:bg-white/20 transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 ml-1">Username</label>
                <input
                  type="text"
                  required
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                  value={formData.username}
                  onChange={e => setFormData({...formData, username: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 ml-1">Password</label>
                <input
                  type="password"
                  required
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 ml-1">Role</label>
                <select
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-bold"
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value})}
                >
                  <option value="employee">Employee / Karyawan</option>
                  <option value="admin">Admin Gudang</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 ml-1">Tugaskan ke Gudang</label>
                <select
                  required
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-bold"
                  value={formData.warehouse_id}
                  onChange={e => setFormData({...formData, warehouse_id: e.target.value})}
                >
                  <option value="">-- Pilih Gudang --</option>
                  {warehouses.map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
              >
                Buat Akun Staf
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserMgmt;
