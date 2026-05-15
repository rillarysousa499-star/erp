'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  CheckCircle2, 
  PackageSearch,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

interface CartItem extends Product {
  quantity: number;
}

export default function PDVPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (res.ok) setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) && p.stock > 0
    );
  }, [products, searchTerm]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) return item;
        if (newQty > item.stock) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const total = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  }, [cart]);

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    try {
      setIsProcessing(true);
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, total }),
      });

      if (res.ok) {
        setCart([]);
        setShowSuccess(true);
        fetchProducts();
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        const data = await res.json();
        alert(data.error);
      }
    } catch (err) {
      alert('Erro ao processar venda');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="grid grid-cols-[1fr_400px] gap-8 h-[calc(100vh-160px)]">
      {/* Product Selection */}
      <div className="flex flex-col h-full space-y-6">
        <div className="relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Pesquisar produtos pelo nome..."
            className="w-full bg-white border border-gray-100 rounded-[2rem] py-5 pl-16 pr-8 shadow-sm focus:outline-none focus:ring-4 focus:ring-black/5 transition-all text-lg font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
              <PackageSearch className="w-12 h-12 text-gray-200 mb-4" />
              <p className="text-gray-500 font-medium">Nenhum produto encontrado.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <motion.button
                  key={product.id}
                  layoutId={product.id}
                  onClick={() => addToCart(product)}
                  className="bg-white p-6 rounded-3xl text-left border border-white hover:border-black/10 hover:shadow-xl transition-all group relative overflow-hidden"
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-bold text-gray-900 group-hover:text-black transition-colors">{product.name}</span>
                    <span className="text-xs text-gray-400">Estoque: {product.stock} un</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-mono font-bold text-[#141414]">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                    </span>
                    <div className="bg-gray-50 p-2 rounded-xl group-hover:bg-[#141414] group-hover:text-white transition-all">
                      <Plus className="w-5 h-5" />
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="flex flex-col h-full bg-white rounded-[2.5rem] shadow-2xl shadow-black/5 overflow-hidden border border-gray-100">
        <div className="p-8 bg-[#141414] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-6 h-6" />
            <h2 className="text-xl font-bold tracking-tight">Carrinho</h2>
          </div>
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold font-mono">
            {cart.length} itens
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <AnimatePresence>
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-300">
                <ShoppingCart className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-sm font-medium">O carrinho está vazio</p>
              </div>
            ) : (
              cart.map((item) => (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  key={item.id}
                  className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-gray-900 truncate">{item.name}</p>
                    <p className="text-xs font-mono text-gray-500">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price)}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex items-center bg-white border border-gray-200 rounded-xl overflow-hidden">
                      <button 
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-2 hover:bg-gray-50 text-gray-400"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-2 hover:bg-gray-50 text-gray-400"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="p-2 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        <div className="p-8 bg-gray-50/50 border-t border-gray-100 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-sm font-semibold uppercase tracking-widest italic serif">Total Geral</span>
            <span className="text-3xl font-mono font-bold text-[#141414]">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total)}
            </span>
          </div>

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || isProcessing}
            className={cn(
              "w-full py-5 rounded-[2rem] font-bold text-lg flex items-center justify-center gap-3 transition-all",
              showSuccess 
                ? "bg-green-500 text-white shadow-lg shadow-green-200" 
                : "bg-[#141414] text-white hover:bg-gray-800 shadow-xl shadow-black/10 disabled:bg-gray-200 disabled:shadow-none"
            )}
          >
            {isProcessing ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : showSuccess ? (
              <>
                <CheckCircle2 className="w-6 h-6" />
                Venda Concluída!
              </>
            ) : (
              <>
                Finalizar Venda
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
