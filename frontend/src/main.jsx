import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Search, ShoppingBag, MapPin, Plus, Minus, Trash2, ArrowRight,
  PackageCheck, Leaf, Clock3, X, User as UserIcon, Shield, Store,
  RefreshCw, CheckCircle2, AlertTriangle, Truck, Box, RotateCcw,
  Layers, Lock, Eye, Edit3, Settings, Calendar, DollarSign, ListOrdered,
  LogOut, Phone, Home, ChevronRight, Check, Sparkles, Award
} from 'lucide-react';
import './styles.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const API = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE.replace(/\/$/, '')}/api`;
const money = (n) => `₹${Number(n || 0).toFixed(0)}`;
const formatDateTime = (d) => d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'N/A';

// Fallback high-res image mapper for known grocery names if imageUrl is missing or emoji
const getProductPhoto = (product) => {
  if (product.imageUrl && product.imageUrl.startsWith('http')) {
    return product.imageUrl;
  }
  const name = (product.name || '').toLowerCase();
  if (name.includes('milk')) return 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80';
  if (name.includes('mango')) return 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&auto=format&fit=crop&q=80';
  if (name.includes('bread')) return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80';
  if (name.includes('egg')) return 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=600&auto=format&fit=crop&q=80';
  if (name.includes('butter')) return 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600&auto=format&fit=crop&q=80';
  if (name.includes('apple')) return 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80';
  if (name.includes('rice')) return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80';
  if (name.includes('oil')) return 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80';
  if (name.includes('dal')) return 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=600&auto=format&fit=crop&q=80';
  if (name.includes('honey')) return 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop&q=80';
  if (name.includes('chip')) return 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600&auto=format&fit=crop&q=80';
  if (name.includes('chocolate')) return 'https://images.unsplash.com/photo-1548907040-4baa42d10919?w=600&auto=format&fit=crop&q=80';
  if (name.includes('almond')) return 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=600&auto=format&fit=crop&q=80';
  if (name.includes('shampoo')) return 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=600&auto=format&fit=crop&q=80';
  return 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80';
};

// Reusable Realistic Product Image Component with graceful fallback
function ProductImg({ product, className = 'card-img-real', style = {} }) {
  const [error, setError] = useState(false);
  const photoUrl = getProductPhoto(product);

  if (error || !photoUrl) {
    return <div className="card-emoji-fallback" style={style}>{product.imageUrl?.length <= 4 ? product.imageUrl : '📦'}</div>;
  }

  return (
    <img
      src={photoUrl}
      alt={product.name || 'Product'}
      className={className}
      style={style}
      loading="lazy"
      onError={() => setError(true)}
    />
  );
}

export function App() {
  // Authentication & Profile State
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mini_dmart_user') || 'null'); } catch { return null; }
  });
  const [authModal, setAuthModal] = useState(false);
  const [profileModal, setProfileModal] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Storefront & Products State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Cart State
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mini_dmart_cart') || '[]'); } catch { return []; }
  });

  // Navigation Tabs State
  const [tab, setTab] = useState('shop'); // shop | cart | orders | staff | admin
  const [ordersSubTab, setOrdersSubTab] = useState('orders'); // orders | returns
  const [staffTab, setStaffTab] = useState('orders'); // orders | pickups | deliveries | inventory | returns
  const [adminTab, setAdminTab] = useState('users'); // users | audit

  // Customer Data State
  const [orders, setOrders] = useState([]);
  const [myReturns, setMyReturns] = useState([]);
  const [activeTrackingOrder, setActiveTrackingOrder] = useState(null);
  const [returnModalOrder, setReturnModalOrder] = useState(null);

  // Staff & Admin Data State
  const [staffSummary, setStaffSummary] = useState(null);
  const [allOrders, setAllOrders] = useState([]);
  const [allReturns, setAllReturns] = useState([]);
  const [adminProducts, setAdminProducts] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Modals for Staff / Inventory
  const [productFormModal, setProductFormModal] = useState(null); // null or { mode: 'add' | 'edit', data }
  const [categoryModal, setCategoryModal] = useState(false);
  const [returnProcessModal, setReturnProcessModal] = useState(null);

  // Notifications Toast
  const [toast, setToast] = useState('');
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  // Auth Header helper
  const authHeaders = useMemo(() => {
    return user?.token ? { Authorization: `Bearer ${user.token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
  }, [user]);

  // Persist user & cart
  useEffect(() => {
    if (user) localStorage.setItem('mini_dmart_user', JSON.stringify(user));
    else localStorage.removeItem('mini_dmart_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('mini_dmart_cart', JSON.stringify(cart));
  }, [cart]);

  // Fetch Public Products & Categories
  const loadProducts = () => {
    fetch(`${API}/products?q=${encodeURIComponent(query)}&category=${encodeURIComponent(selectedCat)}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch(() => showToast('Connecting to Mini D-Mart backend...'));
  };

  const loadCategories = () => {
    fetch(`${API}/products/categories`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setCategories(data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [query, selectedCat]);

  // Fetch Customer Orders & Returns
  const refreshCustomerOrders = () => {
    if (!user) return;
    fetch(`${API}/orders/my`, { headers: authHeaders })
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setOrders(data);
      })
      .catch(() => {});

    fetch(`${API}/returns/my`, { headers: authHeaders })
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setMyReturns(data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (user && (tab === 'orders' || tab === 'cart')) {
      refreshCustomerOrders();
    }
  }, [user, tab]);

  // Fetch Staff Data
  const refreshStaffData = () => {
    if (!user || (user.role !== 'STAFF' && user.role !== 'ADMIN')) return;

    fetch(`${API}/staff/summary`, { headers: authHeaders })
      .then(r => r.json())
      .then(setStaffSummary)
      .catch(() => {});

    fetch(`${API}/staff/orders`, { headers: authHeaders })
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setAllOrders(data); })
      .catch(() => {});

    fetch(`${API}/staff/returns`, { headers: authHeaders })
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setAllReturns(data); })
      .catch(() => {});

    fetch(`${API}/products/admin/all`, { headers: authHeaders })
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setAdminProducts(data); })
      .catch(() => {});
  };

  // Fetch Admin Data
  const refreshAdminData = () => {
    if (!user || user.role !== 'ADMIN') return;

    fetch(`${API}/admin/users`, { headers: authHeaders })
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setAdminUsers(data); })
      .catch(() => {});

    fetch(`${API}/admin/audit-logs`, { headers: authHeaders })
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setAuditLogs(data); })
      .catch(() => {});
  };

  useEffect(() => {
    if (tab === 'staff') refreshStaffData();
    if (tab === 'admin') refreshAdminData();
  }, [tab, user]);

  // Cart operations
  const addToCart = (product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, product.stock);
        return prev.map(item => item.id === product.id ? { ...item, quantity: newQty } : item);
      }
      return [...prev, { ...product, quantity: Math.min(quantity, product.stock) }];
    });
    showToast(`Added ${product.name} to basket`);
  };

  const updateCartQty = (productId, delta) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === productId) {
          const target = item.quantity + delta;
          const clamped = Math.max(0, Math.min(target, item.stock));
          return { ...item, quantity: clamped };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  // Filtered & Sorted Products
  const processedProducts = useMemo(() => {
    let list = [...products];
    if (inStockOnly) {
      list = list.filter(p => p.stock > 0);
    }
    if (sortBy === 'price-asc') {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [products, inStockOnly, sortBy]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);

  const selectCategory = (categoryName) => {
    setQuery('');
    setSelectedCat(categoryName);
  };

  // Cancel order customer action
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order? Stock will be immediately restored.')) return;
    try {
      const res = await fetch(`${API}/orders/${orderId}/cancel`, { method: 'PATCH', headers: authHeaders });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to cancel order');
      showToast('Order cancelled successfully. Stock restored.');
      refreshCustomerOrders();
      loadProducts();
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <>
      {/* Top Navigation Bar */}
      <header>
        <div className="brand" onClick={() => setTab('shop')}>
          <span className="logo-badge">m</span>
          <span>mini<span className="green">dmart</span></span>
        </div>

        <div className="search-box">
          <Search size={18} />
          <input
            placeholder="Search groceries, farm fresh produce, snacks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && <X size={15} style={{ cursor: 'pointer' }} onClick={() => setQuery('')} />}
        </div>

        <div className="head-actions">
          <button className="loc-btn" title="Delivery Location">
            <MapPin size={16} className="green" />
            <span>Deliver to: <b>{user?.address ? user.address.slice(0, 18) + '...' : 'Home'}</b></span>
          </button>

          <button className="cart-nav-btn" onClick={() => setTab('cart')}>
            <ShoppingBag size={18} />
            <span>Basket</span>
            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          </button>

          {user ? (
            <div className="user-menu-wrap">
              <button className="user-avatar-btn" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                <div className="avatar-circle">{user.name?.[0] || 'U'}</div>
                <span>{user.name?.split(' ')[0]}</span>
                <span className={`role-pill ${user.role}`}>{user.role}</span>
              </button>

              {userMenuOpen && (
                <div className="dropdown-menu" onClick={() => setUserMenuOpen(false)}>
                  <div className="dropdown-user-header">
                    <b>{user.name}</b>
                    <small>{user.email}</small>
                  </div>

                  <button className="dropdown-item" onClick={() => setProfileModal(true)}>
                    <UserIcon size={16} /> My Profile & Security
                  </button>

                  <button className="dropdown-item" onClick={() => { setTab('orders'); setOrdersSubTab('orders'); }}>
                    <ListOrdered size={16} /> Order History
                  </button>

                  <button className="dropdown-item" onClick={() => { setTab('orders'); setOrdersSubTab('returns'); }}>
                    <RotateCcw size={16} /> Returns & Exchanges
                  </button>

                  {(user.role === 'STAFF' || user.role === 'ADMIN') && (
                    <button className="dropdown-item" onClick={() => setTab('staff')}>
                      <Store size={16} /> Store Operations (Staff)
                    </button>
                  )}

                  {user.role === 'ADMIN' && (
                    <button className="dropdown-item" onClick={() => setTab('admin')}>
                      <Shield size={16} /> Admin Control Panel
                    </button>
                  )}

                  <hr style={{ border: '0', borderTop: '1px solid var(--line)', margin: '4px 0' }} />

                  <button className="dropdown-item danger" onClick={() => { setUser(null); showToast('Logged out successfully'); }}>
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="sign-in-btn" onClick={() => setAuthModal(true)}>
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Main Tabs Navigation */}
      <main>
        <nav className="main-tabs">
          <button className={`tab-btn ${tab === 'shop' ? 'active' : ''}`} onClick={() => setTab('shop')}>
            <Leaf size={16} /> Shop Groceries
          </button>
          <button className={`tab-btn ${tab === 'cart' ? 'active' : ''}`} onClick={() => setTab('cart')}>
            <ShoppingBag size={16} /> Basket {cartCount > 0 && <span className="tab-badge">{cartCount}</span>}
          </button>
          <button className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => { setTab('orders'); refreshCustomerOrders(); }}>
            <ListOrdered size={16} /> My Orders
          </button>

          {(user?.role === 'STAFF' || user?.role === 'ADMIN') && (
            <button className={`tab-btn ${tab === 'staff' ? 'active' : ''}`} onClick={() => { setTab('staff'); refreshStaffData(); }}>
              <Store size={16} /> Store Operations <span className="role-pill STAFF">Staff</span>
            </button>
          )}

          {user?.role === 'ADMIN' && (
            <button className={`tab-btn ${tab === 'admin' ? 'active' : ''}`} onClick={() => { setTab('admin'); refreshAdminData(); }}>
              <Shield size={16} /> Admin Panel <span className="role-pill ADMIN">Admin</span>
            </button>
          )}
        </nav>

        {/* Tab 1: Shop Storefront */}
        {tab === 'shop' && (
          <>
            <section className="hero-banner">
              <div className="hero-content">
                <div className="eyebrow"><Leaf size={14} /> 100% ORGANIC & FARM FRESH</div>
                <h1>Wholesome Food.<br /><em>Direct From Farms.</em></h1>
                <p className="hero-sub">Daily dairy, farm-picked fruits, premium staples, and pantry essentials delivered to your doorstep at everyday wholesale prices.</p>

                <div className="hero-features">
                  <span className="hero-feat-tag"><Truck size={14} className="green" /> 30-Min Fast Delivery</span>
                  <span className="hero-feat-tag"><Award size={14} className="green" /> 100% Quality Guaranteed</span>
                  <span className="hero-feat-tag"><Sparkles size={14} className="green" /> Lowest Prices</span>
                </div>

                <button className="btn-primary" onClick={() => document.getElementById('store-grid')?.scrollIntoView({ behavior: 'smooth' })}>
                  Shop Fresh Catalog <ArrowRight size={16} />
                </button>
              </div>

              <div className="hero-visual-card">
                <div className="hero-visual-overlay">
                  <h4>Farm Fresh Everyday</h4>
                  <p>Handpicked with zero preservatives</p>
                </div>
              </div>
            </section>

            {/* Filter and Category Bar */}
            <div className="filter-toolbar" id="store-grid">
              <div className="chips-row">
                <button
                  className={`chip-btn ${selectedCat === '' ? 'active' : ''}`}
                  onClick={() => selectCategory('')}
                >
                  All Items
                </button>
                {categories.map(c => (
                  <button
                    key={c.id}
                    className={`chip-btn ${selectedCat === c.name ? 'active' : ''}`}
                    onClick={() => selectCategory(c.name)}
                  >
                    <span>{c.icon || '🏷️'}</span> {c.name}
                  </button>
                ))}
              </div>

              <div className="sort-controls">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                  />
                  In Stock Only
                </label>

                <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {/* Product Cards Grid */}
            {processedProducts.length > 0 ? (
              <div className="products-grid">
                {processedProducts.map(p => {
                  const cartItem = cart.find(x => x.id === p.id);
                  const isOutOfStock = p.stock <= 0;
                  const isLowStock = p.stock > 0 && p.stock < 10;

                  return (
                    <article className="product-card" key={p.id}>
                      <div className="card-image-wrap" onClick={() => setSelectedProduct(p)}>
                        <ProductImg product={p} />
                        {isOutOfStock ? (
                          <span className="stock-tag out">Out of Stock</span>
                        ) : isLowStock ? (
                          <span className="stock-tag low">Only {p.stock} left</span>
                        ) : null}
                        <span className="unit-tag">{p.unit || '1 pc'}</span>
                      </div>

                      <div className="card-body">
                        <span className="card-cat">{p.category?.name}</span>
                        <h3 className="card-title" onClick={() => setSelectedProduct(p)}>{p.name}</h3>
                        <p className="card-desc">{p.description}</p>

                        <div className="card-footer">
                          <strong className="price-text">{money(p.price)}</strong>

                          {cartItem ? (
                            <div className="stepper">
                              <button onClick={() => updateCartQty(p.id, -1)}><Minus size={13} /></button>
                              <span>{cartItem.quantity}</span>
                              <button
                                disabled={cartItem.quantity >= p.stock}
                                onClick={() => updateCartQty(p.id, 1)}
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          ) : (
                            <button
                              className="btn-add"
                              disabled={isOutOfStock}
                              onClick={() => addToCart(p, 1)}
                            >
                              <Plus size={15} /> Add
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                <Box size={48} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                <h3>No groceries found</h3>
                <p>Try searching for another item or resetting the category filter.</p>
              </div>
            )}
          </>
        )}

        {/* Tab 2: Shopping Cart & Checkout */}
        {tab === 'cart' && (
          <CartCheckoutView
            cart={cart}
            cartSubtotal={cartSubtotal}
            user={user}
            updateCartQty={updateCartQty}
            removeFromCart={removeFromCart}
            setCart={setCart}
            setTab={setTab}
            setAuthModal={setAuthModal}
            showToast={showToast}
            loadProducts={loadProducts}
            refreshCustomerOrders={refreshCustomerOrders}
            authHeaders={authHeaders}
          />
        )}

        {/* Tab 3: Customer Orders & Returns */}
        {tab === 'orders' && (
          <CustomerOrdersView
            orders={orders}
            myReturns={myReturns}
            ordersSubTab={ordersSubTab}
            setOrdersSubTab={setOrdersSubTab}
            user={user}
            setAuthModal={setAuthModal}
            onViewTracking={(order) => setActiveTrackingOrder(order)}
            onCancelOrder={handleCancelOrder}
            onRequestReturn={(order) => setReturnModalOrder(order)}
          />
        )}

        {/* Tab 4: Staff Dashboard (Store Operations) */}
        {tab === 'staff' && (user?.role === 'STAFF' || user?.role === 'ADMIN') && (
          <StaffDashboardView
            staffTab={staffTab}
            setStaffTab={setStaffTab}
            staffSummary={staffSummary}
            allOrders={allOrders}
            allReturns={allReturns}
            adminProducts={adminProducts}
            categories={categories}
            authHeaders={authHeaders}
            refreshStaffData={refreshStaffData}
            loadProducts={loadProducts}
            showToast={showToast}
            setProductFormModal={setProductFormModal}
            setCategoryModal={setCategoryModal}
            setReturnProcessModal={setReturnProcessModal}
          />
        )}

        {/* Tab 5: Admin Panel */}
        {tab === 'admin' && user?.role === 'ADMIN' && (
          <AdminPanelView
            adminTab={adminTab}
            setAdminTab={setAdminTab}
            adminUsers={adminUsers}
            auditLogs={auditLogs}
            authHeaders={authHeaders}
            refreshAdminData={refreshAdminData}
            showToast={showToast}
          />
        )}
      </main>

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          cart={cart}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
          onUpdateQty={updateCartQty}
        />
      )}

      {/* Order Tracking Modal */}
      {activeTrackingOrder && (
        <OrderTrackingModal
          order={activeTrackingOrder}
          onClose={() => setActiveTrackingOrder(null)}
          onCancelOrder={handleCancelOrder}
          onRequestReturn={(order) => { setActiveTrackingOrder(null); setReturnModalOrder(order); }}
        />
      )}

      {/* Return / Exchange Request Modal */}
      {returnModalOrder && (
        <ReturnExchangeModal
          order={returnModalOrder}
          onClose={() => setReturnModalOrder(null)}
          authHeaders={authHeaders}
          showToast={showToast}
          refreshCustomerOrders={refreshCustomerOrders}
        />
      )}

      {/* Staff Return Processing Modal */}
      {returnProcessModal && (
        <StaffReturnProcessModal
          request={returnProcessModal}
          onClose={() => setReturnProcessModal(null)}
          authHeaders={authHeaders}
          showToast={showToast}
          refreshStaffData={refreshStaffData}
          loadProducts={loadProducts}
        />
      )}

      {/* Staff Add / Edit Product Modal */}
      {productFormModal && (
        <ProductFormModal
          modalState={productFormModal}
          categories={categories}
          onClose={() => setProductFormModal(null)}
          authHeaders={authHeaders}
          showToast={showToast}
          refreshStaffData={refreshStaffData}
          loadProducts={loadProducts}
        />
      )}

      {/* Staff Add Category Modal */}
      {categoryModal && (
        <CategoryFormModal
          onClose={() => setCategoryModal(false)}
          authHeaders={authHeaders}
          showToast={showToast}
          loadCategories={loadCategories}
        />
      )}

      {/* Profile & Security Modal */}
      {profileModal && (
        <ProfileModal
          user={user}
          onClose={() => setProfileModal(false)}
          onUserUpdated={(updated) => { setUser(prev => ({ ...prev, ...updated })); }}
          authHeaders={authHeaders}
          showToast={showToast}
        />
      )}

      {/* Auth Modal (Login / Register) */}
      {authModal && (
        <AuthModal
          onClose={() => setAuthModal(false)}
          onLoginSuccess={(u) => { setUser(u); setAuthModal(false); showToast(`Welcome, ${u.name}!`); }}
          showToast={showToast}
        />
      )}

      {/* Global Toast Notification */}
      {toast && (
        <div className="toast-msg">
          <span>{toast}</span>
          <X size={16} style={{ cursor: 'pointer' }} onClick={() => setToast('')} />
        </div>
      )}
    </>
  );
}

// ----------------------------------------------------
// CART & CHECKOUT VIEW
// ----------------------------------------------------
function CartCheckoutView({
  cart, cartSubtotal, user, updateCartQty, removeFromCart,
  setCart, setTab, setAuthModal, showToast, loadProducts, refreshCustomerOrders, authHeaders
}) {
  const [fulfillment, setFulfillment] = useState('DELIVERY'); // DELIVERY | PICKUP
  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [scheduledAt, setScheduledAt] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    d.setHours(11, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.address && !address) setAddress(user.address);
    if (user?.phone && !phone) setPhone(user.phone);
  }, [user]);

  const deliveryFee = fulfillment === 'DELIVERY' ? (cartSubtotal >= 300 ? 0 : 40) : 0;
  const grandTotal = cartSubtotal + deliveryFee;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      setAuthModal(true);
      showToast('Please sign in to place your order.');
      return;
    }

    if (cart.length === 0) {
      showToast('Your basket is empty');
      return;
    }

    if (fulfillment === 'DELIVERY' && !address.trim()) {
      showToast('Please provide a delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: cart.map(i => ({ productId: i.id, quantity: i.quantity })),
        fulfillment,
        address: fulfillment === 'DELIVERY' ? address.trim() : 'Store Pickup (Central Counter)',
        phone: phone.trim(),
        notes: notes.trim(),
        scheduledAt: fulfillment === 'PICKUP' ? scheduledAt : null
      };

      const res = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Checkout failed');
      }

      setCart([]);
      showToast(`Order #MD-${String(data.id).padStart(4, '0')} placed successfully!`);
      loadProducts();
      refreshCustomerOrders();
      setTab('orders');
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="empty-state">
        <ShoppingBag size={52} style={{ margin: '0 auto 16px', color: 'var(--muted-light)' }} />
        <h3>Your basket is empty</h3>
        <p style={{ marginBottom: '22px' }}>Explore our fresh produce and grocery collection to start shopping.</p>
        <button className="btn-primary" onClick={() => setTab('shop')}>
          Start Shopping <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div className="cart-items-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Shopping Basket ({cart.length} items)</h2>
          <button className="btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }} onClick={() => setCart([])}>
            <Trash2 size={14} /> Clear Basket
          </button>
        </div>

        {cart.map(item => (
          <div className="cart-item-row" key={item.id}>
            <div className="cart-thumb-box">
              <ProductImg product={item} className="cart-thumb-img" />
            </div>

            <div className="cart-item-info">
              <h4>{item.name}</h4>
              <p>{item.category?.name} · {item.unit || '1 pc'} · {money(item.price)} each</p>
              {item.stock < item.quantity && <span style={{ color: 'var(--danger)', fontSize: '11px', fontWeight: 800 }}>Only {item.stock} left in stock!</span>}
            </div>

            <div className="stepper">
              <button onClick={() => updateCartQty(item.id, -1)}><Minus size={13} /></button>
              <span>{item.quantity}</span>
              <button disabled={item.quantity >= item.stock} onClick={() => updateCartQty(item.id, 1)}><Plus size={13} /></button>
            </div>

            <div className="cart-line-price">{money(item.price * item.quantity)}</div>

            <button className="btn-icon" onClick={() => removeFromCart(item.id)} title="Remove item">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <form className="cart-sidebar" onSubmit={handleCheckout}>
        <h3>Order Summary & Fulfillment</h3>

        <div className="fulfillment-picker">
          <button
            type="button"
            className={`ful-btn ${fulfillment === 'DELIVERY' ? 'active' : ''}`}
            onClick={() => setFulfillment('DELIVERY')}
          >
            <Truck size={20} />
            <span>Home Delivery</span>
          </button>
          <button
            type="button"
            className={`ful-btn ${fulfillment === 'PICKUP' ? 'active' : ''}`}
            onClick={() => setFulfillment('PICKUP')}
          >
            <Clock3 size={20} />
            <span>Store Pickup</span>
          </button>
        </div>

        <div className="ful-details-box">
          {fulfillment === 'DELIVERY' ? (
            <>
              <label>Delivery Address *</label>
              <textarea
                required
                rows={2}
                placeholder="House/Flat number, Street, Landmark, City..."
                value={address}
                onChange={e => setAddress(e.target.value)}
              />

              <label>Contact Phone Number</label>
              <input
                type="tel"
                placeholder="+91 9876543210"
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />

              <label>Delivery Instructions (Optional)</label>
              <input
                placeholder="e.g. Ring bell, leave at door"
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </>
          ) : (
            <>
              <label>Pickup Location</label>
              <p style={{ fontSize: '12.5px', color: 'var(--ink-light)', marginBottom: '12px' }}>
                📍 <b>Mini D-Mart Store Pickup Counter #1</b><br />
                Central Market Complex, Andheri West
              </p>

              <label>Scheduled Pickup Date & Time *</label>
              <input
                type="datetime-local"
                required
                value={scheduledAt}
                onChange={e => setScheduledAt(e.target.value)}
              />

              <label>Contact Phone</label>
              <input
                type="tel"
                placeholder="+91 9876543210"
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />
            </>
          )}
        </div>

        <div className="summary-rows">
          <div className="sum-row">
            <span>Items Subtotal</span>
            <b>{money(cartSubtotal)}</b>
          </div>

          <div className="sum-row">
            <span>Fulfillment Fee</span>
            {fulfillment === 'DELIVERY' ? (
              deliveryFee === 0 ? <span className="free-tag">FREE (Orders &gt; ₹300)</span> : <b>{money(deliveryFee)}</b>
            ) : (
              <span className="free-tag">FREE PICKUP</span>
            )}
          </div>

          <div className="sum-row total">
            <span>Total Payable</span>
            <span style={{ color: 'var(--green)' }}>{money(grandTotal)}</span>
          </div>
        </div>

        <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
          {submitting ? 'Processing...' : `Place Order · ${money(grandTotal)}`} <ArrowRight size={16} />
        </button>
      </form>
    </div>
  );
}

// ----------------------------------------------------
// CUSTOMER ORDERS & RETURNS VIEW
// ----------------------------------------------------
function CustomerOrdersView({
  orders, myReturns, ordersSubTab, setOrdersSubTab,
  user, setAuthModal, onViewTracking, onCancelOrder, onRequestReturn
}) {
  if (!user) {
    return (
      <div className="empty-state">
        <UserIcon size={48} style={{ margin: '0 auto 12px', color: 'var(--muted)' }} />
        <h3>Sign in to view your orders</h3>
        <p style={{ marginBottom: '18px' }}>Log in with your account to access order tracking and return requests.</p>
        <button className="btn-primary" onClick={() => setAuthModal(true)}>Sign In</button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
        <button
          className={`chip-btn ${ordersSubTab === 'orders' ? 'active' : ''}`}
          onClick={() => setOrdersSubTab('orders')}
        >
          <ListOrdered size={15} /> Orders ({orders.length})
        </button>
        <button
          className={`chip-btn ${ordersSubTab === 'returns' ? 'active' : ''}`}
          onClick={() => setOrdersSubTab('returns')}
        >
          <RotateCcw size={15} /> Return & Exchange Requests ({myReturns.length})
        </button>
      </div>

      {ordersSubTab === 'orders' ? (
        orders.length > 0 ? (
          <div className="orders-list">
            {orders.map(order => {
              const canCancel = order.status === 'PLACED' || order.status === 'CONFIRMED';
              const isDelivered = order.status === 'DELIVERED';

              return (
                <div className="order-card" key={order.id}>
                  <div className="order-header-row">
                    <div className="order-id-block">
                      <h3>Order #MD-{String(order.id).padStart(4, '0')}</h3>
                      <p>Placed on {formatDateTime(order.createdAt)} · {order.fulfillment === 'PICKUP' ? '🏬 Store Pickup' : '🚚 Home Delivery'}</p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span className={`status-badge ${order.status}`}>{order.status.replace(/_/g, ' ')}</span>
                      <strong style={{ fontSize: '18px' }}>{money(order.total)}</strong>
                    </div>
                  </div>

                  {/* Items list with realistic thumbnails */}
                  <div style={{ background: '#f8faf6', padding: '14px 18px', borderRadius: '12px', fontSize: '13px' }}>
                    <div style={{ color: 'var(--muted)', marginBottom: '8px', fontWeight: 700 }}>Items ({order.items?.length || 0}):</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {order.items?.map(item => (
                        <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', border: '1px solid var(--line)', padding: '6px 10px', borderRadius: '8px' }}>
                          <div style={{ width: '30px', height: '30px', borderRadius: '6px', overflow: 'hidden' }}>
                            <ProductImg product={item.product || { name: 'Item' }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                          <span>{item.product?.name} × <b>{item.quantity}</b></span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
                      {order.fulfillment === 'PICKUP' ? (
                        <span>Scheduled Pickup: <b>{formatDateTime(order.scheduledAt)}</b></span>
                      ) : (
                        <span>Delivery Address: <b>{order.address}</b></span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn-secondary" style={{ fontSize: '12.5px' }} onClick={() => onViewTracking(order)}>
                        <Eye size={14} /> Track & Details
                      </button>

                      {canCancel && (
                        <button className="btn-danger" onClick={() => onCancelOrder(order.id)}>
                          <X size={14} /> Cancel Order
                        </button>
                      )}

                      {isDelivered && (
                        <button className="btn-secondary" style={{ fontSize: '12.5px', color: 'var(--green)', borderColor: 'var(--green)' }} onClick={() => onRequestReturn(order)}>
                          <RotateCcw size={14} /> Return / Exchange
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <ListOrdered size={48} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <h3>No orders placed yet</h3>
            <p>Your grocery orders will appear here once placed.</p>
          </div>
        )
      ) : (
        /* Return requests subtab */
        myReturns.length > 0 ? (
          <div className="orders-list">
            {myReturns.map(req => (
              <div className="order-card" key={req.id}>
                <div className="order-header-row">
                  <div>
                    <h3>{req.type} Request #{req.id}</h3>
                    <p>For Order #MD-{String(req.order?.id || req.orderId).padStart(4, '0')} · Submitted {formatDateTime(req.createdAt)}</p>
                  </div>
                  <span className={`status-badge ${req.status}`}>{req.status}</span>
                </div>

                <div style={{ fontSize: '13.5px', background: '#f8faf6', padding: '16px', borderRadius: '12px' }}>
                  <p><b>Product:</b> {req.productName} (Qty: {req.quantity})</p>
                  <p style={{ marginTop: '4px' }}><b>Reason:</b> {req.reason}</p>
                  {req.exchangeDetails && <p style={{ marginTop: '4px' }}><b>Exchange Details:</b> {req.exchangeDetails}</p>}
                  {req.refundAmount > 0 && <p style={{ marginTop: '4px' }}><b>Refund Amount:</b> <b className="green">{money(req.refundAmount)}</b></p>}
                  {req.staffNotes && <p style={{ marginTop: '6px', color: 'var(--info)' }}><b>Staff Note:</b> {req.staffNotes}</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <RotateCcw size={48} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <h3>No return or exchange requests</h3>
            <p>If you have delivered orders that require returns or replacements, submit them from the order card.</p>
          </div>
        )
      )}
    </div>
  );
}

// ----------------------------------------------------
// STAFF DASHBOARD VIEW (STORE OPERATIONS)
// ----------------------------------------------------
function StaffDashboardView({
  staffTab, setStaffTab, staffSummary, allOrders, allReturns,
  adminProducts, categories, authHeaders, refreshStaffData, loadProducts, showToast,
  setProductFormModal, setCategoryModal, setReturnProcessModal
}) {
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [orderFulfillFilter, setOrderFulfillFilter] = useState('');
  const [productSearch, setProductSearch] = useState('');

  // Handle Order Status Lifecycle Update
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API}/staff/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update order status');
      showToast(`Order #MD-${String(orderId).padStart(4, '0')} updated to ${newStatus}`);
      refreshStaffData();
      loadProducts();
    } catch (err) {
      showToast(err.message);
    }
  };

  // Handle Quick Stock Adjust
  const handleQuickStock = async (productId, delta) => {
    try {
      const res = await fetch(`${API}/products/${productId}/stock`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ delta })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to adjust stock');
      showToast(`Stock updated for ${data.name} (New Stock: ${data.stock})`);
      refreshStaffData();
      loadProducts();
    } catch (err) {
      showToast(err.message);
    }
  };

  const filteredOrders = useMemo(() => {
    return allOrders.filter(o => {
      const matchStatus = !orderStatusFilter || o.status === orderStatusFilter;
      const matchFulfill = !orderFulfillFilter || o.fulfillment === orderFulfillFilter;
      return matchStatus && matchFulfill;
    });
  }, [allOrders, orderStatusFilter, orderFulfillFilter]);

  const pickupOrders = useMemo(() => {
    return allOrders.filter(o => o.fulfillment === 'PICKUP');
  }, [allOrders]);

  const deliveryOrders = useMemo(() => {
    return allOrders.filter(o => o.fulfillment === 'DELIVERY');
  }, [allOrders]);

  const filteredAdminProducts = useMemo(() => {
    return adminProducts.filter(p =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category?.name.toLowerCase().includes(productSearch.toLowerCase())
    );
  }, [adminProducts, productSearch]);

  return (
    <div>
      {/* KPI Cards */}
      <div className="dashboard-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon green"><DollarSign /></div>
          <div className="kpi-info">
            <small>Total Revenue</small>
            <h3>{money(staffSummary?.totalRevenue || 0)}</h3>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon blue"><ListOrdered /></div>
          <div className="kpi-info">
            <small>Active Orders</small>
            <h3>{staffSummary?.inProgress || 0}</h3>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon amber"><Clock3 /></div>
          <div className="kpi-info">
            <small>Upcoming Pickups</small>
            <h3>{staffSummary?.upcomingPickups || 0}</h3>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon rose"><RotateCcw /></div>
          <div className="kpi-info">
            <small>Pending Returns</small>
            <h3>{staffSummary?.pendingReturns || 0}</h3>
          </div>
        </div>
      </div>

      {/* Staff Operations Subtabs */}
      <div className="chips-row" style={{ marginBottom: '22px' }}>
        <button className={`chip-btn ${staffTab === 'orders' ? 'active' : ''}`} onClick={() => setStaffTab('orders')}>
          <ListOrdered size={15} /> All Orders ({allOrders.length})
        </button>
        <button className={`chip-btn ${staffTab === 'pickups' ? 'active' : ''}`} onClick={() => setStaffTab('pickups')}>
          <Clock3 size={15} /> Store Pickups ({pickupOrders.length})
        </button>
        <button className={`chip-btn ${staffTab === 'deliveries' ? 'active' : ''}`} onClick={() => setStaffTab('deliveries')}>
          <Truck size={15} /> Home Deliveries ({deliveryOrders.length})
        </button>
        <button className={`chip-btn ${staffTab === 'inventory' ? 'active' : ''}`} onClick={() => setStaffTab('inventory')}>
          <Box size={15} /> Inventory Management ({adminProducts.length})
        </button>
        <button className={`chip-btn ${staffTab === 'returns' ? 'active' : ''}`} onClick={() => setStaffTab('returns')}>
          <RotateCcw size={15} /> Return & Exchange Processing ({allReturns.length})
        </button>
      </div>

      {/* Subtab 1: All Orders & Lifecycle Controls */}
      {staffTab === 'orders' && (
        <div className="data-table-wrap">
          <div className="table-toolbar">
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <select className="sort-select" value={orderStatusFilter} onChange={e => setOrderStatusFilter(e.target.value)}>
                <option value="">All Statuses</option>
                <option value="PLACED">PLACED</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="PREPARING">PREPARING</option>
                <option value="READY">READY</option>
                <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                <option value="DELIVERED">DELIVERED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>

              <select className="sort-select" value={orderFulfillFilter} onChange={e => setOrderFulfillFilter(e.target.value)}>
                <option value="">All Fulfillment</option>
                <option value="DELIVERY">Home Delivery</option>
                <option value="PICKUP">Store Pickup</option>
              </select>
            </div>

            <button className="btn-secondary" style={{ fontSize: '12px' }} onClick={refreshStaffData}>
              <RefreshCw size={13} /> Refresh
            </button>
          </div>

          <table className="custom-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Fulfillment</th>
                <th>Date & Schedule</th>
                <th>Items & Total</th>
                <th>Current Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id}>
                  <td><b>#MD-{String(order.id).padStart(4, '0')}</b></td>
                  <td>
                    <div><b>{order.customer?.name}</b></div>
                    <small style={{ color: 'var(--muted)' }}>{order.customer?.email}</small>
                  </td>
                  <td>
                    <span style={{ fontWeight: 700 }}>{order.fulfillment === 'PICKUP' ? '🏬 Pickup' : '🚚 Delivery'}</span>
                  </td>
                  <td>
                    <div>{formatDateTime(order.createdAt)}</div>
                    {order.scheduledAt && <small style={{ color: 'var(--info)', fontWeight: 600 }}>Scheduled: {formatDateTime(order.scheduledAt)}</small>}
                  </td>
                  <td>
                    <div><b>{money(order.total)}</b> ({order.items?.length || 0} items)</div>
                  </td>
                  <td>
                    <span className={`status-badge ${order.status}`}>{order.status}</span>
                  </td>
                  <td>
                    <select
                      className="sort-select"
                      style={{ fontSize: '12px', padding: '5px 10px' }}
                      value={order.status}
                      onChange={e => updateOrderStatus(order.id, e.target.value)}
                    >
                      <option value="PLACED">PLACED</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="PREPARING">PREPARING</option>
                      <option value="READY">READY</option>
                      <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Subtab 2: Upcoming Pickups */}
      {staffTab === 'pickups' && (
        <div className="data-table-wrap">
          <div className="table-toolbar">
            <h3>Scheduled Store Pickups ({pickupOrders.length})</h3>
          </div>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Scheduled Pickup Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pickupOrders.map(o => (
                <tr key={o.id}>
                  <td><b>#MD-{String(o.id).padStart(4, '0')}</b></td>
                  <td>{o.customer?.name}</td>
                  <td>{o.phone || o.customer?.phone || 'N/A'}</td>
                  <td><b style={{ color: 'var(--green)' }}>{formatDateTime(o.scheduledAt)}</b></td>
                  <td><span className={`status-badge ${o.status}`}>{o.status}</span></td>
                  <td>
                    {o.status === 'PREPARING' && (
                      <button className="btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }} onClick={() => updateOrderStatus(o.id, 'READY')}>
                        Mark Ready
                      </button>
                    )}
                    {o.status === 'READY' && (
                      <button className="btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }} onClick={() => updateOrderStatus(o.id, 'DELIVERED')}>
                        Complete Handover
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Subtab 3: Home Deliveries */}
      {staffTab === 'deliveries' && (
        <div className="data-table-wrap">
          <div className="table-toolbar">
            <h3>Home Delivery Orders ({deliveryOrders.length})</h3>
          </div>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Delivery Address</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {deliveryOrders.length > 0 ? (
                deliveryOrders.map(o => (
                  <tr key={o.id}>
                    <td><b>#MD-{String(o.id).padStart(4, '0')}</b></td>
                    <td>{o.customer?.name}</td>
                    <td style={{ maxWidth: '280px' }}>{o.address}</td>
                    <td>{o.phone || o.customer?.phone || 'N/A'}</td>
                    <td><span className={`status-badge ${o.status}`}>{o.status}</span></td>
                    <td>
                      {o.status === 'PREPARING' && (
                        <button className="btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }} onClick={() => updateOrderStatus(o.id, 'OUT_FOR_DELIVERY')}>
                          Dispatch
                        </button>
                      )}
                      {o.status === 'OUT_FOR_DELIVERY' && (
                        <button className="btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }} onClick={() => updateOrderStatus(o.id, 'DELIVERED')}>
                          Delivered
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '28px', color: 'var(--muted)', fontWeight: 700 }}>
                    No home delivery orders yet. Place an order with Home Delivery selected to see it here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Subtab 4: Inventory Management */}
      {staffTab === 'inventory' && (
        <div className="data-table-wrap">
          <div className="table-toolbar">
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                className="sort-select"
                style={{ width: '240px' }}
                placeholder="Search products..."
                value={productSearch}
                onChange={e => setProductSearch(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-secondary" style={{ fontSize: '12.5px' }} onClick={() => setCategoryModal(true)}>
                <Plus size={14} /> Add Category
              </button>
              <button className="btn-primary" style={{ fontSize: '12.5px' }} onClick={() => setProductFormModal({ mode: 'add', data: null })}>
                <Plus size={14} /> Add Product
              </button>
            </div>
          </div>

          <table className="custom-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock Level</th>
                <th>Quick Restock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAdminProducts.map(p => (
                <tr key={p.id} style={{ opacity: p.active ? 1 : 0.5 }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                        <ProductImg product={p} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div>
                        <b>{p.name}</b>
                        <small style={{ display: 'block', color: 'var(--muted)' }}>{p.unit}</small>
                      </div>
                    </div>
                  </td>
                  <td>{p.category?.name}</td>
                  <td><b>{money(p.price)}</b></td>
                  <td>
                    <span style={{
                      fontWeight: 800,
                      color: p.stock <= 0 ? 'var(--danger)' : p.stock < 10 ? 'var(--warning)' : 'var(--green)'
                    }}>
                      {p.stock} units {p.stock < 10 && '(Low)'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11.5px', fontWeight: 700 }} onClick={() => handleQuickStock(p.id, 10)}>
                        +10
                      </button>
                      <button className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11.5px', fontWeight: 700 }} onClick={() => handleQuickStock(p.id, 25)}>
                        +25
                      </button>
                    </div>
                  </td>
                  <td>
                    <button className="btn-icon" onClick={() => setProductFormModal({ mode: 'edit', data: p })} title="Edit Product">
                      <Edit3 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Subtab 5: Return & Exchange Processing */}
      {staffTab === 'returns' && (
        <div className="data-table-wrap">
          <div className="table-toolbar">
            <h3>Customer Return & Exchange Requests ({allReturns.length})</h3>
          </div>

          <table className="custom-table">
            <thead>
              <tr>
                <th>ID & Type</th>
                <th>Order</th>
                <th>Customer</th>
                <th>Item & Qty</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {allReturns.map(req => (
                <tr key={req.id}>
                  <td>
                    <b>#{req.id}</b> · <span className="role-pill CUSTOMER">{req.type}</span>
                  </td>
                  <td>#MD-{String(req.order?.id || req.orderId).padStart(4, '0')}</td>
                  <td>
                    <div><b>{req.user?.name}</b></div>
                    <small style={{ color: 'var(--muted)' }}>{req.user?.email}</small>
                  </td>
                  <td>
                    <b>{req.productName}</b> (Qty: {req.quantity})
                  </td>
                  <td style={{ maxWidth: '240px' }}>
                    <div>{req.reason}</div>
                    {req.exchangeDetails && <small style={{ color: 'var(--muted)' }}>Exchange: {req.exchangeDetails}</small>}
                  </td>
                  <td>
                    <span className={`status-badge ${req.status}`}>{req.status}</span>
                  </td>
                  <td>
                    <button
                      className="btn-primary"
                      style={{ fontSize: '12px', padding: '6px 12px' }}
                      onClick={() => setReturnProcessModal(req)}
                    >
                      Process
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// ADMIN PANEL VIEW (USER ROLES & AUDIT LOGS)
// ----------------------------------------------------
function AdminPanelView({
  adminTab, setAdminTab, adminUsers, auditLogs,
  authHeaders, refreshAdminData, showToast
}) {
  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await fetch(`${API}/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update role');
      showToast(`User ${data.email} role updated to ${newRole}`);
      refreshAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <div>
      <div className="chips-row" style={{ marginBottom: '22px' }}>
        <button className={`chip-btn ${adminTab === 'users' ? 'active' : ''}`} onClick={() => setAdminTab('users')}>
          <UserIcon size={15} /> User Management ({adminUsers.length})
        </button>
        <button className={`chip-btn ${adminTab === 'audit' ? 'active' : ''}`} onClick={() => setAdminTab('audit')}>
          <Shield size={15} /> System Audit Trail ({auditLogs.length})
        </button>
      </div>

      {adminTab === 'users' ? (
        <div className="data-table-wrap">
          <div className="table-toolbar">
            <h3>Registered Users & RBAC Roles</h3>
          </div>
          <table className="custom-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Assigned Access</th>
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              {adminUsers.map(u => (
                <tr key={u.id}>
                  <td>
                    <div><b>{u.name}</b></div>
                    <small style={{ color: 'var(--muted)' }}>{u.email}</small>
                  </td>
                  <td>
                    <div>{u.phone || 'No phone'}</div>
                    <small style={{ color: 'var(--muted)' }}>{u.address || 'No address'}</small>
                  </td>
                  <td>
                    <span className={`role-pill ${u.role}`}>{u.role}</span>
                  </td>
                  <td>
                    <select
                      className="sort-select"
                      value={u.role}
                      onChange={e => handleRoleChange(u.id, e.target.value)}
                    >
                      <option value="CUSTOMER">CUSTOMER</option>
                      <option value="STAFF">STAFF</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td>{formatDateTime(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="data-table-wrap">
          <div className="table-toolbar">
            <h3>System Audit Logs</h3>
          </div>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Performed By</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map(log => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(log.timestamp)}</td>
                  <td><span className="role-pill STAFF">{log.action}</span></td>
                  <td><b>{log.entityName} #{log.entityId}</b></td>
                  <td>{log.performedBy}</td>
                  <td>{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// PRODUCT DETAILS MODAL
// ----------------------------------------------------
function ProductDetailsModal({ product, cart, onClose, onAddToCart, onUpdateQty }) {
  const cartItem = cart.find(x => x.id === product.id);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>

        <div style={{ height: '220px', borderRadius: '16px', overflow: 'hidden', background: '#f8faf7', marginBottom: '20px', display: 'grid', placeItems: 'center' }}>
          <ProductImg product={product} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        <span className="card-cat">{product.category?.name}</span>
        <h2 style={{ margin: '6px 0 10px' }}>{product.name}</h2>
        <p style={{ color: 'var(--muted)', fontSize: '13.5px', marginBottom: '18px', lineHeight: 1.5 }}>{product.description}</p>

        <div style={{ background: '#f8faf6', borderRadius: '12px', padding: '16px', marginBottom: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 800 }}>PACK SIZE / UNIT</div>
            <b>{product.unit || '1 pc'}</b>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 800 }}>STOCK AVAILABILITY</div>
            <b style={{ color: product.stock > 0 ? 'var(--green)' : 'var(--danger)' }}>
              {product.stock > 0 ? `${product.stock} units in stock` : 'Out of Stock'}
            </b>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="price-text" style={{ fontSize: '24px' }}>{money(product.price)}</div>

          {cartItem ? (
            <div className="stepper">
              <button onClick={() => onUpdateQty(product.id, -1)}><Minus size={14} /></button>
              <span style={{ fontSize: '15px' }}>{cartItem.quantity}</span>
              <button disabled={cartItem.quantity >= product.stock} onClick={() => onUpdateQty(product.id, 1)}><Plus size={14} /></button>
            </div>
          ) : (
            <button className="btn-primary" disabled={product.stock <= 0} onClick={() => onAddToCart(product, 1)}>
              <Plus size={16} /> Add to Basket
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// ORDER TRACKING TIMELINE MODAL
// ----------------------------------------------------
function OrderTrackingModal({ order, onClose, onCancelOrder, onRequestReturn }) {
  const steps = order.fulfillment === 'PICKUP'
    ? ['PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED']
    : ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];

  const stepLabels = {
    PLACED: 'Order Placed',
    CONFIRMED: 'Confirmed',
    PREPARING: 'Packed & Ready',
    READY: 'Ready for Pickup',
    OUT_FOR_DELIVERY: 'Out for Delivery',
    DELIVERED: order.fulfillment === 'PICKUP' ? 'Collected' : 'Delivered',
    CANCELLED: 'Cancelled'
  };

  const currentIdx = steps.indexOf(order.status);
  const isCancelled = order.status === 'CANCELLED';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h2>Order Tracking #MD-{String(order.id).padStart(4, '0')}</h2>
            <p style={{ fontSize: '12.5px', color: 'var(--muted)' }}>Placed on {formatDateTime(order.createdAt)}</p>
          </div>
          <span className={`status-badge ${order.status}`}>{order.status}</span>
        </div>

        {/* Timeline Stepper */}
        {!isCancelled ? (
          <div className="timeline-track">
            {steps.map((s, idx) => {
              const completed = currentIdx >= idx;
              const active = currentIdx === idx;
              return (
                <div key={s} className={`timeline-step ${completed ? 'completed' : ''} ${active ? 'active' : ''}`}>
                  <div className="step-node">
                    {completed ? <Check size={14} /> : idx + 1}
                  </div>
                  <span>{stepLabels[s]}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '14px', borderRadius: '12px', textAlign: 'center', fontWeight: 800, margin: '14px 0' }}>
            ⚠️ This order was cancelled. Reserved inventory was restored.
          </div>
        )}

        {/* Order Details Breakdown */}
        <div style={{ background: '#f8faf6', borderRadius: '14px', padding: '20px', marginTop: '20px' }}>
          <h4 style={{ marginBottom: '14px' }}>Order Details</h4>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', fontSize: '13px', marginBottom: '18px' }}>
            <div>
              <span style={{ color: 'var(--muted)', display: 'block' }}>Fulfillment Method:</span>
              <b>{order.fulfillment === 'PICKUP' ? 'Store Pickup' : 'Home Delivery'}</b>
            </div>
            <div>
              <span style={{ color: 'var(--muted)', display: 'block' }}>Recipient:</span>
              <b>{order.customer?.name} ({order.phone || order.customer?.phone || 'N/A'})</b>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <span style={{ color: 'var(--muted)', display: 'block' }}>Address / Pickup Counter:</span>
              <b>{order.address}</b>
            </div>
          </div>

          <h5 style={{ marginBottom: '10px', fontSize: '13px' }}>Items ({order.items?.length}):</h5>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {order.items?.map(i => (
              <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13.5px', borderBottom: '1px solid var(--line)', paddingBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '6px', overflow: 'hidden' }}>
                    <ProductImg product={i.product || { name: 'Item' }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <span>{i.product?.name} × {i.quantity}</span>
                </div>
                <b>{money(i.unitPrice * i.quantity)}</b>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', paddingTop: '12px', borderTop: '2px solid var(--line)', fontSize: '16px', fontWeight: 800 }}>
            <span>Total Paid</span>
            <span style={{ color: 'var(--green)' }}>{money(order.total)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
          {(order.status === 'PLACED' || order.status === 'CONFIRMED') && (
            <button className="btn-danger" onClick={() => { onClose(); onCancelOrder(order.id); }}>
              <X size={14} /> Cancel Order
            </button>
          )}

          {order.status === 'DELIVERED' && (
            <button className="btn-primary" onClick={() => onRequestReturn(order)}>
              <RotateCcw size={14} /> Return / Exchange
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// RETURN & EXCHANGE MODAL (CUSTOMER)
// ----------------------------------------------------
function ReturnExchangeModal({ order, onClose, authHeaders, showToast, refreshCustomerOrders }) {
  const [type, setType] = useState('RETURN'); // RETURN | EXCHANGE
  const [orderItemId, setOrderItemId] = useState(order.items?.[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('Product damaged or defective');
  const [exchangeDetails, setExchangeDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedItem = order.items?.find(i => String(i.id) === String(orderItemId));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        orderId: order.id,
        orderItemId: orderItemId ? Number(orderItemId) : null,
        type,
        reason: reason.trim(),
        exchangeDetails: type === 'EXCHANGE' ? exchangeDetails.trim() : null,
        quantity: Number(quantity)
      };

      const res = await fetch(`${API}/returns`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit request');

      showToast(`${type} request submitted successfully! Staff will review shortly.`);
      refreshCustomerOrders();
      onClose();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>

        <h2>Request Return or Exchange</h2>
        <p style={{ fontSize: '12.5px', color: 'var(--muted)', marginBottom: '18px' }}>
          Order #MD-{String(order.id).padStart(4, '0')} · Delivered
        </p>

        <form onSubmit={handleSubmit}>
          <div className="fulfillment-picker" style={{ margin: '0 0 16px' }}>
            <button
              type="button"
              className={`ful-btn ${type === 'RETURN' ? 'active' : ''}`}
              onClick={() => setType('RETURN')}
            >
              <RotateCcw size={18} />
              <span>Return (Refund)</span>
            </button>
            <button
              type="button"
              className={`ful-btn ${type === 'EXCHANGE' ? 'active' : ''}`}
              onClick={() => setType('EXCHANGE')}
            >
              <RefreshCw size={18} />
              <span>Exchange (Replace)</span>
            </button>
          </div>

          <div className="form-group">
            <label>Select Item to {type === 'RETURN' ? 'Return' : 'Exchange'} *</label>
            <select
              value={orderItemId}
              onChange={e => {
                setOrderItemId(e.target.value);
                setQuantity(1);
              }}
            >
              {order.items?.map(i => (
                <option key={i.id} value={i.id}>
                  {i.product?.name} (Qty purchased: {i.quantity}) - {money(i.unitPrice)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Quantity *</label>
            <input
              type="number"
              min={1}
              max={selectedItem?.quantity || 1}
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Reason *</label>
            <select value={reason} onChange={e => setReason(e.target.value)}>
              <option value="Product damaged or defective">Product damaged or defective</option>
              <option value="Quality issue / expired">Quality issue / expired</option>
              <option value="Wrong item delivered">Wrong item delivered</option>
              <option value="Arrived past shelf life">Arrived past shelf life</option>
              <option value="Changed mind">Changed mind</option>
            </select>
          </div>

          {type === 'EXCHANGE' && (
            <div className="form-group">
              <label>Exchange Replacement Notes</label>
              <input
                placeholder="e.g. Please replace with a fresher batch"
                value={exchangeDetails}
                onChange={e => setExchangeDetails(e.target.value)}
              />
            </div>
          )}

          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
            {submitting ? 'Submitting...' : `Submit ${type} Request`}
          </button>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// STAFF RETURN PROCESS MODAL
// ----------------------------------------------------
function StaffReturnProcessModal({ request, onClose, authHeaders, showToast, refreshStaffData, loadProducts }) {
  const [status, setStatus] = useState(request.status || 'APPROVED');
  const [staffNotes, setStaffNotes] = useState(request.staffNotes || '');
  const [restock, setRestock] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleProcess = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/staff/returns/${request.id}/status`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({
          status,
          staffNotes: staffNotes.trim(),
          restock: restock && status === 'COMPLETED'
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update request');

      showToast(`Request #${request.id} updated to ${status}`);
      refreshStaffData();
      loadProducts();
      onClose();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>

        <h2>Process {request.type} Request #{request.id}</h2>
        <p style={{ color: 'var(--muted)', fontSize: '12.5px', marginBottom: '16px' }}>
          Customer: <b>{request.user?.name}</b> ({request.user?.email})
        </p>

        <div style={{ background: '#f8faf6', padding: '14px', borderRadius: '12px', fontSize: '13px', marginBottom: '16px' }}>
          <p><b>Product:</b> {request.productName} (Qty: {request.quantity})</p>
          <p style={{ marginTop: '4px' }}><b>Customer Reason:</b> {request.reason}</p>
          {request.refundAmount > 0 && <p style={{ marginTop: '4px' }}><b>Refund Value:</b> {money(request.refundAmount)}</p>}
        </div>

        <form onSubmit={handleProcess}>
          <div className="form-group">
            <label>Update Status *</label>
            <select value={status} onChange={e => setStatus(e.target.value)}>
              <option value="PENDING">PENDING</option>
              <option value="APPROVED">APPROVED</option>
              <option value="COMPLETED">COMPLETED (Approved & Settled)</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>

          <div className="form-group">
            <label>Staff Notes</label>
            <textarea
              rows={2}
              placeholder="e.g. Return accepted, refund initiated to customer"
              value={staffNotes}
              onChange={e => setStaffNotes(e.target.value)}
            />
          </div>

          {status === 'COMPLETED' && (
            <label className="toggle-label" style={{ marginBottom: '18px' }}>
              <input
                type="checkbox"
                checked={restock}
                onChange={e => setRestock(e.target.checked)}
              />
              Automatically restore {request.quantity} unit(s) to product inventory
            </label>
          )}

          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Decision'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// PRODUCT FORM MODAL (STAFF ADD/EDIT)
// ----------------------------------------------------
function ProductFormModal({ modalState, categories, onClose, authHeaders, showToast, refreshStaffData, loadProducts }) {
  const isEdit = modalState.mode === 'edit';
  const existing = modalState.data || {};

  const [name, setName] = useState(existing.name || '');
  const [description, setDescription] = useState(existing.description || '');
  const [price, setPrice] = useState(existing.price || '');
  const [stock, setStock] = useState(existing.stock || 0);
  const [unit, setUnit] = useState(existing.unit || '1 pc');
  const [imageUrl, setImageUrl] = useState(existing.imageUrl || 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80');
  const [categoryId, setCategoryId] = useState(existing.category?.id || categories[0]?.id || '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        stock: Number(stock),
        unit: unit.trim(),
        imageUrl: imageUrl.trim(),
        categoryId: Number(categoryId),
        active: true
      };

      const url = isEdit ? `${API}/products/${existing.id}` : `${API}/products`;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save product');

      showToast(`Product ${data.name} ${isEdit ? 'updated' : 'created'} successfully!`);
      refreshStaffData();
      loadProducts();
      onClose();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>

        <h2>{isEdit ? 'Edit Product' : 'Add New Product'}</h2>

        <form onSubmit={handleSubmit} style={{ marginTop: '16px' }}>
          <div className="form-group">
            <label>Product Name *</label>
            <input required value={name} onChange={e => setName(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Category *</label>
              <select required value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Photo Image URL (HTTPS) *</label>
              <input required value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://images.unsplash.com/..." />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Price (₹) *</label>
              <input required type="number" step="0.01" min="0.01" value={price} onChange={e => setPrice(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Stock Level *</label>
              <input required type="number" min="0" value={stock} onChange={e => setStock(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Unit / Size *</label>
              <input required value={unit} onChange={e => setUnit(e.target.value)} placeholder="e.g. 1 kg, 500 g, 1 L" />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea rows={2} value={description} onChange={e => setDescription(e.target.value)} />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
            {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// CATEGORY FORM MODAL
// ----------------------------------------------------
function CategoryFormModal({ onClose, authHeaders, showToast, loadCategories }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🏷️');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/products/categories`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ name: name.trim(), icon: icon.trim(), description: description.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create category');

      showToast(`Category "${data.name}" added successfully!`);
      loadCategories();
      onClose();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>

        <h2>Add Category</h2>

        <form onSubmit={handleSubmit} style={{ marginTop: '16px' }}>
          <div className="form-group">
            <label>Category Name *</label>
            <input required placeholder="e.g. Frozen Foods, Organic Bakery" value={name} onChange={e => setName(e.target.value)} />
          </div>

          <div className="form-group">
            <label>Icon Emoji</label>
            <input placeholder="e.g. 🥐, 🧊" value={icon} onChange={e => setIcon(e.target.value)} />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea rows={2} value={description} onChange={e => setDescription(e.target.value)} />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Category'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// PROFILE & SECURITY MODAL
// ----------------------------------------------------
function ProfileModal({ user, onClose, onUserUpdated, authHeaders, showToast }) {
  const [tab, setTab] = useState('info'); // info | password
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/auth/profile`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ name: name.trim(), phone: phone.trim(), address: address.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update profile');

      onUserUpdated({ name: data.name, phone: data.phone, address: data.address });
      showToast('Profile updated successfully!');
      onClose();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/auth/password`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to change password');

      showToast('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      onClose();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>

        <h2>User Profile & Security</h2>
        <p style={{ color: 'var(--muted)', fontSize: '12.5px', marginBottom: '16px' }}>{user.email} · Role: <b>{user.role}</b></p>

        <div className="chips-row" style={{ marginBottom: '18px' }}>
          <button className={`chip-btn ${tab === 'info' ? 'active' : ''}`} onClick={() => setTab('info')}>
            <UserIcon size={14} /> Profile Information
          </button>
          <button className={`chip-btn ${tab === 'password' ? 'active' : ''}`} onClick={() => setTab('password')}>
            <Lock size={14} /> Change Password
          </button>
        </div>

        {tab === 'info' ? (
          <form onSubmit={handleUpdateProfile}>
            <div className="form-group">
              <label>Full Name *</label>
              <input required value={name} onChange={e => setName(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input type="tel" placeholder="+91 9876543210" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Default Delivery Address</label>
              <textarea rows={2} placeholder="Flat, building, area, city..." value={address} onChange={e => setAddress(e.target.value)} />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
              {submitting ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label>Current Password *</label>
              <input required type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
            </div>

            <div className="form-group">
              <label>New Password (min 6 characters) *</label>
              <input required type="password" minLength={6} value={newPassword} onChange={e => setNewPassword(e.target.value)} />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
              {submitting ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// AUTH MODAL (LOGIN / REGISTER)
// ----------------------------------------------------
function AuthModal({ onClose, onLoginSuccess, showToast }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isRegister ? `${API}/auth/register` : `${API}/auth/login`;
      const payload = isRegister ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Authentication failed');

      onLoginSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (roleEmail) => {
    setEmail(roleEmail);
    setPassword('password');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>

        <div className="eyebrow"><Leaf size={14} /> WELCOME TO MINI DMART</div>
        <h2>{isRegister ? 'Create Your Account' : 'Welcome Back'}</h2>

        <form onSubmit={handleSubmit} style={{ marginTop: '16px' }}>
          {isRegister && (
            <div className="form-group">
              <label>Full Name *</label>
              <input required placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}

          <div className="form-group">
            <label>Email Address *</label>
            <input required type="email" placeholder="name@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>

          <div className="form-group">
            <label>Password (min 6 chars) *</label>
            <input required type="password" minLength={6} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
          </div>

          {error && <div className="form-error" style={{ marginBottom: '12px' }}>{error}</div>}

          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>

          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}
            onClick={() => { setIsRegister(!isRegister); setError(''); }}
          >
            {isRegister ? 'Already have an account? Sign In' : 'New here? Create Account'}
          </button>
        </form>

        {/* Demo Fast Login Buttons */}
        {!isRegister && (
          <div style={{ marginTop: '22px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
            <small style={{ color: 'var(--muted)', display: 'block', marginBottom: '8px', fontWeight: 800 }}>
              Quick Fill Demo Accounts:
            </small>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="chip-btn"
                style={{ fontSize: '11.5px', padding: '5px 10px' }}
                onClick={() => fillDemo('customer@dmart.local')}
              >
                Customer
              </button>
              <button
                type="button"
                className="chip-btn"
                style={{ fontSize: '11.5px', padding: '5px 10px' }}
                onClick={() => fillDemo('staff@dmart.local')}
              >
                Staff
              </button>
              <button
                type="button"
                className="chip-btn"
                style={{ fontSize: '11.5px', padding: '5px 10px' }}
                onClick={() => fillDemo('admin@dmart.local')}
              >
                Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Mount Root
const root = createRoot(document.getElementById('root'));
root.render(<App />);
