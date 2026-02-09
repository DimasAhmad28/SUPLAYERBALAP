import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Lock, User, Package, ChevronRight, TrendingUp } from 'lucide-react';

function Login({ setUser, appSettings }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const { data } = await api.post('/login', { username, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      navigate('/');
    } catch (err) {
      setError('Kredensial tidak valid. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-[120px] opacity-50" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-50" />

      <div className="w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[40px] shadow-2xl overflow-hidden relative z-10 border border-slate-100">
        {/* Left Side - Form */}
        <div className="p-8 md:p-16 flex flex-col justify-center">
          <div className="mb-10 flex items-center space-x-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-200 flex items-center justify-center overflow-hidden w-12 h-12">
              {appSettings.logo_url ? (
                <img src={appSettings.logo_url} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <Package className="text-white" size={24} />
              )}
            </div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">{appSettings.app_name}</h1>
          </div>

          <div className="mb-10">
            <h2 className="text-4xl font-black text-slate-800 mb-3 tracking-tight">Selamat Datang</h2>
            <p className="text-slate-500 font-medium">Kelola inventori Anda dengan lebih cerdas dan cepat.</p>
          </div>
          
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl mb-8 text-sm font-bold border border-red-100 animate-in fade-in zoom-in duration-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Username</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                  <User size={20} />
                </span>
                <input
                  type="text"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-indigo-600 outline-none transition-all font-medium text-slate-700"
                  placeholder="Masukkan username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                  <Lock size={20} />
                </span>
                <input
                  type="password"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-indigo-600 outline-none transition-all font-medium text-slate-700"
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center space-x-2 group disabled:opacity-70"
            >
              <span>{isLoading ? 'Sedang Masuk...' : 'Masuk Sekarang'}</span>
              {!isLoading && <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>
          
          <div className="mt-12 pt-8 border-t border-slate-50 text-center">
            <p className="text-sm text-slate-400 font-medium italic">
              Silakan hubungi Owner jika Anda lupa kata sandi.
            </p>
          </div>
        </div>

        {/* Right Side - Visual */}
        <div className="hidden lg:block bg-indigo-600 relative overflow-hidden p-16">
          <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-500 rounded-full blur-[80px] opacity-50" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-700 rounded-full blur-[80px] opacity-50" />
          
          <div className="relative z-10 h-full flex flex-col justify-between text-white">
            <div className="space-y-6">
              <div className="inline-block px-4 py-2 bg-indigo-500/30 backdrop-blur-md rounded-full text-xs font-black uppercase tracking-widest border border-white/10">
                New Update v1.0
              </div>
              <h3 className="text-5xl font-black leading-tight tracking-tight">
                Kelola Bisnis <br />
                Dalam Satu <br />
                Genggaman.
              </h3>
              <p className="text-indigo-100 text-lg font-medium max-w-md">
                Pantau stok secara real-time, terima laporan otomatis, dan optimalkan performa karyawan Anda.
              </p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-xl rounded-[32px] p-8 border border-white/10">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-green-400 rounded-2xl flex items-center justify-center text-indigo-900 shadow-lg shadow-green-400/20">
                  <TrendingUp size={24} />
                </div>
                <div>
                  <p className="text-xs font-black text-indigo-200 uppercase tracking-widest">Growth Analytics</p>
                  <p className="text-xl font-bold">Penjualan Meningkat 24%</p>
                </div>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div className="h-full w-[70%] bg-green-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
