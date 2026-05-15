'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  X, 
  Loader2,
  Package,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  created_at: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (res.ok) setProducts(data);
      else throw new Error(data.error);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setName(product.name);
      setPrice(product.price.toString());
      setStock(product.stock.toString());
    } else {
      setEditingProduct(null);
      setName('');
      setPrice('');
      setStock('');
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      price: parseFloat(price),
      stock: parseInt(stock),
    };

    try {
      setLoading(true);
      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsModalOpen(false);
        fetchProducts();
      } else {
        const data = await res.json();
        throw new Error(data.error);
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;

    try {
      setLoading(true);
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) fetchProducts();
      else throw new Error('Erro ao excluir');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#141414]">Estoque de Produtos</h1>
          <p className="text-gray-500 mt-1">Gerencie seu inventário de forma eficiente.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-[#141414] text-white px-6 py-3 rounded-2xl font-medium flex items-center gap-2 hover:bg-gray-800 transition-all shadow-lg shadow-black/5"
        >
          <Plus className="w-5 h-5" />
          Novo Produto
        </button>
      </header>

      {/* Grid Header */}
      <div className="grid grid-cols-[1fr_150px_150px_100px] gap-4 px-6 py-3 border-b border-[#141414]/10">
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest italic serif">Nome do Produto</span>
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest italic serif">Preço Unitário</span>
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest italic serif">Estoque</span>
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest italic serif text-right">Ações</span>
      </div>

      {loading && products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
          <p className="text-gray-400 text-sm font-medium">Carregando inventário...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
          <Package className="w-12 h-12 text-gray-200 mb-4" />
          <p className="text-gray-500 font-medium">Nenhum produto cadastrado.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {products.map((product) => (
            <motion.div
              layout
              key={product.id}
              className="grid grid-cols-[1fr_150px_150px_100px] items-center gap-4 px-6 py-4 bg-white rounded-2xl hover:bg-[#141414] hover:text-white transition-all group cursor-default"
            >
              <div className="flex flex-col">
                <span className="font-semibold text-sm tracking-tight">{product.name}</span>
                <span className="text-[10px] uppercase tracking-tighter opacity-50 font-mono">ID: {product.id.slice(0, 8)}</span>
              </div>
              <span className="font-mono text-sm">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
              </span>
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  product.stock > 10 ? "bg-green-500" : product.stock > 0 ? "bg-yellow-500" : "bg-red-500"
                )} />
                <span className="text-sm font-medium">{product.stock} un</span>
              </div>
              <div className="flex items-center justify-end gap-2 relative z-20">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenModal(product);
                  }}
                  className="p-2 rounded-lg hover:bg-white/20 text-blue-500 hover:text-blue-400 transition-colors cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(product.id);
                  }}
                  className="p-2 rounded-lg hover:bg-white/20 text-red-500 hover:text-red-400 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-[#141414] p-6 text-white flex justify-between items-center">
                <h2 className="text-xl font-bold tracking-tight">
                  {editingProduct ? 'Editar Produto' : 'Novo Produto'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="hover:bg-white/10 p-2 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-8 space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest pl-1">Nome do Produto</label>
                  <input
                    placeholder="Ex: Teclado Mecânico"
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest pl-1">Preço (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest pl-1">Estoque Inicial</label>
                    <input
                      type="number"
                      placeholder="0"
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="pt-4 gap-3 grid grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="w-full border border-gray-100 py-4 rounded-2xl font-semibold text-gray-400 hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="w-full bg-[#141414] text-white py-4 rounded-2xl font-semibold hover:bg-gray-800 transition-colors"
                  >
                    {editingProduct ? 'Salvar' : 'Cadastrar'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
