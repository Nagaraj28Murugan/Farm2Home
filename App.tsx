
import React, { useState, useMemo, useEffect } from 'react';
import { Product, CartItem, BuyerInfo } from './types';
import { MOCK_PRODUCTS, CATEGORIES } from './constants';
import { ProductCard } from './components/ProductCard';
import { AIAssistant } from './components/AIAssistant';

const App: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState('00:00:00');
  
  // Checkout logic
  const [checkoutStage, setCheckoutStage] = useState<'cart' | 'details' | 'success'>('cart');
  const [buyerInfo, setBuyerInfo] = useState<BuyerInfo>({ 
    name: '', 
    phone: '', 
    houseNo: '',
    street: '',
    city: '',
    pincode: '',
    paymentMethod: '' 
  });
  const [isOrdering, setIsOrdering] = useState(false);

  const paymentOptions = [
    { id: 'cod', name: 'Cash on Delivery', icon: '💰' },
    { id: 'upi', name: 'UPI (GPay/PhonePe)', icon: '📱' },
    { id: 'card', name: 'Credit/Debit Card', icon: '💳' },
  ];

  // Simple countdown for daily offers
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      const diff = end.getTime() - now.getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredProducts = useMemo(() => {
    return MOCK_PRODUCTS.filter(p => {
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const offerProducts = useMemo(() => {
    return MOCK_PRODUCTS.filter(p => p.isOffer);
  }, []);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartSavings = cart.reduce((sum, item) => sum + ((item.originalPrice - item.price) * item.quantity), 0);

  const isFormValid = useMemo(() => {
    return (
      buyerInfo.name.trim() !== '' &&
      buyerInfo.phone.length === 10 &&
      buyerInfo.houseNo.trim() !== '' &&
      buyerInfo.street.trim() !== '' &&
      buyerInfo.city.trim() !== '' &&
      buyerInfo.pincode.length === 6 &&
      buyerInfo.paymentMethod !== ''
    );
  }, [buyerInfo]);

  const handlePlaceOrder = () => {
    if (!isFormValid) {
      alert('Please complete all details correctly.');
      return;
    }
    setIsOrdering(true);
    // Simulate API call
    setTimeout(() => {
      setCheckoutStage('success');
      setIsOrdering(false);
      setCart([]);
    }, 1500);
  };

  const closeCart = () => {
    setIsCartOpen(false);
    if (checkoutStage === 'success') {
      setCheckoutStage('cart');
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-emerald-100/90 backdrop-blur-md border-b border-emerald-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
                <path d="M50 15 L85 45 L85 85 L15 85 L15 45 Z" fill="#059669" />
                <path d="M50 10 L92 45 L8 45 Z" fill="#10b981" />
                <circle cx="50" cy="65" r="15" fill="white" fillOpacity="0.2" />
                <path d="M42 60 Q50 45 58 60 Q50 75 42 60" fill="#34d399" />
                <path d="M50 70 L50 60" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-400 rounded-full border-2 border-white animate-pulse"></div>
            </div>
            <h1 className="font-outfit text-2xl font-bold text-slate-800 tracking-tight leading-none">
              Farm<span className="text-emerald-600 block text-base -mt-1">2Home</span>
            </h1>
          </div>

          <div className="hidden md:flex flex-1 max-w-xl mx-8 relative">
            <input 
              type="text" 
              placeholder="Search fresh mangoes, leafy greens..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-emerald-50 border-none rounded-2xl py-3 px-12 focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-4 top-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setIsCartOpen(true);
                if (checkoutStage === 'success') setCheckoutStage('cart');
              }}
              className="relative p-3 bg-emerald-200/50 hover:bg-emerald-200 rounded-2xl transition-colors group"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-emerald-600 group-hover:text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </button>
            <div className="hidden sm:block">
              <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider">Cart Total</p>
              <p className="text-lg font-bold text-slate-800">₹{cartTotal}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="relative h-56 rounded-3xl overflow-hidden bg-emerald-900 group">
            <img 
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200" 
              className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-1000" 
              alt="Farm fresh" 
            />
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-900 via-emerald-900/40 to-transparent p-10 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-orange-500 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                  FLASH SALE
                </span>
                <span className="text-emerald-100 text-sm font-bold flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Ends in {timeLeft}
                </span>
              </div>
              <h2 className="font-outfit text-5xl font-bold text-white mb-2 leading-tight">Harvest Day <br/><span className="text-emerald-400">Deals</span></h2>
              <p className="text-emerald-100 font-medium max-w-sm">Save massive on essentials. Fresh from farms to your doorstep within 2 hours.</p>
            </div>
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-outfit text-2xl font-bold text-slate-800">🔥 Today's Hot Offers</h2>
              <button className="text-emerald-600 font-bold text-sm hover:underline">View All</button>
            </div>
            <div className="flex gap-6 overflow-x-auto pb-6 -mx-4 px-4 no-scrollbar">
              {offerProducts.map(product => (
                <div key={product.id} className="min-w-[280px] sm:min-w-[320px]">
                  <ProductCard product={product} onAddToCart={addToCart} />
                </div>
              ))}
            </div>
          </section>

          <div className="flex items-center gap-4 border-b border-emerald-200 pb-4">
            <h2 className="font-outfit text-xl font-bold text-slate-800 whitespace-nowrap">Shop by Category</h2>
            <div className="flex flex-wrap gap-2 overflow-x-auto no-scrollbar">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-5 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                    selectedCategory === cat 
                    ? 'bg-emerald-600 text-white shadow-lg' 
                    : 'bg-emerald-100 text-emerald-700 border border-emerald-200 hover:border-emerald-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProducts.map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAddToCart={addToCart} 
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="sticky top-28 space-y-8">
            <AIAssistant cartItems={cart} />

            {cart.length > 0 && (
              <div className="bg-emerald-900 rounded-3xl p-6 text-white shadow-2xl animate-fadeIn">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-outfit text-xl font-bold">Quick Checkout</h3>
                  <button onClick={() => { setIsCartOpen(true); setCheckoutStage('cart'); }} className="text-emerald-400 text-sm font-bold hover:underline">Full Cart</button>
                </div>
                
                <div className="space-y-3 mb-6 max-h-40 overflow-y-auto no-scrollbar text-sm">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between">
                      <span className="text-emerald-200">{item.quantity}x {item.name}</span>
                      <span className="font-bold">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-emerald-800 pt-6 space-y-4">
                  <div className="flex justify-between items-center text-emerald-400 font-bold bg-emerald-400/10 p-4 rounded-2xl border border-emerald-400/20">
                    <div className="flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>Daily Savings</span>
                    </div>
                    <span>₹{cartSavings}</span>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="text-emerald-300 text-sm">Total Payable</span>
                    <span className="text-3xl font-bold">₹{cartTotal}</span>
                  </div>
                  <button 
                    onClick={() => { setIsCartOpen(true); setCheckoutStage('details'); }}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95 flex items-center justify-center gap-2"
                  >
                    Proceed to Pay
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-emerald-900/40 backdrop-blur-sm" onClick={closeCart}></div>
          <div className="relative w-full max-w-md bg-emerald-50 h-full shadow-2xl flex flex-col animate-slideLeft">
            
            <div className="p-6 border-b border-emerald-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {checkoutStage !== 'cart' && checkoutStage !== 'success' && (
                  <button 
                    onClick={() => setCheckoutStage('cart')}
                    className="p-1 hover:bg-emerald-100 rounded-lg text-emerald-500"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                )}
                <h2 className="font-outfit text-2xl font-bold text-black">
                  {checkoutStage === 'cart' ? 'Shopping Cart' : checkoutStage === 'details' ? 'Buyer Details' : 'Order Placed!'}
                </h2>
              </div>
              <button onClick={closeCart} className="p-2 hover:bg-emerald-200 rounded-full transition-colors text-emerald-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-6">
              {checkoutStage === 'cart' && (
                <div className="space-y-6">
                  {cart.length === 0 ? (
                    <div className="h-full py-20 flex flex-col items-center justify-center text-center">
                      <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-300 mb-4 text-4xl">🛒</div>
                      <p className="text-emerald-500 font-medium">Your cart is empty</p>
                      <button onClick={closeCart} className="mt-4 text-emerald-600 font-bold hover:underline">Start shopping</button>
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={item.id} className="flex gap-4 animate-fadeIn">
                        <img src={item.image} className="w-20 h-20 object-cover rounded-xl shadow-sm border border-emerald-100" alt={item.name} />
                        <div className="flex-grow">
                          <div className="flex justify-between items-start">
                            <h4 className="font-bold text-black">{item.name}</h4>
                            <button onClick={() => removeFromCart(item.id)} className="text-emerald-300 hover:text-red-500 transition-colors">🗑️</button>
                          </div>
                          <p className="text-xs text-slate-500 mb-2">{item.unit}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 bg-emerald-100 px-3 py-1 rounded-lg border border-emerald-200">
                              <button onClick={() => item.quantity > 1 ? addToCart({...item, quantity: -1} as any) : removeFromCart(item.id)} className="text-emerald-600 hover:text-emerald-800 font-bold">-</button>
                              <span className="font-bold text-sm w-4 text-center text-emerald-900">{item.quantity}</span>
                              <button onClick={() => addToCart(item)} className="text-emerald-600 hover:text-emerald-800 font-bold">+</button>
                            </div>
                            <p className="font-bold text-black">₹{item.price * item.quantity}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {checkoutStage === 'details' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="space-y-4">
                    <h3 className="font-bold text-black flex items-center gap-2">
                      <span className="w-6 h-6 bg-emerald-200 text-emerald-700 rounded-full flex items-center justify-center text-xs">1</span>
                      Buyer Information
                    </h3>
                    <div className="grid gap-4">
                      <input 
                        type="text" placeholder="Full Name"
                        className="w-full bg-emerald-100/50 border border-emerald-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all placeholder-emerald-400 text-black"
                        value={buyerInfo.name} onChange={(e) => setBuyerInfo({ ...buyerInfo, name: e.target.value })}
                      />
                      <input 
                        type="tel" placeholder="Phone Number (10 digits)"
                        className="w-full bg-emerald-100/50 border border-emerald-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all placeholder-emerald-400 text-black"
                        value={buyerInfo.phone} onChange={(e) => setBuyerInfo({ ...buyerInfo, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                      />
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-emerald-200">
                    <h3 className="font-bold text-black flex items-center gap-2">
                      <span className="w-6 h-6 bg-emerald-200 text-emerald-700 rounded-full flex items-center justify-center text-xs">2</span>
                      Delivery Address
                    </h3>
                    <div className="grid gap-4">
                      <input 
                        type="text" placeholder="Flat / House No. / Floor / Building"
                        className="w-full bg-emerald-100/50 border border-emerald-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all placeholder-emerald-400 text-black"
                        value={buyerInfo.houseNo} onChange={(e) => setBuyerInfo({ ...buyerInfo, houseNo: e.target.value })}
                      />
                      <input 
                        type="text" placeholder="Area / Street / Sector"
                        className="w-full bg-emerald-100/50 border border-emerald-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all placeholder-emerald-400 text-black"
                        value={buyerInfo.street} onChange={(e) => setBuyerInfo({ ...buyerInfo, street: e.target.value })}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" placeholder="City"
                          className="w-full bg-emerald-100/50 border border-emerald-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all placeholder-emerald-400 text-black"
                          value={buyerInfo.city} onChange={(e) => setBuyerInfo({ ...buyerInfo, city: e.target.value })}
                        />
                        <input 
                          type="tel" placeholder="Pincode (6 digits)"
                          className="w-full bg-emerald-100/50 border border-emerald-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all placeholder-emerald-400 text-black"
                          value={buyerInfo.pincode} onChange={(e) => setBuyerInfo({ ...buyerInfo, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-emerald-200">
                    <h3 className="font-bold text-black flex items-center gap-2">
                      <span className="w-6 h-6 bg-emerald-200 text-emerald-700 rounded-full flex items-center justify-center text-xs">3</span>
                      Payment Options
                    </h3>
                    <div className="grid gap-3">
                      {paymentOptions.map(opt => (
                        <button
                          key={opt.id}
                          onClick={() => setBuyerInfo({ ...buyerInfo, paymentMethod: opt.id })}
                          className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                            buyerInfo.paymentMethod === opt.id 
                            ? 'border-emerald-500 bg-emerald-100' 
                            : 'border-emerald-100 hover:border-emerald-300 bg-emerald-50/50'
                          }`}
                        >
                          <div className="flex items-center gap-3 text-sm font-bold text-black">
                            <span className="text-xl">{opt.icon}</span>
                            {opt.name}
                          </div>
                          {buyerInfo.paymentMethod === opt.id && (
                            <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white text-[10px]">✓</div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {checkoutStage === 'success' && (
                <div className="h-full flex flex-col items-center justify-center text-center animate-fadeIn py-10">
                  <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6 shadow-inner animate-bounce text-4xl">🎉</div>
                  <h3 className="font-outfit text-3xl font-bold text-black mb-2">Order Confirmed!</h3>
                  <p className="text-slate-600 max-w-xs mb-8">
                    Hey <span className="text-emerald-600 font-bold">{buyerInfo.name}</span>, your fresh items are coming to:
                    <br/>
                    <span className="font-medium text-black block mt-2">
                      {buyerInfo.houseNo}, {buyerInfo.street}, {buyerInfo.city} - {buyerInfo.pincode}
                    </span>
                    <br/>
                    Payment: <span className="uppercase font-bold text-black">{buyerInfo.paymentMethod}</span>
                  </p>
                  <button onClick={closeCart} className="bg-emerald-600 text-white font-bold py-4 px-10 rounded-2xl shadow-lg hover:bg-emerald-700 transition-all active:scale-95">Shop More</button>
                </div>
              )}
            </div>

            {cart.length > 0 && checkoutStage !== 'success' && (
              <div className="p-6 bg-emerald-100 border-t border-emerald-200 space-y-4">
                {checkoutStage === 'cart' ? (
                  <>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm"><span className="text-emerald-600 font-semibold">Subtotal</span><span className="font-bold text-black">₹{cartTotal + cartSavings}</span></div>
                      <div className="flex justify-between text-sm text-emerald-600 font-bold"><span>Savings</span><span>-₹{cartSavings}</span></div>
                      <div className="flex justify-between pt-2 border-t border-emerald-200 font-outfit text-xl font-bold text-black"><span>Total</span><span>₹{cartTotal}</span></div>
                    </div>
                    <button onClick={() => setCheckoutStage('details')} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-xl transition-all">Proceed to Details</button>
                  </>
                ) : (
                  <button 
                    onClick={handlePlaceOrder}
                    disabled={isOrdering || !isFormValid}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isOrdering ? 'Placing Order...' : `Pay ₹${cartTotal} & Place Order`}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideLeft { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        .animate-slideLeft { animation: slideLeft 0.3s ease-out forwards; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
