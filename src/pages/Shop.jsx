import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { 
  ShoppingBag, 
  ShoppingCart, 
  Filter, 
  Search,
  Tag,
  Loader2,
  Plus,
  Minus
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Shop() {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list(),
  });

  const addToCart = (product) => {
    setCart([...cart, product]);
    toast.success(`Added ${product.name} to cart`);
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory = category === 'all' || product.category === category;
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero */}
      <div className="relative h-[40vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1600&q=80')] bg-cover bg-center opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black" />
        <div className="relative z-10 text-center px-4">
          <h1 className="text-5xl md:text-7xl font-black mb-4 tracking-tight">
            FIGHT <span className="text-gold">GEAR</span>
          </h1>
          <p className="text-xl text-zinc-300 max-w-2xl mx-auto">
            Official merchandise for the true fighter. Wear the legacy.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-12 sticky top-20 z-30 bg-black/95 p-4 rounded-xl border border-zinc-800 backdrop-blur">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input 
                placeholder="Search gear..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-zinc-900 border-zinc-700 text-white"
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-[180px] bg-zinc-900 border-zinc-700 text-white">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-700">
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="apparel">Apparel</SelectItem>
                <SelectItem value="gear">Training Gear</SelectItem>
                <SelectItem value="accessories">Accessories</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" className="border-gold/50 text-gold hover:bg-gold hover:text-black">
              <ShoppingCart className="w-4 h-4 mr-2" />
              Cart ({cart.length})
            </Button>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden hover:border-gold/50 transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-square overflow-hidden bg-white">
                <img 
                  src={product.image_url} 
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {!product.in_stock && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="px-3 py-1 bg-red-500 text-white text-sm font-bold rounded-full uppercase">
                      Out of Stock
                    </span>
                  </div>
                )}
                {product.in_stock && (
                  <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black/80 to-transparent">
                    <Button 
                      onClick={() => addToCart(product)}
                      className="w-full btn-gold shadow-lg"
                    >
                      Add to Cart
                    </Button>
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="text-xs border-zinc-700 text-zinc-400 uppercase tracking-wider">
                    {product.category}
                  </Badge>
                  <span className="text-gold font-bold text-lg">${product.price}</span>
                </div>
                
                <h3 className="font-bold text-lg mb-1 leading-tight">{product.name}</h3>
                <p className="text-zinc-500 text-sm line-clamp-2 mb-4 flex-1">
                  {product.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
        
        {filteredProducts.length === 0 && (
          <div className="text-center py-20">
            <ShoppingBag className="w-16 h-16 text-zinc-800 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-zinc-500">No products found</h3>
            <p className="text-zinc-600">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}