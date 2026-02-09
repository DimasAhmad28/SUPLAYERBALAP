import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, Search, X, Package, Tag, Layers, Database, Building2, Download, FileUp } from 'lucide-react';
import * as XLSX from 'xlsx';

function Inventory({ user }) {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importData, setImportData] = useState([]);
  const [importWarehouseId, setImportWarehouseId] = useState('');

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

        const result = [];
        // data[0] adalah header: Nama, Satuan, Kategori, Harga, Stok
        for (let i = 1; i < data.length; i++) {
          const row = data[i];
          if (!row || row.length === 0) continue;
          
          result.push({
            name: String(row[0] || '').trim(),
            unit: String(row[1] || 'pcs').trim(),
            category: String(row[2] || 'Umum').trim(),
            price: parseInt(row[3]) || 0,
            stock: parseInt(row[4]) || 0,
            min_stock: 5
          });
        }
        setImportData(result);
      } catch (err) {
        alert('Gagal membaca file. Pastikan formatnya benar.');
        console.error(err);
      }
    };
    reader.readAsBinaryString(file);
  };

  const processImport = async () => {
    if (!importWarehouseId && user.role === 'owner') {
      alert('Pilih gudang tujuan import');
      return;
    }

    try {
      for (const item of importData) {
        await api.post('/products', {
          ...item,
          warehouse_id: user.role === 'owner' ? importWarehouseId : user.warehouse_id
        });
      }
      alert(`Berhasil mengimport ${importData.length} barang!`);
      setIsImportModalOpen(false);
      setImportData([]);
      fetchProducts();
    } catch (err) {
      alert('Gagal mengimport beberapa barang');
    }
  };

  const downloadTemplate = () => {
    const csvContent = "Nama,Satuan,Kategori,Harga,Stok\nContoh Barang,pcs,Elektronik,15000,100";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "template_stok.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    category: '',
    unit: 'pcs',
    stock: 0,
    price: 0,
    min_stock: 5,
    warehouse_id: user.warehouse_id || ''
  });

  useEffect(() => {
    fetchProducts();
    if (user.role === 'owner') fetchWarehouses();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const { data } = await api.get('/warehouses');
      setWarehouses(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products', formData);
      setIsModalOpen(false);
      fetchProducts();
      setFormData({ id: null, name: '', category: '', unit: 'pcs', stock: 0, price: 0, min_stock: 5, warehouse_id: user.warehouse_id || '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      try {
        await api.delete(`/products/${id}`);
        fetchProducts();
      } catch (err) {
        alert(err.response?.data?.message || 'Gagal menghapus');
      }
    }
  };

  const handleDeleteAll = async () => {
    if (window.confirm('⚠️ PERINGATAN: Ini akan menghapus SELURUH data produk dan riwayat transaksi. Tindakan ini tidak bisa dibatalkan. Lanjutkan?')) {
      try {
        await api.delete('/products/all');
        fetchProducts();
        alert('Semua data produk telah dibersihkan.');
      } catch (err) {
        alert(err.response?.data?.message || 'Gagal menghapus semua data');
      }
    }
  };

  const [selectedWarehouse, setSelectedWarehouse] = useState('');

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.category.toLowerCase().includes(search.toLowerCase());
    const matchesWarehouse = selectedWarehouse ? p.warehouse_id.toString() === selectedWarehouse : true;
    return matchesSearch && matchesWarehouse;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Manajemen Inventori</h2>
          <p className="text-slate-500 font-medium">Kelola dan pantau stok barang Anda secara real-time.</p>
        </div>
        
        <div className="flex gap-3">
          {user.role === 'owner' && (
            <select
              className="bg-white border-2 border-slate-200 px-4 py-4 rounded-2xl font-bold text-slate-600 outline-none focus:border-indigo-600 cursor-pointer min-w-[200px]"
              value={selectedWarehouse}
              onChange={(e) => setSelectedWarehouse(e.target.value)}
            >
              <option value="">Semua Gudang</option>
              {warehouses.map(w => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          )}

          {user.role !== 'employee' && (
            <>
              {user.role === 'owner' && products.length > 0 && (
                <button 
                  onClick={handleDeleteAll}
                  className="bg-red-50 text-red-600 border-2 border-red-100 px-4 py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-red-100 transition-all shadow-sm group"
                  title="Hapus Semua Data Produk"
                >
                  <Trash2 size={22} />
                </button>
              )}
              <button 
                onClick={() => setIsImportModalOpen(true)}
                className="bg-white text-indigo-600 border-2 border-indigo-600 px-6 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-indigo-50 transition-all shadow-sm group"
              >
                <FileUp size={22} />
                <span className="hidden md:inline">Import</span>
              </button>
              <button 
                onClick={() => {
                  setFormData({ id: null, name: '', category: '', unit: 'pcs', stock: 0, price: 0, min_stock: 5, warehouse_id: user.warehouse_id || '' });
                  setIsModalOpen(true);
                }}
                className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 group"
              >
                <Plus size={22} className="group-hover:rotate-90 transition-transform duration-300" />
                <span className="hidden md:inline">Tambah Produk</span>
              </button>
            </>
          )}
        </div>
      </div>

      {isImportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-100">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-indigo-600 text-white">
              <div>
                <h3 className="text-2xl font-black tracking-tight">Import Data Barang</h3>
                <p className="text-indigo-100 text-sm font-medium">Upload file CSV untuk input massal.</p>
              </div>
              <button onClick={() => setIsImportModalOpen(false)} className="bg-white/10 p-2 rounded-xl hover:bg-white/20 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="bg-slate-50 p-6 rounded-3xl border-2 border-dashed border-slate-200 text-center">
                <p className="text-slate-500 font-medium mb-4 text-sm">Gunakan format: <span className="font-bold text-slate-700">Nama,Satuan,Kategori,Harga,Stok</span></p>
                <button 
                  onClick={downloadTemplate}
                  className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:underline mb-6"
                >
                  <Download size={18} /> Download Template CSV
                </button>
                <input 
                  type="file" 
                  accept=".csv, .xlsx, .xls" 
                  onChange={handleFileUpload}
                  className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-black file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 cursor-pointer"
                />
              </div>

              {importData.length > 0 && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <p className="font-black text-slate-700">{importData.length} Barang terdeteksi</p>
                    {user.role === 'owner' && (
                      <select
                        required
                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 font-bold text-sm"
                        value={importWarehouseId}
                        onChange={e => setImportWarehouseId(e.target.value)}
                      >
                        <option value="">Pilih Gudang Tujuan</option>
                        {warehouses.map(w => (
                          <option key={w.id} value={w.id}>{w.name}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="max-h-[200px] overflow-y-auto rounded-2xl border border-slate-100">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 sticky top-0">
                        <tr>
                          <th className="p-3">Nama</th>
                          <th className="p-3">Satuan</th>
                          <th className="p-3 text-right">Harga</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {importData.slice(0, 5).map((item, i) => (
                          <tr key={i}>
                            <td className="p-3 font-bold">{item.name}</td>
                            <td className="p-3 uppercase">{item.unit}</td>
                            <td className="p-3 text-right">Rp {item.price.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {importData.length > 5 && <p className="p-3 text-center text-slate-400 font-medium italic">...dan {importData.length - 5} barang lainnya</p>}
                  </div>
                  <button
                    onClick={processImport}
                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                  >
                    Mulai Import Sekarang
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="relative group">
        <span className="absolute inset-y-0 left-0 pl-5 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
          <Search size={20} />
        </span>
        <input
          type="text"
          placeholder="Cari berdasarkan nama produk atau kategori..."
          className="w-full pl-14 pr-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 outline-none transition-all shadow-sm font-medium"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 text-slate-400 text-[11px] uppercase font-black tracking-widest">
              <tr>
                <th className="px-8 py-5">Informasi Produk</th>
                <th className="px-8 py-5">Kategori</th>
                {user.role === 'owner' && <th className="px-8 py-5">Lokasi Gudang</th>}
                <th className="px-8 py-5 text-center">Stok</th>
                <th className="px-8 py-5 text-right">Harga Satuan</th>
                {user.role !== 'employee' && <th className="px-8 py-5 text-center">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredProducts.map(product => (
                <tr key={product.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 font-bold shadow-sm">
                        {product.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{product.name}</p>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-tighter">Min. Stok: {product.min_stock} {product.unit}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold uppercase tracking-wider">
                      {product.category || 'Umum'}
                    </span>
                  </td>
                  {user.role === 'owner' && (
                    <td className="px-8 py-6">
                      <span className="text-sm font-bold text-slate-600 flex items-center gap-1.5">
                        <Building2 size={14} className="text-indigo-400" />
                        {product.warehouse_name}
                      </span>
                    </td>
                  )}
                  <td className="px-8 py-6 text-center">
                    <div className="inline-flex flex-col items-center">
                      <span className={`text-lg font-black ${product.stock <= product.min_stock ? 'text-red-500' : 'text-slate-700'}`}>
                        {product.stock} <span className="text-xs font-bold text-slate-400">{product.unit}</span>
                      </span>
                      {product.stock <= product.min_stock && (
                        <span className="text-[10px] font-black text-red-400 uppercase">Menipis</span>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <p className="text-sm font-black text-slate-800">Rp {product.price.toLocaleString()}</p>
                  </td>
                  {user.role !== 'employee' && (
                    <td className="px-8 py-6">
                      <div className="flex justify-center gap-3">
                        <button 
                          onClick={() => { setFormData(product); setIsModalOpen(true); }}
                          className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-xl transition-all hover:scale-110"
                        >
                          <Edit2 size={18} />
                        </button>
                        {user.role === 'owner' && (
                          <button 
                            onClick={() => handleDelete(product.id)}
                            className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-all hover:scale-110"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-indigo-600 text-white">
              <h3 className="text-2xl font-black tracking-tight">
                {formData.id ? 'Edit Produk' : 'Produk Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="bg-white/10 p-2 rounded-xl hover:bg-white/20 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 ml-1">Nama Produk</label>
                  <input
                    type="text"
                    required
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 ml-1">Satuan (Manual)</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: pcs, dus, kg"
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-bold"
                    value={formData.unit}
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                  />
                </div>
              </div>

              {user.role === 'owner' && (
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 ml-1">Pilih Gudang</label>
                  <select
                    required
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-bold text-slate-700"
                    value={formData.warehouse_id}
                    onChange={e => setFormData({...formData, warehouse_id: e.target.value})}
                  >
                    <option value="">-- Pilih Gudang --</option>
                    {warehouses.map(w => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 ml-1">Kategori</label>
                <input
                  type="text"
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 ml-1">Stok Awal</label>
                  <input
                    type="number"
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                    value={formData.stock}
                    onChange={e => setFormData({...formData, stock: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 ml-1">Min. Stok</label>
                  <input
                    type="number"
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-medium"
                    value={formData.min_stock}
                    onChange={e => setFormData({...formData, min_stock: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 ml-1">Harga Jual (Rp)</label>
                <input
                  type="number"
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-600 transition-all font-black text-xl text-indigo-600"
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: parseInt(e.target.value) || 0})}
                />
              </div>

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
                  className="flex-[2] bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                >
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;
