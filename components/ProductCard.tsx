
import React from 'react';
import { Product } from '../types';
import { PriceTrend } from './PriceTrend';

interface ProductCardProps {
  product: Product;
  onAddToCart: (p: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div className={`bg-emerald-50/70 backdrop-blur-sm rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col h-full border ${product.isOffer ? 'border-emerald-300' : 'border-emerald-100'}`}>
      <div className="relative h-48 overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 flex flex-col items-end gap-2">
          <div className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg">
            {discount}% OFF
          </div>
          {product.isOffer && (
            <div className="bg-orange-500 text-white text-[10px] font-black px-2 py-1 rounded-full shadow-lg animate-pulse uppercase">
              {product.offerText}
            </div>
          )}
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <div>
            <p className="text-emerald-600 text-xs font-semibold uppercase tracking-wider mb-1">{product.category}</p>
            <h3 className="font-outfit text-lg font-bold text-slate-800 leading-tight">{product.name}</h3>
          </div>
          <PriceTrend data={product.priceTrend} />
        </div>
        
        <p className="text-slate-600 text-sm mb-4 line-clamp-2">{product.description}</p>
        
        <div className="mt-auto">
          <div className="flex items-end gap-2 mb-4">
            <span className="text-2xl font-bold text-slate-900">₹{product.price}</span>
            <span className="text-slate-400 line-through text-sm mb-1">₹{product.originalPrice}</span>
            <span className="text-slate-500 text-xs mb-1 font-medium">/ {product.unit}</span>
          </div>
          
          <button 
            onClick={() => onAddToCart(product)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};