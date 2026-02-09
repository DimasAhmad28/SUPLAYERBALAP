import React, { useState } from 'react';
import api from '../api';
import { User, Lock, Save, CheckCircle, AlertCircle } from 'lucide-react';

function Profile({ user, setUser }) {
  const [username, setUsername] = useState(user.username);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password && password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok');
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await api.post('/profile/update', { username, password });
      setMessage(data.message);
      
      // Update local storage and state if only username changed
      if (!password) {
        const updatedUser = { ...user, username };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
      } else {
        // If password changed, user needs to re-login
        setTimeout(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memperbarui profil');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Pengaturan Akun</h2>
        <p className="text-slate-500 font-medium">Perbarui username dan password Anda di sini.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-black text-slate-700 ml-1">
                  <User size={16} className="text-indigo-600" /> Username Baru
                </label>
                <input
                  type="text"
                  required
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-bold"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 ml-1">
                    <Lock size={16} className="text-indigo-600" /> Password Baru
                  </label>
                  <input
                    type="password"
                    placeholder="Kosongkan jika tidak diubah"
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 ml-1">
                    <Lock size={16} className="text-indigo-600" /> Konfirmasi Password
                  </label>
                  <input
                    type="password"
                    placeholder="Ulangi password baru"
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              {message && (
                <div className="bg-green-50 text-green-600 p-4 rounded-2xl flex items-center gap-3 font-bold border border-green-100 animate-in zoom-in duration-300">
                  <CheckCircle size={20} />
                  {message}
                </div>
              )}

              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-3 font-bold border border-red-100 animate-in zoom-in duration-300">
                  <AlertCircle size={20} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50"
              >
                <Save size={22} />
                {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-50 p-8 rounded-[32px] border border-slate-100">
            <h3 className="text-lg font-black text-slate-800 mb-4">Informasi Keamanan</h3>
            <ul className="space-y-4 text-sm font-medium text-slate-500">
              <li>• Jika Anda mengubah password, sistem akan otomatis mengeluarkan Anda untuk keamanan.</li>
              <li>• Pastikan username baru belum digunakan oleh orang lain.</li>
              <li>• Gunakan kombinasi password yang kuat.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
