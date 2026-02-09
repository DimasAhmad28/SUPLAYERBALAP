import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, ShoppingCart, ArrowDownCircle, ArrowUpCircle, Calendar, Package, DollarSign, X } from 'lucide-react';

function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    product_id: '',
    quantity: 1,
    type: 'out',
    total_price: 0
  });

  useEffect(() => {
    fetchSales();
    fetchProducts();
  }, []);

  const fetchSales = async () => {
    try {
      const { data } = await api.get('/sales');
      setSales(data);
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

  const handleProductChange = (id) => {
    const product = products.find(p => p.id === parseInt(id));
    setFormData({
      ...formData,
      product_id: id,
      total_price: product ? product.price * formData.quantity : 0
    });
  };

  const handleQuantityChange = (qty) => {
    const product = products.find(p => p.id === parseInt(formData.product_id));
    setFormData({
      ...formData,
      quantity: qty,
      total_price: product ? product.price * qty : 0
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions', formData);
      setIsModalOpen(false);
      fetchSales();
      fetchProducts();
      setFormData({ product_id: '', quantity: 1, type: 'out', total_price: 0 });
    } catch (err) {
      alert(err.response?.data?.message || 'Transaksi gagal');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Riwayat Transaksi</h2>
          <p className="text-slate-500 font-medium">Lacak semua aktivitas keluar masuk barang dagangan Anda.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-green-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-green-700 transition-all shadow-xl shadow-green-100 group"
        >
          <Plus size={22} className="group-hover:rotate-90 transition-transform duration-300" />
          Transaksi Baru
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 text-slate-400 text-[11px] uppercase font-black tracking-widest">
              <tr>
                <th className="px-8 py-5">Waktu & Tanggal</th>
                <th className="px-8 py-5">Nama Produk</th>
                <th className="px-8 py-5 text-center">Jenis</th>
                <th className="px-8 py-5 text-center">Jumlah</th>
                <th className="px-8 py-5 text-right">Total Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sales.map(sale => (
                <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                        <Calendar size={16} />
                      </div>
                      <span className="text-sm font-bold text-slate-600">
                        {new Date(sale.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6 font-black text-slate-800 group-hover:text-indigo-600 transition-colors">{sale.product_name}</td>
                  <td className="px-8 py-6 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      sale.type === 'in' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'
                    }`}>
                      {sale.type === 'in' ? <ArrowUpCircle size={14} /> : <ArrowDownCircle size={14} />}
                      {sale.type === 'in' ? 'Barang Masuk' : 'Penjualan'}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className="text-lg font-black text-slate-700">{sale.quantity}</span>
                    <span className="text-[10px] font-bold text-slate-400 ml-1 uppercase">{sale.product_unit || 'PCS'}</span>
                  </td>
                  <td className="px-8 py-6 text-right font-black text-slate-800">
                    {sale.total_price ? `Rp ${sale.total_price.toLocaleString()}` : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-green-600 text-white">
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 p-2 rounded-xl">
                  <ShoppingCart size={24} />
                </div>
                <h3 className="text-2xl font-black tracking-tight">Input Transaksi</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="bg-white/10 p-2 rounded-xl hover:bg-white/20 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-black text-slate-700 ml-1">
                  <Package size={16} className="text-green-600" /> Pilih Produk
                </label>
                <select
                  required
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-green-600 transition-all font-bold text-slate-700 appearance-none"
                  value={formData.product_id}
                  onChange={e => handleProductChange(e.target.value)}
                >
                  <option value="">-- Pilih Produk --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Sisa: {p.stock} {p.unit})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 ml-1">Jumlah</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-green-600 transition-all font-bold"
                    value={formData.quantity}
                    onChange={e => handleQuantityChange(parseInt(e.target.value) || 1)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 ml-1">Tipe Transaksi</label>
                  <select
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-green-600 transition-all font-bold text-slate-700 appearance-none"
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value})}
                  >
                    <option value="out">Keluar / Jual</option>
                    <option value="in">Masuk / Stok</option>
                  </select>
                </div>
              </div>

              {formData.type === 'out' && (
                <div className="bg-green-50 p-6 rounded-3xl border border-green-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-xl text-green-600">
                      <DollarSign size={20} />
                    </div>
                    <span className="text-sm font-bold text-green-700">Estimasi Total</span>
                  </div>
                  <span className="text-2xl font-black text-green-700">Rp {formData.total_price.toLocaleString()}</span>
                </div>
              )}

              <div className="pt-4 flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-[2] bg-green-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-green-700 transition-all shadow-xl shadow-green-100"
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sales;
