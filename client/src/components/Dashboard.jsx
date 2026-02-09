import React, { useState, useEffect } from 'react';
import api from '../api';
import { AlertTriangle, Package, TrendingUp, DollarSign, ArrowUpRight, ArrowDownRight, History } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover-card group">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl ${color} transition-transform group-hover:scale-110 duration-300`}>
        <Icon size={24} />
      </div>
      {trend && (
        <span className={`flex items-center text-xs font-bold px-2 py-1 rounded-lg ${trend > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
          {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <p className="text-2xl font-bold text-slate-800 tracking-tight">{value}</p>
    </div>
  </div>
);

function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStock: [],
    totalSales: 0,
    revenue: 0,
    recentSales: []
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, salesRes] = await Promise.all([
        api.get('/products'),
        api.get('/sales')
      ]);

      const products = productsRes.data;
      const sales = salesRes.data;

      const lowStock = products.filter(p => p.stock <= p.min_stock);
      const revenue = sales.reduce((acc, curr) => acc + (curr.total_price || 0), 0);

      setStats({
        totalProducts: products.length,
        lowStock,
        totalSales: sales.length,
        revenue,
        recentSales: sales.slice(0, 5)
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Ringkasan Bisnis</h2>
          <p className="text-slate-500 font-medium">Selamat datang kembali! Berikut adalah statistik hari ini.</p>
        </div>
        <div className="flex items-center space-x-2 bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
          <button className="px-4 py-2 text-sm font-bold text-indigo-600 bg-indigo-50 rounded-xl">Hari Ini</button>
          <button className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-slate-600">Minggu Ini</button>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Produk" 
          value={stats.totalProducts} 
          icon={Package} 
          color="bg-blue-50 text-blue-600" 
          trend={12}
        />
        <StatCard 
          title="Stok Menipis" 
          value={stats.lowStock.length} 
          icon={AlertTriangle} 
          color="bg-orange-50 text-orange-600" 
          trend={-5}
        />
        <StatCard 
          title="Total Transaksi" 
          value={stats.totalSales} 
          icon={TrendingUp} 
          color="bg-green-50 text-green-600" 
          trend={8}
        />
        <StatCard 
          title="Total Pendapatan" 
          value={`Rp ${stats.revenue.toLocaleString()}`} 
          icon={DollarSign} 
          color="bg-indigo-50 text-indigo-600" 
          trend={15}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Low Stock Alerts */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <AlertTriangle size={20} className="text-orange-500" />
              Peringatan Stok Menipis
            </h3>
            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full uppercase">
              Perlu Restok
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 text-slate-400 text-[11px] uppercase font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-4">Nama Produk</th>
                  <th className="px-6 py-4 text-center">Stok</th>
                  <th className="px-6 py-4 text-center">Batas</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stats.lowStock.length > 0 ? (
                  stats.lowStock.map(product => (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{product.name}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-black text-red-500">{product.stock} <span className="text-[10px] text-slate-400">{product.unit}</span></span>
                      </td>
                      <td className="px-6 py-4 text-center text-slate-400 text-sm font-medium">{product.min_stock} {product.unit}</td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-xs font-bold text-indigo-600 hover:underline">Restok Sekarang</button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-400 italic">
                      <div className="flex flex-col items-center">
                        <Package size={40} className="mb-2 opacity-20" />
                        <p>Semua stok dalam kondisi aman.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <History size={20} className="text-indigo-500" />
            Aktivitas Terakhir
          </h3>
          <div className="space-y-6">
            {stats.recentSales.map((sale, i) => (
              <div key={i} className="flex items-start space-x-4 relative">
                {i !== stats.recentSales.length - 1 && (
                  <div className="absolute left-4 top-10 bottom-0 w-0.5 bg-slate-100" />
                )}
                <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  sale.type === 'in' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                }`}>
                  {sale.type === 'in' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate">{sale.product_name}</p>
                  <p className="text-xs text-slate-400 font-medium">
                    {sale.type === 'in' ? 'Stok Masuk' : 'Penjualan'} • {sale.quantity} pcs
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-700">
                    {sale.total_price ? `Rp ${sale.total_price.toLocaleString()}` : '-'}
                  </p>
                  <p className="text-[10px] text-slate-300 font-bold uppercase">
                    {new Date(sale.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
