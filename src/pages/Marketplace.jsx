import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './Marketplace.css';

const initialProducts = [
  {
    id: 1,
    name: "Audífonos Bluetooth Pro Max",
    category: "Tecnología",
    price: 45990,
    originalPrice: 59990,
    seller: "TechStore Chile",
    starken: true,
    rating: 5,
    emoji: "🎧",
    image: "/products/audifonos.png",
    color: "#EDE9FE"
  },
  {
    id: 2,
    name: "Smartwatch Series 5 Pro GPS",
    category: "Tecnología",
    price: 89990,
    originalPrice: 119990,
    seller: "GadgetHub",
    starken: true,
    rating: 4,
    emoji: "⌚",
    image: "/products/smartwatch.png",
    color: "#E0F2FE"
  },
  {
    id: 3,
    name: "Tablet Android 10\" HD 64GB",
    category: "Tecnología",
    price: 129990,
    originalPrice: 149990,
    seller: "ElectroSur",
    starken: false,
    rating: 4,
    emoji: "📱",
    image: "/products/tablet.png",
    color: "#F1F5F9"
  },
  {
    id: 4,
    name: "Cerámica Mapuche artesanal",
    category: "Artesanía",
    price: 18500,
    originalPrice: 22000,
    seller: "Arte Ancestral",
    starken: true,
    rating: 5,
    emoji: "🏺",
    image: "/products/ceramica.png",
    color: "#FFEDD5"
  },
  {
    id: 5,
    name: "Collar Plata 925 artesanal",
    category: "Artesanía",
    price: 32000,
    originalPrice: 38000,
    seller: "Plata Viva",
    starken: false,
    rating: 4,
    emoji: "📿",
    image: "/products/collar.png",
    color: "#F1F5F9"
  },
  {
    id: 6,
    name: "Tejido Andino lana de alpaca",
    category: "Artesanía",
    price: 24990,
    originalPrice: 29990,
    seller: "Manos del Norte",
    starken: true,
    rating: 5,
    emoji: "🧣",
    image: "/products/tejido.png",
    color: "#FDF2F8"
  },
  {
    id: 7,
    name: "Parka Impermeable Montaña",
    category: "Ropa",
    price: 79990,
    originalPrice: 99990,
    seller: "OutdoorChile",
    starken: true,
    rating: 5,
    emoji: "🧥",
    image: "/products/parka.png",
    color: "#ECFDF5"
  },
  {
    id: 8,
    name: "Zapatillas Running Pro Trail",
    category: "Ropa",
    price: 54990,
    originalPrice: 69990,
    seller: "SportMax",
    starken: false,
    rating: 4,
    emoji: "👟",
    image: "/products/zapatillas.png",
    color: "#F1F5F9"
  },
  {
    id: 9,
    name: "Polera Premium Algodón Pima",
    category: "Ropa",
    price: 19990,
    originalPrice: 24990,
    seller: "Estilo Urbano",
    starken: true,
    rating: 4,
    emoji: "👕",
    image: "/products/polera.png",
    color: "#FFF1F2"
  },
  {
    id: 10,
    name: "Lámpara LED Escandinava",
    category: "Hogar",
    price: 39990,
    originalPrice: 49990,
    seller: "HomeStyle",
    starken: true,
    rating: 4,
    emoji: "💡",
    image: "/products/lampara.png",
    color: "#FEF9C3"
  },
  {
    id: 11,
    name: "Set Cocina Acero Inox 12pcs",
    category: "Hogar",
    price: 89990,
    originalPrice: 109990,
    seller: "CocinaPlus",
    starken: false,
    rating: 5,
    emoji: "🍳",
    image: "/products/cocina.png",
    color: "#F1F5F9"
  },
  {
    id: 12,
    name: "Set Cojines Decorativos x4",
    category: "Hogar",
    price: 29990,
    originalPrice: 35990,
    seller: "Deco Casa",
    starken: true,
    rating: 4,
    emoji: "🛋️",
    image: "/products/cojines.png",
    color: "#FAF5FF"
  }
];

const categoriesData = [
  { name: "Tecnología", count: 24 },
  { name: "Artesanía", count: 18 },
  { name: "Ropa", count: 31 },
  { name: "Hogar", count: 22 }
];

const Marketplace = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const isGuest = isLoggedIn ? false : (location.state?.isGuest !== false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [onlyStarken, setOnlyStarken] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [priceRange, setPriceRange] = useState(150000);
  const [wishlist, setWishlist] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [toastMessage, setToastMessage] = useState(null);

  // Estados del Carrito y Perfil
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [activeRole, setActiveRole] = useState(localStorage.getItem('userRole') || 'Somos Partner');
  const [cartAnimate, setCartAnimate] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const dropdownRef = useRef(null);

  // Dynamic branding colors based on the active role
  let logoSrc = '/logo-starken-morado.png';
  let logoStyle = { height: '36px' };
  let avatarBg = 'linear-gradient(135deg, #4c1d95, #2d0f6b)'; // Default to Somos Partner

  if (activeRole === 'Somos Partner') {
    logoSrc = '/logo-starken-morado.png';
    logoStyle = { height: '36px' };
    avatarBg = 'linear-gradient(135deg, #411C72, #2D0F6B)';
  } else if (activeRole === 'Empresas') {
    logoSrc = '/logo.png';
    logoStyle = { filter: 'hue-rotate(40deg) saturate(0.8) brightness(1.1)', height: '36px' };
    avatarBg = 'linear-gradient(135deg, #33798C, #1f4e5a)';
  } else {
    // Personas / Persona Natural
    logoSrc = '/logo.png';
    logoStyle = { height: '36px' };
    avatarBg = 'linear-gradient(135deg, #029E47, #016a2f)';
  }

  // SEO y limpieza al montar
  useEffect(() => {
    document.title = "Marketplace Somos Partner - Compra y Vende con Envíos Starken";
    const metaDesc = document.querySelector('meta[name="description"]');
    const descriptionText = "Explora el Marketplace de Somos Partner Starken. Vende tus productos, accede a envíos Starken con descuento, acumula puntos y gana retiros o embalajes gratis.";
    if (metaDesc) {
      metaDesc.setAttribute("content", descriptionText);
    } else {
      const newMeta = document.createElement('meta');
      newMeta.name = "description";
      newMeta.content = descriptionText;
      document.head.appendChild(newMeta);
    }
  }, []);

  // Cerrar dropdown de perfil al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Volver arriba al cambiar de página o filtros
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage, selectedCategory, onlyStarken]);

  const toggleWishlist = (id) => {
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
    const product = initialProducts.find(p => p.id === id);
    if (!wishlist.includes(id)) {
      showToast(`¡Añadido a favoritos: ${product.name}!`);
    } else {
      showToast(`Eliminado de favoritos: ${product.name}`);
    }
  };

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Agregar al carrito
  const addToCart = (product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        return [...prevCart, { ...product, quantity: 1 }];
      }
    });

    setCartAnimate(true);
    setTimeout(() => setCartAnimate(false), 500);

    showToast(`🛒 ¡Añadido al carrito: ${product.name}!`);
  };

  const updateCartQty = (id, change) => {
    setCart(prevCart => 
      prevCart.map(item => {
        if (item.id === id) {
          const newQty = item.quantity + change;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean)
    );
  };

  const removeFromCart = (id) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
    showToast("Producto eliminado del carrito.");
  };

  const handleProfileChange = (role) => {
    setActiveRole(role);
    localStorage.setItem('userRole', role);
    setIsProfileDropdownOpen(false);
    // Navegar de regreso al Dashboard con el perfil activado
    navigate('/dashboard', { state: { initialRole: role } });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  // Filtrado de productos en base a estados
  const filteredProducts = initialProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.seller.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? product.category === selectedCategory : true;
    const matchesStarken = onlyStarken ? product.starken === true : true;
    const matchesRating = selectedRating ? product.rating >= selectedRating : true;
    const matchesPrice = product.price <= priceRange;

    return matchesSearch && matchesCategory && matchesStarken && matchesRating && matchesPrice;
  });

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className={`mp-page-layout ${isDarkMode ? 'theme-dark' : ''}`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="mp-toast">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* CUSTOM NAV BAR (SOLO MARKETPLACE) */}
      <header className="mp-navbar">
        <div className="mp-nav-container">
          {/* Logo Starken dynamic branding based on active role */}
          <div className="mp-nav-left">
            <Link to={isGuest ? "/" : "/dashboard"} title={isGuest ? "Ir al Home" : "Ir al Dashboard"}>
              <img src={logoSrc} style={logoStyle} alt="Starken Logo" className="mp-nav-logo" />
            </Link>
            {!isGuest && (
              <div className="mp-nav-greeting">
                Hola, <span>Juan Pérez</span>
              </div>
            )}
          </div>

          {/* Buscador Integrado en el Navbar */}
          <form onSubmit={handleSearchSubmit} className="mp-nav-search-bar">
            <svg className="mp-nav-search-icon" viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input 
              type="text" 
              placeholder="Buscar productos, marcas o categorías..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            />
          </form>

          <div className="mp-nav-right">
            {/* Si es invitado, mostrar botón Ingresar. Si no, mostrar selector de perfil */}
            {isGuest ? (
              <Link to="/login" className="mp-nav-login-btn">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ marginRight: '6px' }}>
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                  <polyline points="10 17 15 12 10 7"></polyline>
                  <line x1="15" y1="12" x2="3" y2="12"></line>
                </svg>
                Ingresar
              </Link>
            ) : (
              <div className="mp-nav-profile-selector" ref={dropdownRef}>
                <div 
                  className="mp-profile-active"
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  title="Cambiar Perfil"
                >
                  <div className="mp-profile-avatar" style={{ background: avatarBg }}>JP</div>
                  <div className="mp-profile-info">
                    <span className="mp-profile-name">Juan Pérez</span>
                    <span className="mp-profile-role">{activeRole === 'Persona Natural' ? 'Personas' : activeRole}</span>
                  </div>
                  <svg className={`mp-chevron ${isProfileDropdownOpen ? 'open' : ''}`} viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </div>

                {isProfileDropdownOpen && (
                  <div className="mp-profile-dropdown">
                    <span className="mp-dropdown-title">Cambiar de perfil</span>
                    <button onClick={() => handleProfileChange('Persona Natural')}>Personas</button>
                    <button onClick={() => handleProfileChange('Somos Partner')}>Somos Partner</button>
                    <button onClick={() => handleProfileChange('Empresas')}>Empresas</button>
                    
                    <div className="mp-dropdown-divider"></div>
                    
                    <button 
                      className="mp-dropdown-action" 
                      onClick={() => { setIsDarkMode(!isDarkMode); setIsProfileDropdownOpen(false); }}
                    >
                      {isDarkMode ? (
                        <>
                          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginRight: '8px' }}>
                            <circle cx="12" cy="12" r="5"></circle>
                            <line x1="12" y1="1" x2="12" y2="3"></line>
                            <line x1="12" y1="21" x2="12" y2="23"></line>
                            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                            <line x1="1" y1="12" x2="3" y2="12"></line>
                            <line x1="21" y1="12" x2="23" y2="12"></line>
                            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                          </svg>
                          Modo Claro
                        </>
                      ) : (
                        <>
                          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginRight: '8px' }}>
                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                          </svg>
                          Modo Oscuro
                        </>
                      )}
                    </button>
                    
                    <button 
                      className="mp-dropdown-action" 
                      onClick={() => { showToast("Direccionando a Mi Cuenta..."); setIsProfileDropdownOpen(false); }}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginRight: '8px' }}>
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      Mi cuenta
                    </button>
                    
                    <div className="mp-dropdown-divider"></div>
                    
                    <button 
                      className="mp-dropdown-action text-danger" 
                      onClick={() => { 
                        localStorage.removeItem('isLoggedIn');
                        localStorage.removeItem('userRole');
                        navigate('/login', { state: { loggedOut: true } }); 
                      }}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginRight: '8px' }}>
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Icono del Carrito de Compras */}
            <button 
              className={`mp-nav-cart-btn ${cartAnimate ? 'pop-anim' : ''}`}
              onClick={() => setIsCartOpen(true)}
              title="Ver mi carrito de compras"
              aria-label="Ver mi carrito de compras"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              {cartItemsCount > 0 && (
                <span className="mp-nav-cart-badge">{cartItemsCount}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* SHOPPING CART DRAWER (SLIDES FROM RIGHT) */}
      {isCartOpen && (
        <div className="mp-cart-overlay" onClick={() => setIsCartOpen(false)}></div>
      )}
      <aside className={`mp-cart-drawer ${isCartOpen ? 'open' : 'closed'}`}>
        <div className="mp-cart-drawer-header">
          <div className="mp-cart-title-row">
            <span className="mp-cart-icon-wrapper">🛒</span>
            <h3>Tu Carrito</h3>
            <span className="mp-cart-items-count-tag">{cartItemsCount} items</span>
          </div>
          <button 
            className="mp-cart-close-btn" 
            onClick={() => setIsCartOpen(false)}
            title="Cerrar carrito"
            aria-label="Cerrar carrito"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2.5" fill="none">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="mp-cart-drawer-body">
          {cart.length === 0 ? (
            <div className="mp-cart-empty-state">
              <span className="empty-cart-emoji">🛍️</span>
              <h4>Tu carrito está vacío</h4>
              <p>Agrega productos desde el catálogo para empezar a acumular puntos Starken.</p>
              <button className="mp-cart-continue-btn" onClick={() => setIsCartOpen(false)}>Explorar Productos</button>
            </div>
          ) : (
            <div className="mp-cart-items-list">
              {cart.map(item => (
                <div key={item.id} className="mp-cart-item">
                  <div className="mp-cart-item-img" style={{ backgroundColor: item.color || '#F1F5F9' }}>
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="mp-cart-item-image" />
                    ) : (
                      <span>{item.emoji}</span>
                    )}
                  </div>
                  
                  <div className="mp-cart-item-details">
                    <span className="mp-cart-item-seller">{item.seller.toUpperCase()}</span>
                    <h4 className="mp-cart-item-name">{item.name}</h4>
                    <span className="mp-cart-item-price">${item.price.toLocaleString('es-CL')}</span>
                    
                    {item.starken && (
                      <span className="mp-cart-starken-tag">Suma puntos Starken 📦</span>
                    )}

                    <div className="mp-cart-item-actions">
                      <div className="mp-cart-qty-ctrl">
                        <button 
                          onClick={() => updateCartQty(item.id, -1)}
                          title="Disminuir cantidad"
                          aria-label="Disminuir cantidad"
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button 
                          onClick={() => updateCartQty(item.id, 1)}
                          title="Aumentar cantidad"
                          aria-label="Aumentar cantidad"
                        >
                          +
                        </button>
                      </div>

                      <button 
                        className="mp-cart-remove-btn" 
                        onClick={() => removeFromCart(item.id)}
                        title="Eliminar producto"
                        aria-label="Eliminar producto"
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="mp-cart-drawer-footer">
            <div className="mp-cart-total-row">
              <span>Subtotal</span>
              <span className="mp-cart-total-val">${cartTotalPrice.toLocaleString('es-CL')}</span>
            </div>
            
            <div className="mp-cart-pts-gain">
              <span>Puntos a ganar con esta compra:</span>
              <strong>+{cart.filter(item => item.starken).reduce((sum, item) => sum + (10 * item.quantity), 0)} pts 📦</strong>
            </div>

            <button 
              className="mp-cart-checkout-btn"
              onClick={() => {
                showToast("🎉 ¡Procediendo al pago con Starken!");
                setIsCartOpen(false);
                setCart([]);
              }}
              title="Proceder al pago seguro"
            >
              Proceder al pago
            </button>
          </div>
        )}
      </aside>

      {/* B) BANNER DE PUNTOS Y BENEFICIOS (COMPACTO Y CONDICIONAL) */}
      {!isGuest && activeRole === 'Somos Partner' && (
        <section className="mp-gamification-section">
          <div className="mp-gami-banner compact">
            {/* Lado izquierdo: Progreso de puntos */}
            <div className="mp-gami-col progress-col-compact">
              <div className="progress-value-row">
                <span className="progress-title">Mis Puntos Acumulados:</span>
                <span className="progress-pts"><strong>350</strong> / 500 pts</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: '70%' }}></div>
                <span className="progress-pct-tooltip">70%</span>
              </div>
              <span className="progress-hint-text">✨ +150 pts para Retiro gratis</span>
            </div>

            {/* Lado derecho: Hitos del mes compactos */}
            <div className="mp-gami-col milestones-col-compact">
              <h4>Próximos Hitos del Mes:</h4>
              <div className="milestones-row-compact">
                <div className="milestone-pill achieved" title="Embalaje gratis (Logrado)">
                  <span className="milestone-check">✓</span>
                  <span className="milestone-pill-text">15 envíos (Embalaje)</span>
                </div>
                <div className="milestone-pill active" title="Retiro gratis (En progreso)">
                  <span className="milestone-check">🔄</span>
                  <span className="milestone-pill-text">35 envíos (Retiro)</span>
                </div>
                <div className="milestone-pill pending" title="Cat. Montaña (Pendiente)">
                  <span className="milestone-check">○</span>
                  <span className="milestone-pill-text">50 envíos (-15%)</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* C) PANEL DE FILTROS + GRID DE PRODUCTOS */}
      <section className="mp-catalog-section">
        <div className="mp-catalog-container">
          
          {/* Columna Izquierda: Filtros */}
          <aside className="mp-filters-sidebar">
            <div className="filter-header-row">
              <h3>Filtros</h3>
              <button 
                className="clear-filters-btn"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('');
                  setOnlyStarken(false);
                  setSelectedRating(0);
                  setPriceRange(150000);
                  setCurrentPage(1);
                }}
              >
                Limpiar
              </button>
            </div>

            {/* Toggle Starken */}
            <div className="filter-section">
              <label className="starken-toggle-label">
                <div className="toggle-switch-wrapper">
                  <input 
                    type="checkbox" 
                    checked={onlyStarken}
                    onChange={(e) => { setOnlyStarken(e.target.checked); setCurrentPage(1); }}
                  />
                  <span className="toggle-slider"></span>
                </div>
                <span className="starken-toggle-text">
                  Solo envío Starken
                  <span className="starken-toggle-sub">Suma puntos 📦</span>
                </span>
              </label>
            </div>

            {/* Categorías */}
            <div className="filter-section">
              <h4>Categorías</h4>
              <div className="filter-categories-list">
                <button 
                  className={`category-filter-btn ${selectedCategory === '' ? 'active' : ''}`}
                  onClick={() => { setSelectedCategory(''); setCurrentPage(1); }}
                >
                  <span>Todas</span>
                  <span className="cat-count">{initialProducts.length}</span>
                </button>
                {categoriesData.map(cat => (
                  <button 
                    key={cat.name} 
                    className={`category-filter-btn ${selectedCategory === cat.name ? 'active' : ''}`}
                    onClick={() => { setSelectedCategory(cat.name); setCurrentPage(1); }}
                  >
                    <span>{cat.name}</span>
                    <span className="cat-count">{cat.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Rango Precio */}
            <div className="filter-section">
              <h4>Precio Máximo</h4>
              <div className="price-slider-container">
                <input 
                  type="range" 
                  min="5000" 
                  max="150000" 
                  step="5000"
                  value={priceRange} 
                  onChange={(e) => { setPriceRange(Number(e.target.value)); setCurrentPage(1); }}
                  className="price-slider"
                />
                <div className="price-values">
                  <span>$5.000</span>
                  <span className="current-price-val">${priceRange.toLocaleString('es-CL')}</span>
                </div>
              </div>
            </div>

            {/* Courier */}
            <div className="filter-section">
              <h4>Courier</h4>
              <div className="filter-checkboxes">
                <label className="filter-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={onlyStarken}
                    onChange={(e) => { setOnlyStarken(e.target.checked); setCurrentPage(1); }}
                  />
                  <span>Starken</span>
                </label>
                <label className="filter-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={!onlyStarken}
                    disabled
                  />
                  <span>Otros couriers</span>
                </label>
              </div>
            </div>

            {/* Calificación */}
            <div className="filter-section">
              <h4>Calificación mínima</h4>
              <div className="rating-filter-options">
                {[5, 4, 3].map(rating => (
                  <button 
                    key={rating}
                    className={`rating-filter-btn ${selectedRating === rating ? 'active' : ''}`}
                    onClick={() => { setSelectedRating(selectedRating === rating ? 0 : rating); setCurrentPage(1); }}
                  >
                    <span className="stars-gold">
                      {"★".repeat(rating)}{"☆".repeat(5 - rating)}
                    </span>
                    <span>o más</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Columna Derecha: Catálogo y Paginación */}
          <main className="mp-catalog-main">
            
            {/* Header del catálogo */}
            <div className="catalog-header-meta">
              <p className="catalog-results-count">
                Mostrando <strong>{filteredProducts.length}</strong> de <strong>{initialProducts.length}</strong> productos
              </p>
              {selectedCategory && (
                <span className="active-filter-badge">
                  Categoría: {selectedCategory}
                  <button className="remove-badge-btn" onClick={() => { setSelectedCategory(''); setCurrentPage(1); }}>×</button>
                </span>
              )}
              {onlyStarken && (
                <span className="active-filter-badge">
                  Solo Starken 📦
                  <button className="remove-badge-btn" onClick={() => { setOnlyStarken(false); setCurrentPage(1); }}>×</button>
                </span>
              )}
            </div>

            {/* Grid de Productos */}
            {filteredProducts.length === 0 ? (
              <div className="mp-empty-catalog">
                <span className="empty-emoji">🔍</span>
                <h3>No encontramos productos</h3>
                <p>Prueba ajustando los filtros o cambiando tu término de búsqueda.</p>
                <button 
                  className="mp-reset-btn"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('');
                    setOnlyStarken(false);
                    setSelectedRating(0);
                    setPriceRange(150000);
                  }}
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="mp-products-grid">
                {filteredProducts.map(product => {
                  const isWishlisted = wishlist.includes(product.id);
                  return (
                    <article key={product.id} className="mp-product-card">
                      
                      {/* Imagen con hover zoom y wishlist */}
                      <div className="mp-card-img-wrapper" style={{ backgroundColor: product.color || '#F1F5F9' }}>
                        {product.image ? (
                          <img src={product.image} alt={product.name} className="mp-card-image" />
                        ) : (
                          <span className="mp-card-emoji">{product.emoji || "🎁"}</span>
                        )}
                        
                        {/* Wishlist button */}
                        <button 
                          className={`mp-wishlist-btn ${isWishlisted ? 'active' : ''}`}
                          onClick={() => toggleWishlist(product.id)}
                          title={isWishlisted ? "Quitar de favoritos" : "Guardar en favoritos"}
                        >
                          {isWishlisted ? "♥" : "♡"}
                        </button>

                        {/* Badges de producto */}
                        <div className="mp-card-badges-wrapper">
                          <span className="mp-card-cat-badge">{product.category}</span>
                          {product.starken && (
                            <span className="mp-card-starken-badge" title="Este envío suma puntos Starken">
                              Envío Starken 📦
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Info del producto */}
                      <div className="mp-product-card-info">
                        <span className="mp-card-seller">{product.seller.toUpperCase()}</span>
                        
                        <h4 className="mp-card-name" title={product.name}>
                          {product.name}
                        </h4>

                        {/* Rating stars */}
                        <div className="mp-card-rating-row">
                          <span className="stars-gold">
                            {"★".repeat(product.rating)}{"☆".repeat(5 - product.rating)}
                          </span>
                          <span className="rating-val">({product.rating}.0)</span>
                        </div>

                        {/* Precios */}
                        <div className="mp-card-price-row">
                          <span className="price-current">${product.price.toLocaleString('es-CL')}</span>
                          {product.originalPrice && (
                            <span className="price-original">${product.originalPrice.toLocaleString('es-CL')}</span>
                          )}
                        </div>

                        {/* CTA button */}
                        <button 
                          className="mp-card-buy-btn"
                          onClick={() => addToCart(product)}
                        >
                          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                            <circle cx="9" cy="21" r="1"></circle>
                            <circle cx="20" cy="21" r="1"></circle>
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                          </svg>
                          Comprar
                        </button>
                      </div>

                    </article>
                  );
                })}
              </div>
            )}

            {/* D) PAGINACIÓN */}
            <footer className="mp-pagination">
              <button 
                className="mp-pag-arrow"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                title="Página Anterior"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
              </button>

              <div className="mp-pag-pages">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(pageNum => (
                  <button 
                    key={pageNum}
                    className={`mp-pag-btn ${currentPage === pageNum ? 'active' : ''}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button 
                className="mp-pag-arrow"
                onClick={() => setCurrentPage(prev => Math.min(8, prev + 1))}
                disabled={currentPage === 8}
                title="Página Siguiente"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
            </footer>

          </main>

        </div>
      </section>
      
      {/* Botón flotante para volver a Home/Dashboard */}
      <div className="mp-bottom-nav-back">
        <Link to={isGuest ? "/" : "/dashboard"} className="mp-back-btn">
          {isGuest ? "← Volver al Home" : "← Volver al Dashboard"}
        </Link>
      </div>

    </div>
  );
};

export default Marketplace;
