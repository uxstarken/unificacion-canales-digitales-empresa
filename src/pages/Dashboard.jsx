import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './Dashboard.css';
import './Onboarding.css';
import TrackingModule from '../components/TrackingModule';

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeRole, setActiveRole] = useState('Empresas');
  const [currentView, setCurrentView] = useState('home'); // 'home' | 'seguimiento'
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isGamiExpanded, setIsGamiExpanded] = useState(false);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const [showTrackingHelp, setShowTrackingHelp] = useState(false);
  const dropdownRef = useRef(null);
  const exportDropdownRef = useRef(null);
  const trackingHelpRef = useRef(null);

  const [isOnboardingActive, setIsOnboardingActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [tooltipStyle, setTooltipStyle] = useState({});
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const getOnboardingSteps = () => {
    if (activeRole === 'Somos Partner') {
      return [
        {
          title: "Asistencia Starkin SP IA",
          body: "Tu asistente de IA Starkin SP está aquí para ayudarte con dudas sobre tu categoría, descuentos o agendamiento de retiros.",
          mascot: "Starkin SP"
        },
        {
          title: "Cotizar",
          body: "Calcula el valor de tu envío al instante con nuestro cotizador digital.",
          mascot: "Cotizador"
        },
        {
          title: "Enviar",
          body: "Emite tu orden digital y realiza tus despachos de manera rápida y segura.",
          mascot: "Emisión"
        },
        {
          title: "Buscador de Sucursales",
          body: "Encuentra nuestras sucursales y Puntos Starken a nivel nacional, revisa sus horarios de atención y ubicaciones en el mapa.",
          mascot: "Sucursales"
        },
        {
          title: "Seguimiento Rápido",
          body: "Ingresa el número de seguimiento de 9 dígitos para rastrear el estado y la fecha estimada de entrega al instante.",
          mascot: "Seguimiento"
        },
        {
          title: "Estado de Envíos (Monitor)",
          body: "Visualiza el estado de tus despachos de los últimos 30 días y gestiona incidencias de forma proactiva.",
          mascot: "Monitoreo"
        },
        {
          title: "Programa de Beneficios",
          body: "¡Haz envíos para subir de categoría! Pasa de Colina a Montaña para aumentar tu descuento al 15% y desbloquear retiros gratis.",
          mascot: "Beneficios"
        }
      ];
    }
    return [
      {
        title: "Asistencia Starkin IA",
        body: "Si tienes cualquier duda, pregúntale a nuestra IA Starkin. Te ayudará a cotizar y realizar seguimiento rápido de tus encomiendas.",
        mascot: "Starkin"
      },
      {
        title: "Cotizar",
        body: "Calcula el valor de tu envío al instante con nuestro cotizador digital.",
        mascot: "Cotizador"
      },
      {
        title: "Enviar",
        body: "Emite tu orden digital y realiza tus despachos de manera rápida y segura.",
        mascot: "Emisión"
      },
      {
        title: "Buscador de Sucursales",
        body: "Encuentra nuestras sucursales y Puntos Starken a nivel nacional, revisa sus horarios de atención y ubicaciones en el mapa.",
        mascot: "Sucursales"
      },
      {
        title: "Seguimiento Rápido",
        body: "Ingresa el número de seguimiento de 9 dígitos para conocer el estado actual y la fecha de entrega estimada de tu paquete.",
        mascot: "Seguimiento"
      }
    ];
  };

  const onboardingSteps = getOnboardingSteps();

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Estados del Monitor de Excepciones B2B
  const [b2bExceptions, setB2bExceptions] = useState([
    {
      id: '222456900',
      type: 'address',
      desc: 'Dirección incorrecta o incompleta',
      route: 'Santiago → Viña del Mar',
      client: 'Alimentos Selectos S.A.',
      date: '17 Jun, 2026',
      priority: 'high',
      status: 'pending',
      resolvedValue: ''
    },
    {
      id: '222456901',
      type: 'reschedule',
      desc: 'Cliente no se encontraba en domicilio',
      route: 'Antofagasta → Calama',
      client: 'Distribuidora Loa',
      date: '17 Jun, 2026',
      priority: 'medium',
      status: 'pending',
      resolvedValue: ''
    },
    {
      id: '222456902',
      type: 'contact',
      desc: 'Teléfono de contacto no responde',
      route: 'Concepción → Los Ángeles',
      client: 'Maderas del Sur',
      date: '16 Jun, 2026',
      priority: 'medium',
      status: 'pending',
      resolvedValue: ''
    },
    {
      id: '222456903',
      type: 'damage',
      desc: 'Paquete con embalaje dañado (Requiere confirmación)',
      route: 'Puerto Montt → Castro',
      client: 'Comercial Castro Ltda.',
      date: '15 Jun, 2026',
      priority: 'high',
      status: 'pending',
      resolvedValue: ''
    }
  ]);
  const [b2bFilter, setB2bFilter] = useState('all');
  const [b2bSearch, setB2bSearch] = useState('');
  const [resolvingB2bId, setResolvingB2bId] = useState(null);
  const [isB2bCreditExpanded, setIsB2bCreditExpanded] = useState(false);

  // Estados de formularios para excepciones B2B
  const [newAddress, setNewAddress] = useState('');
  const [newDeptOffice, setNewDeptOffice] = useState('');
  const [newRescheduleDate, setNewRescheduleDate] = useState('');
  const [newRescheduleTime, setNewRescheduleTime] = useState('morning');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [damageAction, setDamageAction] = useState('continue');

  // Estados de Incidencias Somos Partner
  const [partnerIncidents, setPartnerIncidents] = useState([
    {
      id: '222456910',
      recipient: 'María José Prat',
      type: 'address',
      desc: 'Dirección no encontrada (Falta N° de depto)',
      route: 'Santiago → Concepción',
      status: 'pending',
      resolvedValue: ''
    },
    {
      id: '222456911',
      recipient: 'Klaus Neumann',
      type: 'contact',
      desc: 'Destinatario no responde (Contacto bloqueado)',
      route: 'Santiago → Temuco',
      status: 'pending',
      resolvedValue: ''
    }
  ]);
  const [resolvingPartnerId, setResolvingPartnerId] = useState(null);
  const [partnerAddressInput, setPartnerAddressInput] = useState('');
  const [partnerContactInput, setPartnerContactInput] = useState('');

  const handleResolvePartner = (id) => {
    setResolvingPartnerId(id);
    setPartnerAddressInput('');
    setPartnerContactInput('');
  };

  const handleConfirmResolvePartner = (id, type) => {
    setPartnerIncidents(prev => prev.map(inc => {
      if (inc.id === id) {
        let resolvedVal = '';
        if (type === 'address') {
          resolvedVal = `Dirección corregida: ${partnerAddressInput}`;
        } else if (type === 'contact') {
          resolvedVal = `Nuevo teléfono de contacto: ${partnerContactInput}`;
        }
        return {
          ...inc,
          status: 'resolved',
          resolvedValue: resolvedVal
        };
      }
      return inc;
    }));
    setResolvingPartnerId(null);
  };

  const handleStartResolve = (id) => {
    setResolvingB2bId(id);
    setNewAddress('');
    setNewDeptOffice('');
    setNewRescheduleDate('');
    setNewRescheduleTime('morning');
    setNewContactPhone('');
    setDamageAction('continue');
  };

  const handleCancelResolve = () => {
    setResolvingB2bId(null);
  };

  const handleConfirmResolve = (id, type) => {
    setB2bExceptions(prev => prev.map(exc => {
      if (exc.id === id) {
        let resolvedVal = '';
        if (type === 'address') {
          resolvedVal = `Dirección corregida: ${newAddress}${newDeptOffice ? `, Depto/Of: ${newDeptOffice}` : ''}`;
        } else if (type === 'reschedule') {
          resolvedVal = `Reagendado para: ${newRescheduleDate} (Bloque: ${newRescheduleTime === 'morning' ? 'Mañana (9:00 - 14:00)' : 'Tarde (14:00 - 18:00)'})`;
        } else if (type === 'contact') {
          resolvedVal = `Nuevo teléfono de contacto registrado: ${newContactPhone}`;
        } else if (type === 'damage') {
          resolvedVal = damageAction === 'continue' 
            ? 'Instrucción recibida: Continuar con el despacho (Aceptado por cliente)' 
            : 'Instrucción recibida: Retornar a origen para reempaque';
        }
        return {
          ...exc,
          status: 'resolved',
          resolvedValue: resolvedVal
        };
      }
      return exc;
    }));
    setResolvingB2bId(null);
  };

  // Capturar rol inicial desde la pantalla intermedia SelectRole
  useEffect(() => {
    localStorage.setItem('isLoggedIn', 'true');
    const params = new URLSearchParams(location.search);
    if (params.get('view') === 'seguimiento' || location.state?.view === 'seguimiento') {
      setCurrentView('seguimiento');
    }
    if (location.state?.initialRole) {
      setActiveRole(location.state.initialRole);
      localStorage.setItem('userRole', location.state.initialRole);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  useEffect(() => {
    localStorage.setItem('userRole', activeRole);
  }, [activeRole]);

  // Auto-trigger onboarding for Persona Natural or Somos Partner if not completed
  useEffect(() => {
    if (activeRole === 'Persona Natural') {
      const completed = localStorage.getItem('starken_onboarding_completed');
      if (!completed) {
        setIsOnboardingActive(true);
        setCurrentStep(1);
      } else {
        setIsOnboardingActive(false);
      }
    } else if (activeRole === 'Somos Partner') {
      const completedSP = localStorage.getItem('starken_onboarding_sp_completed');
      if (!completedSP) {
        setIsOnboardingActive(true);
        setCurrentStep(1);
      } else {
        setIsOnboardingActive(false);
      }
    } else {
      setIsOnboardingActive(false);
    }
  }, [activeRole]);

  // Disable main container scroll during onboarding
  useEffect(() => {
    const mainContent = document.querySelector('.db-main-content');
    if (!mainContent) return;
    if (isOnboardingActive) {
      mainContent.style.overflowY = 'hidden';
    } else {
      mainContent.style.overflowY = 'auto';
    }
    return () => {
      mainContent.style.overflowY = 'auto';
    };
  }, [isOnboardingActive]);

  // Handle window resizing
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Calculate onboarding tooltip positions dynamically
  useEffect(() => {
    if (!isOnboardingActive || (activeRole !== 'Persona Natural' && activeRole !== 'Somos Partner')) return;

    const getTargetSelector = () => {
      const stepSelectors = {
        'Somos Partner': [
          '.db-ai-search-bar',
          '.qa-card:nth-of-type(1)', // Cotizar
          '.qa-card:nth-of-type(2)', // Enviar
          '.qa-card:nth-of-type(3)', // Sucursales
          '.db-search-area',        // Seguimiento
          '.sp-operative-monitor',   // Monitoreo
          '.db-gamification-widget'  // Beneficios
        ],
        'Persona Natural': [
          '.db-ai-search-bar',
          '.qa-card:nth-of-type(1)', // Cotizar
          '.qa-card:nth-of-type(2)', // Enviar
          '.qa-card:nth-of-type(3)', // Sucursales
          '.db-search-area'        // Seguimiento
        ]
      };
      
      const selectors = stepSelectors[activeRole];
      if (!selectors) return null;
      return selectors[currentStep - 1] || null;
    };

    const selector = getTargetSelector();
    if (!selector) return;

    const timer = setTimeout(() => {
      const element = document.querySelector(selector);
      if (element) {
        const mainContent = document.querySelector('.db-main-content');
        if (mainContent) {
          const header = document.querySelector('.db-topbar');
          const headerHeight = header ? header.offsetHeight : 90;
          
          const elementRect = element.getBoundingClientRect();
          const mainRect = mainContent.getBoundingClientRect();
          
          // Absolute position relative to mainContent scrollable area
          const elementTop = elementRect.top - mainRect.top + mainContent.scrollTop;
          const elementBottom = elementTop + elementRect.height;
          
          // Default scroll position (places element top just below sticky header)
          const defaultScrollTop = Math.max(0, elementTop - headerHeight - 16);
          
          // Safe tooltip dimensions (generous to avoid cuts)
          const tooltipHeight = 240; 
          const tooltipWidth = 330;
          const padding = 12;
          
          // Scroll needed to fit tooltip below element without overflow
          const S_below = elementBottom + padding + tooltipHeight - (window.innerHeight - padding);
          
          let targetScrollTop = defaultScrollTop;
          let arrowDirection = 'up';
          
          if (S_below > defaultScrollTop) {
            // Cap scroll to ensure at least some of the element remains visible
            const maxScrollToShowElement = elementBottom - headerHeight - 100;
            if (S_below <= maxScrollToShowElement) {
              targetScrollTop = S_below;
              arrowDirection = 'up';
            } else {
              // Element is too tall, try placing tooltip ABOVE
              const S_above = elementTop - tooltipHeight - padding - (headerHeight + padding);
              if (S_above >= 0) {
                targetScrollTop = S_above;
                arrowDirection = 'down';
              } else {
                targetScrollTop = defaultScrollTop;
              }
            }
          }
          
          const maxScrollTop = mainContent.scrollHeight - mainContent.clientHeight;
          const finalScrollTop = Math.max(0, Math.min(targetScrollTop, maxScrollTop));
          
          // Viewport coordinates of element AFTER scroll completes
          const rectTop = mainRect.top + (elementTop - finalScrollTop);
          const rectBottom = rectTop + elementRect.height;
          const rectLeft = elementRect.left;
          const rectWidth = elementRect.width;
          
          // Scroll container to the final calculated position
          mainContent.scrollTo({
            top: finalScrollTop,
            behavior: 'smooth'
          });
          
          let top;
          if (arrowDirection === 'up') {
            top = rectBottom + padding;
          } else {
            top = rectTop - tooltipHeight - padding;
          }
          
          // Viewport boundary checks
          const minTop = headerHeight + padding;
          const maxTop = window.innerHeight - tooltipHeight - padding;
          if (top < minTop) {
            top = minTop;
            arrowDirection = 'up';
          } else if (top > maxTop) {
            top = maxTop;
            arrowDirection = 'down';
          }
          
          let left = rectLeft + rectWidth / 2 - tooltipWidth / 2;
          if (left < 16) {
            left = 16;
          } else if (left + tooltipWidth > window.innerWidth - 16) {
            left = window.innerWidth - tooltipWidth - 16;
          }
          
          setTooltipStyle({
            top: `${top}px`,
            left: `${left}px`,
            arrowDirection
          });
        }
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [currentStep, isOnboardingActive, activeRole, windowWidth]);

  const handleSkipOnboarding = () => {
    if (activeRole === 'Somos Partner') {
      localStorage.setItem('starken_onboarding_sp_completed', 'true');
    } else {
      localStorage.setItem('starken_onboarding_completed', 'true');
    }
    setIsOnboardingActive(false);
  };

  const handleNextStep = () => {
    if (currentStep < onboardingSteps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSkipOnboarding();
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Keyboard navigation for onboarding steps
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOnboardingActive) return;
      
      if (e.key === 'ArrowRight') {
        handleNextStep();
      } else if (e.key === 'ArrowLeft') {
        handlePrevStep();
      } else if (e.key === 'Escape') {
        handleSkipOnboarding();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOnboardingActive, currentStep, onboardingSteps]);

  // Auto scroll to bottom of chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isTyping]);

  // Dynamic welcome message based on selected profile role
  useEffect(() => {
    const mascotName = activeRole === 'Somos Partner' ? 'Starkin SP' : activeRole === 'Empresas' ? 'Starkin Empresas' : 'Starkin';
    const welcomeText = activeRole === 'Somos Partner' 
      ? `¡Hola Juan! Soy ${mascotName}, tu asistente de Somos Partner. ¿Quieres saber cómo subir de categoría, revisar tus descuentos o agendar un retiro?`
      : activeRole === 'Empresas'
        ? `Bienvenido, Juan. Soy ${mascotName}. Te puedo ayudar a importar envíos masivos desde Excel, revisar tu cuenta corriente o conectar la API de VTEX.`
        : `¡Hola Juan! Soy ${mascotName}, tu asistente Starken. ¿En qué puedo ayudarte hoy? Puedes preguntarme cómo cotizar un envío o rastrear tu paquete.`;
        
    setChatMessages([
      { sender: 'starkin', text: welcomeText }
    ]);
  }, [activeRole]);

  const getSuggestions = () => {
    if (activeRole === 'Somos Partner') {
      return [
        '¿Cómo subir a Categoría Montaña?',
        'Revisar mi ahorro acumulado',
        '¿Cómo solicitar un retiro gratis?'
      ];
    } else if (activeRole === 'Empresas') {
      return [
        '¿Cómo subir un Excel masivo?',
        'Consultar mi disponible de crédito',
        'Estado de integración VTEX'
      ];
    } else {
      return [
        '¿Cómo cotizar un paquete?',
        '¿Dónde está mi envío N°222456801?',
        'Buscar sucursales Starken'
      ];
    }
  };

  const handleSendMessage = (textToSend) => {
    const userText = textToSend || chatInput;
    if (!userText.trim()) return;

    setChatMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = '';
      const textLower = userText.toLowerCase();

      if (activeRole === 'Somos Partner') {
        if (textLower.includes('categoría') || textLower.includes('categoria') || textLower.includes('montaña')) {
          reply = '¡Estás muy cerca! Actualmente has realizado 35 envíos de los 50 necesarios para pasar a la Categoría Montaña. Cuando lo logres, tu descuento aumentará al 15% en todos tus envíos.';
        } else if (textLower.includes('ahorro') || textLower.includes('acumulado') || textLower.includes('ahorrado')) {
          reply = 'Este mes has acumulado un ahorro total de $45.200 gracias a tus beneficios de Somos Partner en la Categoría Colina (-10% en envíos).';
        } else if (textLower.includes('retiro') || textLower.includes('gratis') || textLower.includes('pickup')) {
          reply = 'El retiro a domicilio gratis se activa automáticamente al alcanzar los 35 envíos del ciclo (¡los cuales ya tienes!). Puedes agendar un retiro ingresando a la sección "Retiros" en tu menú lateral.';
        } else {
          reply = `Entiendo tu consulta sobre "${userText}". Como Starkin SP, te recomiendo revisar las herramientas de gamificación del panel o contactar a nuestro soporte exclusivo para Partners llamando al 600 2000 710.`;
        }
      } else if (activeRole === 'Empresas') {
        if (textLower.includes('excel') || textLower.includes('masivo') || textLower.includes('importar')) {
          reply = 'Para importar tus envíos masivos, haz clic en el botón "Importar Excel (Masivo)" en la sección "Acciones Masivas B2B". Podrás descargar nuestra plantilla Excel modelo, rellenar los datos de tus destinatarios y subirla para generar las etiquetas al instante.';
        } else if (textLower.includes('crédito') || textLower.includes('credito') || textLower.includes('disponible') || textLower.includes('corriente')) {
          reply = 'Tu línea de crédito contratada es de $500.000, de los cuales tienes $125.000 disponibles. Puedes pagar o abonar a tu cuenta corriente haciendo clic en el botón "Abonar o Pagar" del widget de Cuenta Corriente.';
        } else if (textLower.includes('vtex') || textLower.includes('integración') || textLower.includes('integracion') || textLower.includes('api')) {
          reply = 'Tu integración con VTEX se encuentra activa y sincronizando correctamente. Si necesitas gestionar las credenciales API o conectar otra tienda, haz clic en el enlace "Gestionar API" al pie del widget de acciones masivas.';
        } else {
          reply = `Entiendo tu consulta sobre B2B: "${userText}". Puedes resolver incidencias operativas en el "Monitor de Excepciones" o contactar a tu ejecutivo asignado en empresas@starken.cl.`;
        }
      } else {
        if (textLower.includes('cotizar') || textLower.includes('paquete') || textLower.includes('valor')) {
          reply = '¡Claro! Para cotizar un paquete, puedes usar el botón de acceso rápido "Cotizar" en este panel, o ir a la sección "Cotizar" del menú lateral. Solo necesitarás ingresar el origen, destino y las dimensiones del paquete.';
        } else if (textLower.includes('envío') || textLower.includes('222456801') || textLower.includes('paquete') || textLower.includes('donde esta') || textLower.includes('dónde está')) {
          reply = 'El envío N°222456801 para Ana Rojas (Santiago → Iquique) se encuentra en estado "Solicitud creada". Fue actualizado hace 10 minutos. Puedes ver el detalle completo pulsando "Ver seguimiento" en la tarjeta de envíos recientes.';
        } else if (textLower.includes('sucursal') || textLower.includes('sucursales') || textLower.includes('puntos') || textLower.includes('cercanas')) {
          reply = 'Puedes ver nuestras sucursales y Puntos Starken activos a nivel nacional haciendo clic en la tarjeta rápida "Sucursales". Se abrirá el mapa interactivo con sus horarios y direcciones.';
        } else {
          reply = `Hola Juan. He recibido tu mensaje: "${userText}". Si tienes dudas sobre una encomienda, ingresa su número de seguimiento de 9 dígitos para ayudarte mejor, o consulta nuestra sección de Preguntas Frecuentes.`;
        }
      }

      setChatMessages(prev => [...prev, { sender: 'starkin', text: reply }]);
      setIsTyping(false);
    }, 1200);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target)) {
        setIsExportDropdownOpen(false);
      }
      if (trackingHelpRef.current && !trackingHelpRef.current.contains(event.target)) {
        setShowTrackingHelp(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  
  // Iconos minimalistas (SVG line)
  const IconHome = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>;
  const IconTrack = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
  const IconSend = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>;
  const IconQuote = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>;
  const IconHistory = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>;
  const IconPickup = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>;
  const IconSettings = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;
  const IconLogout = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;
  const IconHelp = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>;
  const IconBell = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>;
  const IconMoon = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>;
  const IconSun = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>;
  const IconMenu = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>;
  const IconClose = () => <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
  const IconMarketplace = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
  );

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    setIsLoggingOut(true);
    setTimeout(() => {
      navigate('/login', { state: { loggedOut: true } });
    }, 1000);
  };

  // Cálculos de métricas y filtrado de excepciones B2B
  const b2bPendingCount = b2bExceptions.filter(e => e.status === 'pending').length;
  const b2bResolvedCount = b2bExceptions.filter(e => e.status === 'resolved').length;
  const b2bAllCount = b2bExceptions.length;

  const b2bFilteredExceptions = b2bExceptions.filter(exc => {
    if (b2bFilter === 'pending' && exc.status !== 'pending') return false;
    if (b2bFilter === 'resolved' && exc.status !== 'resolved') return false;
    
    if (b2bSearch.trim()) {
      const q = b2bSearch.toLowerCase();
      const matchId = exc.id.toLowerCase().includes(q);
      const matchClient = exc.client.toLowerCase().includes(q);
      const matchDesc = exc.desc.toLowerCase().includes(q);
      const matchRoute = exc.route.toLowerCase().includes(q);
      return matchId || matchClient || matchDesc || matchRoute;
    }
    return true;
  });

  const pendingIncidentsCount = partnerIncidents.filter(i => i.status === 'pending').length;
  const slaPercentage = 95 + (2 - pendingIncidentsCount) * 2.5;

  return (
    <div className={`dashboard-layout fade-in ${isSidebarCollapsed ? 'sidebar-collapsed' : ''} ${isMobileSidebarOpen ? 'mobile-sidebar-open' : ''} ${isDarkMode ? 'theme-dark' : ''} ${activeRole === 'Somos Partner' ? 'theme-emprendedor' : activeRole === 'Empresas' ? 'theme-empresas' : ''}`}>
      {/* BACKDROP PARA MOBILE SIDEBAR */}
      {isMobileSidebarOpen && (
        <div className="db-sidebar-backdrop" onClick={() => setIsMobileSidebarOpen(false)}></div>
      )}
      
      {/* SIDEBAR OSCURO */}
      <aside className={`db-sidebar ${isSidebarCollapsed ? 'collapsed' : ''} ${isMobileSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="db-sidebar-header">
          {(!isSidebarCollapsed || isMobileSidebarOpen) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {activeRole === 'Somos Partner' && (
                <img src="/logo-sp-redondo.png?v=2" alt="Somos Partner" style={{ height: '48px' }} />
              )}
              <img src="/logo.png" alt="Starken" className="db-logo" style={{ filter: 'brightness(0) invert(1)', height: activeRole === 'Persona Natural' ? '82px' : undefined }} />
            </div>
          )}
          {isSidebarCollapsed && !isMobileSidebarOpen && (
            activeRole === 'Somos Partner' ? (
              <img src="/logo-sp-redondo.png?v=2" alt="SP" style={{ height: '32px', margin: '0 auto' }} />
            ) : (
              <img src="/isotipo-blanco.png" alt="S" className="db-logo-icon" style={{ width: activeRole === 'Persona Natural' ? '24px' : '36px', height: 'auto', margin: '0 auto', display: 'block', objectFit: 'contain' }} />
            )
          )}
          
          {/* Botón para cerrar sidebar en móvil */}
          <button className="sidebar-close-btn" onClick={() => setIsMobileSidebarOpen(false)}>
            <IconClose />
          </button>
          
          {/* Botón para colapsar sidebar en escritorio */}
          <button className="sidebar-toggle-btn" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}>
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={isSidebarCollapsed ? "M9 18l6-6-6-6" : "M15 18l-6-6 6-6"} />
            </svg>
          </button>
        </div>
        
        <nav className="db-nav-menu">
          <button type="button" className={`db-nav-item ${currentView === 'home' ? 'active' : ''}`} title="Home" onClick={() => { setCurrentView('home'); setIsMobileSidebarOpen(false); }}><IconHome /> <span>Home</span></button>
          <button type="button" className={`db-nav-item ${currentView === 'seguimiento' ? 'active' : ''}`} title="Seguimiento" onClick={() => { setCurrentView('seguimiento'); setIsMobileSidebarOpen(false); }}><IconTrack /> <span>Seguimiento</span></button>
          <Link to="/cotizar" state={{ isLoggedIn: true }} className="db-nav-item" title="Cotizar" onClick={() => setIsMobileSidebarOpen(false)}><IconQuote /> <span>Cotizar</span></Link>
          <Link to="/emitir" state={{ isLoggedIn: true }} className="db-nav-item" title="Enviar" onClick={() => setIsMobileSidebarOpen(false)}><IconSend /> <span>Enviar</span></Link>
          <Link to="#" className="db-nav-item" title="Historial de envíos" onClick={() => setIsMobileSidebarOpen(false)}><IconHistory /> <span>Historial de envíos</span></Link>
          <Link to="#" className="db-nav-item" title="Retiros" onClick={() => setIsMobileSidebarOpen(false)}><IconPickup /> <span>Retiros</span></Link>
          <Link to="/marketplace" className="db-nav-item mp-sidebar-item" title="Marketplace" onClick={() => setIsMobileSidebarOpen(false)}>
            <IconMarketplace /> 
            <span>Marketplace</span>
            <span className="mp-new-badge">NEW</span>
          </Link>
        </nav>

        <div className="db-sidebar-footer">
          <Link to="#" className="db-nav-item" title="Configuración" onClick={() => setIsMobileSidebarOpen(false)}><IconSettings /> <span>Configuración</span></Link>
          <button onClick={() => { setIsMobileSidebarOpen(false); handleLogout(); }} className="db-nav-item btn-logout" title="Cerrar sesión"><IconLogout /> <span>Cerrar sesión</span></button>
        </div>
      </aside>
      {/* CONTENIDO PRINCIPAL */}
      <main className={"db-main-content" + (isOnboardingActive ? " onboarding-active-scroll" : "")}>
        {/* TOPBAR */}
        <header className={"db-topbar" + (isOnboardingActive && currentStep === 1 ? " onboarding-topbar-active" : "")}>
          {/* Botón de hamburguesa para móviles */}
          <button className="mobile-menu-btn" onClick={() => setIsMobileSidebarOpen(true)} title="Menú">
            <IconMenu />
          </button>
          
          {/* Logo móvil Starken en Topbar */}
          <div className="db-mobile-logo">
            <img 
              src={activeRole === 'Somos Partner' ? "/logo-starken-morado.png" : "/logo.png"} 
              alt="Starken" 
              style={activeRole === 'Somos Partner' ? { height: '50%' } : {}}
            />
          </div>

          <div className="db-greeting">
            <h1>Hola, <span>Juan Pérez</span></h1>
            <p>¿Qué necesitas hacer hoy?</p>
          </div>

          {/* AI Search Assistant bar */}
          <div 
            className={`db-ai-search-bar ${isOnboardingActive && currentStep === 1 ? 'onboarding-highlight' : ''}`} 
            onClick={() => !isOnboardingActive && setIsChatOpen(true)}
          >
            <div className="db-ai-icon-wrapper">
              <img 
                src={
                  activeRole === 'Somos Partner' ? '/starkin-sp.png' :
                  activeRole === 'Empresas' ? '/starkin-e.png' : '/starkin-p.png'
                } 
                alt="Starkin" 
                className="db-ai-avatar" 
              />
            </div>
            <span className="db-ai-placeholder">
              {activeRole === 'Somos Partner' ? 'Pregúntale a Starkin SP...' :
               activeRole === 'Empresas' ? 'Pregúntale a Starkin Empresas...' : 'Pregúntale a Starkin...'}
            </span>
            <div className="db-ai-badge">AI Assistant</div>
          </div>
          
          <div className="db-topbar-actions">
            <div className="db-topbar-icons">
              <button className="topbar-icon-btn notification-btn" title="Notificaciones">
                <IconBell />
                <span className="notification-dot"></span>
              </button>
            </div>

            <div className="db-role-selector" ref={dropdownRef}>
              <div 
                className="db-role-active" 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <div className="role-avatar">JP</div>
                <div className="role-info">
                  <span className="role-name">Juan Pérez</span>
                  <span className="role-value">{activeRole === 'Persona Natural' ? 'Personas' : activeRole}</span>
                </div>
                <svg className={`chevron ${isDropdownOpen ? 'open' : ''}`} viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>
              
              {isDropdownOpen && (
                <div className="db-role-dropdown">
                  <span className="dropdown-title">Cambiar perfil</span>
                  <button onClick={() => { setActiveRole('Persona Natural'); setIsDropdownOpen(false); }}>Personas</button>
                  <button onClick={() => { setActiveRole('Somos Partner'); setIsDropdownOpen(false); }}>Somos Partner</button>
                  <button onClick={() => { setActiveRole('Empresas'); setIsDropdownOpen(false); }}>Empresas</button>
                  
                  <div className="dropdown-divider"></div>
                  
                  <button className="dropdown-action" onClick={() => { setIsDarkMode(!isDarkMode); setIsDropdownOpen(false); }}>
                    {isDarkMode ? <IconSun /> : <IconMoon />} {isDarkMode ? 'Modo Claro' : 'Modo Oscuro'}
                  </button>
                  
                  {(activeRole === 'Persona Natural' || activeRole === 'Somos Partner') && (
                    <button className="dropdown-action" onClick={() => { setIsOnboardingActive(true); setCurrentStep(1); setIsDropdownOpen(false); }}>
                      <IconHelp /> Ver tutorial
                    </button>
                  )}
                  
                  <button className="dropdown-action" onClick={() => setIsDropdownOpen(false)}>
                    <IconSettings /> Configuración
                  </button>
                  
                  <div className="dropdown-divider"></div>
                  
                  <button onClick={handleLogout} className="dropdown-action text-danger"><IconLogout /> Cerrar sesión</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="db-page-divider"></div>

        {/* DASHBOARD GRID / SEGUIMIENTO VIEW */}
        {currentView === 'seguimiento' ? (
          <div className="db-content-wrapper fade-in">
            <TrackingModule />
          </div>
        ) : (
        <div className="db-content-wrapper">
          {/* Saludo exclusivo en mobile para ahorrar espacio en la cabecera */}
          <div className="db-greeting-mobile">
            <h1>Hola, <span>Juan Pérez</span></h1>
            <p>¿Qué necesitas hacer hoy?</p>
          </div>
          
          {/* ACCESOS RÁPIDOS Y BÚSQUEDA EN UNA SOLA FILA */}
          
          {activeRole === 'Empresas' ? (
            <div className="b2b-dashboard-wrapper fade-in">
              {/* ROW 1: Financial & Quick Actions */}
              <div className="b2b-row-1">
                <div className={`b2b-financial-widget ${isB2bCreditExpanded ? 'mobile-expanded' : 'mobile-collapsed'}`}>
                  <div className="b2b-financial-header">
                    <h3>Cuenta Corriente</h3>
                    <span className="b2b-financial-status">Línea Activa</span>
                  </div>
                  
                  {/* Tarjeta de Crédito Corporativa Starken */}
                  <div className="b2b-credit-card-wrapper">
                    <div className="b2b-credit-card">
                      <div className="b2b-card-top">
                        <div className="b2b-card-brand">
                          <img src="/isotipo-blanco.png" alt="Starken Logo" className="b2b-card-logo" />
                          <span className="b2b-card-title">Línea Starken</span>
                        </div>
                        <span className="b2b-card-type">EMPRESAS</span>
                      </div>
                      
                      <div className="b2b-card-middle">
                        <span className="b2b-card-avail-lbl">Cupo Disponible</span>
                        <h2 className="b2b-card-avail-val">$125.000</h2>
                      </div>
                      
                      <div className="b2b-card-bottom">
                        <div className="b2b-card-number">•••• •••• •••• 5680</div>
                        <div className="b2b-card-progress-container">
                          <div className="b2b-card-progress-bar">
                            <div className="b2b-card-progress-fill" style={{ width: '75%' }}></div>
                          </div>
                          <span className="b2b-card-progress-pct">75% Utilizado</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Detalles y Acciones */}
                  <div className="b2b-financial-details">
                    <div className="fin-row">
                      <span className="fin-label">Crédito Utilizado:</span>
                      <span className="fin-value">$375.000</span>
                    </div>
                    <div className="fin-row">
                      <span className="fin-label">Cupo Total Autorizado:</span>
                      <span className="fin-value">$500.000</span>
                    </div>
                    <div className="b2b-financial-actions">
                      <button className="b2b-btn-primary full-width">Abonar o Pagar</button>
                    </div>
                  </div>

                  {/* Botón de Expansión Móvil */}
                  <button 
                    className="b2b-financial-toggle-btn"
                    onClick={() => setIsB2bCreditExpanded(!isB2bCreditExpanded)}
                  >
                    {isB2bCreditExpanded ? 'Ocultar detalles' : 'Ver detalles y pagar'}
                    <svg 
                      viewBox="0 0 24 24" 
                      width="16" 
                      height="16" 
                      stroke="currentColor" 
                      strokeWidth="2.5" 
                      fill="none" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                      style={{ 
                        marginLeft: '6px', 
                        transform: isB2bCreditExpanded ? 'rotate(180deg)' : 'none', 
                        transition: 'transform 0.2s' 
                      }}
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>
                </div>

                <div className="b2b-operations-panel">
                  <div className="b2b-operations-header">
                    <h3>Centro de Operaciones Masivas</h3>
                    <span className="b2b-last-activity-tag">
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                      Activo hoy
                    </span>
                  </div>

                  {/* Grid of Action Cards */}
                  <div className="b2b-op-grid">
                    <div className="b2b-op-card highlight">
                      <div className="b2b-op-icon-wrapper file-excel">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                      </div>
                      <div className="b2b-op-info">
                        <h4>Importar Excel (Masivo)</h4>
                        <p>Carga planillas Excel de hasta 5.000 envíos de una sola vez.</p>
                      </div>
                      <span className="b2b-op-badge">Más usado</span>
                    </div>

                    <div className="b2b-op-card">
                      <div className="b2b-op-icon-wrapper multi-send">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
                      </div>
                      <div className="b2b-op-info">
                        <h4>Crear Multienvío</h4>
                        <p>Genera múltiples etiquetas manualmente en un solo flujo rápido.</p>
                      </div>
                    </div>

                    <div className="b2b-op-card">
                      <div className="b2b-op-icon-wrapper pickup">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                      </div>
                      <div className="b2b-op-info">
                        <h4>Agendar Retiro (Pickup)</h4>
                        <p>Programa colectas periódicas o express en tus bodegas o sucursales.</p>
                      </div>
                    </div>

                    <div className="b2b-op-card">
                      <div className="b2b-op-icon-wrapper billing">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                      </div>
                      <div className="b2b-op-info">
                        <h4>Centro de Facturación</h4>
                        <p>Revisa históricos, descarga facturas fiscales y XMLs emitidos.</p>
                      </div>
                    </div>
                  </div>

                  {/* Last Upload Feedback Tag */}
                  <div className="b2b-last-upload-bar">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    <span>Último archivo procesado: <strong>planilla_ventas_cyber.xlsx</strong> (142 envíos creados) • Ayer, 18:24 hrs</span>
                  </div>

                  {/* Integration Hub Panel */}
                  <div className="b2b-integration-hub">
                    <div className="b2b-int-info">
                      <div className="b2b-int-title-row">
                        <span className="b2b-int-logo-bg vtex">V</span>
                        <div>
                          <h4 className="b2b-int-title">Integración VTEX</h4>
                          <div className="b2b-int-status">
                            <span className="dot-green"></span>
                            <span>Conectado y sincronizando</span>
                          </div>
                        </div>
                      </div>
                      <p className="b2b-int-desc">1.420 pedidos importados automáticamente hoy.</p>
                    </div>

                    <div className="b2b-int-divider"></div>

                    <div className="b2b-int-actions">
                      <button className="b2b-btn-secondary small-btn">Configurar API</button>
                      <span className="b2b-int-suggest">¿Usas otra tienda? <a href="#">Conectar Shopify</a></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ROW 2: Operative Monitor */}
              <div className="b2b-row-2">
                <div className="b2b-monitor-widget">
                  <div className="b2b-monitor-header">
                    <div className="b2b-monitor-title-area">
                      <h3>Monitor de Excepciones y Envíos</h3>
                      <p className="b2b-monitor-subtitle">Gestiona y resuelve incidencias en tiempo real para asegurar el éxito del despacho.</p>
                    </div>
                    
                    <div className="b2b-monitor-controls">
                      <div className="b2b-search-input-wrapper">
                        <svg className="b2b-search-icon" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        <input 
                          type="text" 
                          placeholder="Buscar N° Envío o Cliente..." 
                          value={b2bSearch} 
                          onChange={(e) => setB2bSearch(e.target.value)}
                        />
                        {b2bSearch && (
                          <button className="b2b-search-clear" onClick={() => setB2bSearch('')}>×</button>
                        )}
                      </div>

                      <div className="b2b-tabs">
                        <button 
                          className={`b2b-tab-btn ${b2bFilter === 'all' ? 'active' : ''}`}
                          onClick={() => setB2bFilter('all')}
                        >
                          Todos <span className="b2b-tab-count">{b2bAllCount}</span>
                        </button>
                        <button 
                          className={`b2b-tab-btn ${b2bFilter === 'pending' ? 'active' : ''}`}
                          onClick={() => setB2bFilter('pending')}
                        >
                          Pendientes <span className="b2b-tab-count alert">{b2bPendingCount}</span>
                        </button>
                        <button 
                          className={`b2b-tab-btn ${b2bFilter === 'resolved' ? 'active' : ''}`}
                          onClick={() => setB2bFilter('resolved')}
                        >
                          Resueltos <span className="b2b-tab-count success">{b2bResolvedCount}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="b2b-monitor-metrics">
                    <div className="b2b-metric-box">
                      <span className="b2b-metric-val">1.240</span>
                      <span className="b2b-metric-lbl">Total mes</span>
                    </div>
                    <div className="b2b-metric-box positive">
                      <span className="b2b-metric-val">98.5%</span>
                      <span className="b2b-metric-lbl">Entregados</span>
                    </div>
                    <div className="b2b-metric-box alert">
                      <span className="b2b-metric-val">{8 + b2bPendingCount}</span>
                      <span className="b2b-metric-lbl">Incidencias</span>
                    </div>
                    <div className="b2b-metric-box warning">
                      <span className="b2b-metric-val">5</span>
                      <span className="b2b-metric-lbl">Devueltos</span>
                    </div>
                  </div>

                  <div className="b2b-exceptions-list">
                    {b2bFilteredExceptions.length === 0 ? (
                      <div className="b2b-empty-exceptions">
                        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                        <p>No se encontraron excepciones para tu búsqueda.</p>
                      </div>
                    ) : (
                      b2bFilteredExceptions.map(exc => {
                        const isResolving = resolvingB2bId === exc.id;
                        return (
                          <div key={exc.id} className={`b2b-exception-card priority-${exc.priority} ${exc.status === 'resolved' ? 'is-resolved' : ''} ${isResolving ? 'is-resolving' : ''}`}>
                            <div className="b2b-exc-card-main">
                              <div className="b2b-exc-left">
                                <div className="b2b-exc-meta">
                                  <span className="b2b-exc-id">N°{exc.id}</span>
                                  <span className="b2b-exc-client">• {exc.client}</span>
                                  <span className="b2b-exc-date">• {exc.date}</span>
                                </div>
                                <span className="b2b-exc-desc">{exc.desc}</span>
                                <span className="b2b-exc-route">
                                  <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                                  {exc.route}
                                </span>
                              </div>
                              <div className="b2b-exc-right">
                                {exc.status === 'resolved' ? (
                                  <span className="b2b-badge success">
                                    <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                    Resuelto
                                  </span>
                                ) : (
                                  <>
                                    <span className={`b2b-badge ${exc.priority === 'high' ? 'alert' : 'warning'}`}>
                                      {exc.priority === 'high' ? 'Alta prioridad' : 'Prioridad media'}
                                    </span>
                                    {!isResolving && (
                                      <button className="b2b-btn-action">Resolver</button>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>

                            {exc.status === 'resolved' && (
                              <div className="b2b-resolved-summary">
                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                                <div className="b2b-resolved-text">
                                  <strong>Incidencia Resuelta:</strong> {exc.resolvedValue}
                                </div>
                              </div>
                            )}

                            {isResolving && (
                              <div className="b2b-resolve-form animate-slide-down">
                                <h4>Resolver Incidencia Operativa</h4>
                                
                                {exc.type === 'address' && (
                                  <div className="form-group-row">
                                    <div className="form-field">
                                      <label>Nueva Dirección de Entrega</label>
                                      <input 
                                        type="text" 
                                        placeholder="Ej: Avenida Libertad 450" 
                                        value={newAddress} 
                                        onChange={(e) => setNewAddress(e.target.value)}
                                      />
                                    </div>
                                    <div className="form-field short">
                                      <label>Depto / Oficina</label>
                                      <input 
                                        type="text" 
                                        placeholder="Ej: 302" 
                                        value={newDeptOffice} 
                                        onChange={(e) => setNewDeptOffice(e.target.value)}
                                      />
                                    </div>
                                  </div>
                                )}

                                {exc.type === 'reschedule' && (
                                  <div className="form-group-row">
                                    <div className="form-field">
                                      <label>Nueva Fecha de Entrega</label>
                                      <input 
                                        type="date" 
                                        value={newRescheduleDate} 
                                        onChange={(e) => setNewRescheduleDate(e.target.value)}
                                        min="2026-06-18"
                                      />
                                    </div>
                                    <div className="form-field">
                                      <label>Bloque Horario</label>
                                      <select 
                                        value={newRescheduleTime} 
                                        onChange={(e) => setNewRescheduleTime(e.target.value)}
                                      >
                                        <option value="morning">Mañana (9:00 - 14:00)</option>
                                        <option value="afternoon">Tarde (14:00 - 18:00)</option>
                                      </select>
                                    </div>
                                  </div>
                                )}

                                {exc.type === 'contact' && (
                                  <div className="form-group-row">
                                    <div className="form-field">
                                      <label>Nuevo Teléfono de Contacto (Destinatario)</label>
                                      <input 
                                        type="tel" 
                                        placeholder="Ej: +56 9 1234 5678" 
                                        value={newContactPhone} 
                                        onChange={(e) => setNewContactPhone(e.target.value)}
                                      />
                                    </div>
                                  </div>
                                )}

                                {exc.type === 'damage' && (
                                  <div className="form-group-row">
                                    <div className="form-field">
                                      <label>Instrucciones de Despacho (Embalaje Dañado)</label>
                                      <div className="radio-options">
                                        <label className="radio-label">
                                          <input 
                                            type="radio" 
                                            name="damage-action" 
                                            value="continue"
                                            checked={damageAction === 'continue'}
                                            onChange={() => setDamageAction('continue')}
                                          />
                                          <span>Continuar con el Despacho (Aceptado por el cliente)</span>
                                        </label>
                                        <label className="radio-label">
                                          <input 
                                            type="radio" 
                                            name="damage-action" 
                                            value="return"
                                            checked={damageAction === 'return'}
                                            onChange={() => setDamageAction('return')}
                                          />
                                          <span>Retornar a Origen para Reempaque / Devolución</span>
                                        </label>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                <div className="b2b-form-actions">
                                  <button className="b2b-btn-secondary" onClick={handleCancelResolve}>Cancelar</button>
                                  <button 
                                    className="b2b-btn-primary" 
                                    onClick={() => handleConfirmResolve(exc.id, exc.type)}
                                    disabled={
                                      (exc.type === 'address' && !newAddress.trim()) ||
                                      (exc.type === 'reschedule' && !newRescheduleDate) ||
                                      (exc.type === 'contact' && !newContactPhone.trim())
                                    }
                                  >
                                    Confirmar Solución
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
<section className="db-quick-actions">
            
            <button 
              className={`qa-card ${isOnboardingActive && currentStep === 2 ? 'onboarding-highlight' : ''}`}
              onClick={() => navigate('/cotizar', { state: { isLoggedIn: true } })}
            >
              <div className="qa-icon-wrapper">
                <img src="/icono-cotizar.png" alt="Cotizar" className="qa-img" />
              </div>
              <div className="qa-text">
                <h3>Cotizar</h3>
                <p>Calcula el valor de tu envío</p>
              </div>
            </button>
            
            <button 
              className={`qa-card ${isOnboardingActive && currentStep === 3 ? 'onboarding-highlight' : ''}`}
              onClick={() => navigate('/emitir', { state: { isLoggedIn: true } })}
            >
              <div className="qa-icon-wrapper">
                <img src="/icono-emision.png" alt="Enviar" className="qa-img" />
              </div>
              <div className="qa-text">
                <h3>Enviar</h3>
                <p>Emite tu orden digital</p>
              </div>
            </button>
            
            <button className={`qa-card ${isOnboardingActive && currentStep === 4 ? 'onboarding-highlight' : ''}`}>
              <div className="qa-icon-wrapper">
                <img src="/Icono-gps.png" alt="Puntos Starken" className="qa-img" />
              </div>
              <div className="qa-text">
                <h3>Sucursales</h3>
                <p>Busca cercanas</p>
              </div>
            </button>

            {/* Buscador idéntico a la botonera */}
            <div className={`db-search-area ${isOnboardingActive && currentStep === 5 ? 'onboarding-highlight' : ''}`}>
              <input 
                type="text" 
                placeholder="Haz tu seguimiento con tu n° de orden" 
                className="db-search-input"
                maxLength={9}
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value.replace(/[^0-9]/g, ''))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && trackingNumber.trim()) {
                    navigate(`/seguimiento?of=${trackingNumber.trim()}`);
                  }
                }}
              />
              <div className="db-search-actions">
                {trackingNumber.length > 0 && (
                  <button className="db-action-btn" onClick={() => setTrackingNumber('')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="db-icon gray">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                )}
                <button 
                  className="db-action-btn search"
                  onClick={() => trackingNumber.trim() && navigate(`/seguimiento?of=${trackingNumber.trim()}`)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="db-icon green">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </button>
                <div className="db-search-divider"></div>
                <div style={{ position: 'relative', display: 'inline-block' }} ref={trackingHelpRef}>
                  <button className="db-action-btn" onClick={() => setShowTrackingHelp(!showTrackingHelp)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="db-icon orange">
                      <circle cx="12" cy="12" r="10"></circle>
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                      <line x1="12" y1="17" x2="12.01" y2="17"></line>
                    </svg>
                  </button>
                  {showTrackingHelp && (
                    <div style={{
                      position: 'absolute',
                      bottom: '40px',
                      right: '0',
                      background: 'white',
                      border: '1px solid #ccc',
                      borderRadius: '12px',
                      padding: '16px',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                      zIndex: 9999,
                      width: '280px',
                      textAlign: 'left'
                    }}>
                      <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#111827', fontWeight: 700 }}>¿Dónde encuentro mi número de orden?</h4>
                      <p style={{ margin: 0, fontSize: '11px', color: '#4b5563', lineHeight: '1.4' }}>
                        Es un código de 9 a 12 dígitos impreso en tu comprobante de envío, etiquetado como <strong>Orden de Flete (OF)</strong>.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
          </section>

          {/* MONITOR OPERATIVO (SOLO SOMOS PARTNER) */}
          {activeRole === 'Somos Partner' && (
            <section className={`sp-operative-monitor ${isOnboardingActive && activeRole === 'Somos Partner' && currentStep === 6 ? 'onboarding-highlight' : ''}`}>
              <div className="sp-monitor-header">
                <h2>Estado de mis envíos (Últimos 30 días)</h2>
                <div className="sp-export-container" ref={exportDropdownRef}>
                  <button 
                    className="sp-export-btn"
                    onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    Descargar Reporte
                  </button>
                  {isExportDropdownOpen && (
                    <div className="sp-export-dropdown">
                      <button onClick={() => setIsExportDropdownOpen(false)}>Exportar como PDF</button>
                      <button onClick={() => setIsExportDropdownOpen(false)}>Exportar como Excel (CSV)</button>
                    </div>
                  )}
                </div>
              </div>

              <div className="sp-monitor-cards">
                <div className="sp-mc-card">
                  <div className="sp-mc-icon prep">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                  </div>
                  <div className="sp-mc-info">
                    <span className="sp-mc-title">En Preparación</span>
                    <span className="sp-mc-value">12</span>
                  </div>
                </div>
                
                <div className="sp-mc-card">
                  <div className="sp-mc-icon transit">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                  </div>
                  <div className="sp-mc-info">
                    <span className="sp-mc-title">En Tránsito</span>
                    <span className="sp-mc-value">24</span>
                  </div>
                </div>

                <div className="sp-mc-card">
                  <div className="sp-mc-icon delivered">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                  </div>
                  <div className="sp-mc-info">
                    <span className="sp-mc-title">Entregados</span>
                    <span className="sp-mc-value">145</span>
                  </div>
                </div>

                <div className="sp-mc-card alert">
                  <div className="sp-mc-icon issues">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                  </div>
                  <div className="sp-mc-info">
                    <span className="sp-mc-title">Incidencias</span>
                    <span className="sp-mc-value">{partnerIncidents.filter(i => i.status === 'pending').length}</span>
                  </div>
                </div>

                <div className="sp-mc-card warning">
                  <div className="sp-mc-icon returns">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                  </div>
                  <div className="sp-mc-info">
                    <span className="sp-mc-title">Devolución</span>
                    <span className="sp-mc-value">1</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          
          

          {/* GAMIFICACIÓN */}
          <section className={`db-gamification-widget ${activeRole === 'Somos Partner' ? 'gami-sp-layout' : ''} ${isOnboardingActive && activeRole === 'Somos Partner' && currentStep === 7 ? 'onboarding-highlight' : ''}`}>
            {activeRole === 'Somos Partner' ? (
              <div className={`sp-gamification-wrapper ${isGamiExpanded ? 'expanded' : ''}`}>
                {/* COLUMNA 1: PROGRESO */}
                <div className="sp-gamification-content">
                  <div className="sp-gamification-header">
                    <div className="sp-header-left">
                      <img src="/logo-sp-colina.svg" alt="Colina" className="sp-logo-colina" />
                      <div className="sp-category-info">
                        <span className="sp-cat-label">Categoría</span>
                        <span className="sp-cat-name">Colina</span>
                      </div>
                    </div>
                    <div className="sp-discount-info">
                      <span className="sp-discount-highlight">-10% en envíos</span>
                    </div>
                  </div>

                  <div className="sp-progress-container">
                    <div className="sp-progress-labels">
                      <span className="sp-progress-current">Envíos realizados del mes</span>
                      <span className="sp-progress-numbers">35/50</span>
                    </div>
                    <div className="sp-progress-bar-bg">
                      <div className="sp-progress-bar-fill" style={{ width: '70%' }}></div>
                    </div>
                    <span className="sp-progress-next" style={{ marginBottom: '16px', display: 'block' }}>Faltan 15 envíos para pasar a Categoría Montaña -15%</span>

                    {/* Resumen compacto de puntos del Marketplace (Tarea 3) */}
                    <div className="sp-points-summary-box">
                      <div className="sp-points-summary-labels">
                        <span className="sp-points-lbl">Puntos acumulados</span>
                        <span className="sp-points-val">350 pts este mes</span>
                      </div>
                      <div className="sp-points-bar-bg">
                        <div className="sp-points-bar-fill" style={{ width: '70%' }}></div>
                      </div>
                      <span className="sp-points-next">+150 pts para Retiro gratis</span>
                    </div>
                  </div>
                </div>

                {/* COLUMNA 2: ESTADÍSTICAS */}
                <div className="sp-gamification-stats">
                  <div className="sp-stat-card">
                    <div className="sp-stat-icon savings">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                    </div>
                    <div className="sp-stat-text">
                      <span className="sp-stat-title">Ahorro Acumulado</span>
                      <span className="sp-stat-value">$45.200</span>
                    </div>
                  </div>
                  <div className="sp-stat-card">
                    <div className="sp-stat-icon urgency">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    </div>
                    <div className="sp-stat-text">
                      <span className="sp-stat-title">Cierre de ciclo</span>
                      <span className="sp-stat-value">Quedan 12 días</span>
                    </div>
                  </div>
                </div>

                {/* COLUMNA 3: RECOMPENSAS Y CTA */}
                <div className="sp-gamification-rewards">
                  <h4 className="sp-rewards-title">Próximos Beneficios</h4>
                  <div className="sp-timeline">
                    <div className="sp-timeline-item achieved">
                      <div className="sp-timeline-dot">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      </div>
                      <span className="sp-timeline-text">15 envíos: Embalaje gratis</span>
                    </div>
                    <div className="sp-timeline-item pending">
                      <div className="sp-timeline-dot"></div>
                      <span className="sp-timeline-text">35 envíos: Retiro gratis</span>
                    </div>
                    <div className="sp-timeline-item pending">
                      <div className="sp-timeline-dot"></div>
                      <span className="sp-timeline-text">50 envíos: Cat. Montaña</span>
                    </div>
                  </div>
                  <button className="sp-action-btn">Crear envío rápido</button>
                </div>
                
                <button 
                  className="sp-gami-toggle-btn"
                  onClick={() => setIsGamiExpanded(!isGamiExpanded)}
                >
                  {isGamiExpanded ? 'Ocultar detalles' : 'Ver más detalles'}
                  <svg 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                    style={{ transform: isGamiExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }}
                    width="16"
                    height="16"
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
              </div>
            ) : (
              <>
                <div className="gami-logo-container gami-desktop-only-flex">
                  <img src="/logo-sp-morado.png" alt="Somos Partner" className="gami-logo-sp" />
                </div>

                <div className="gami-content gami-desktop-only-flex-col">
                  <p className="gami-microcopy">Este mes has enviado 2 de 3 envíos.</p>
                  <div className="gami-rect-dots">
                    <div className="gami-rect-dot filled"></div>
                    <div className="gami-rect-dot filled"></div>
                    <div className="gami-rect-dot"></div>
                  </div>
                  <p className="gami-microcopy gami-hint-text">Envía uno más y accede a beneficios Somos Partner.</p>
                </div>
                
                <div className="gami-action gami-desktop-only-flex">
                  <button className="db-btn-secondary">Ver más beneficios</button>
                  <button className="db-btn-primary">Enviar ahora</button>
                </div>

                {/* BARRA DE PROGRESO COMPACTA (SOLO MÓVIL) */}
                <div className="gami-progress-mobile gami-mobile-only">
                  <div className="gami-progress-text">
                    <span className="gami-progress-title">Beneficios Partner</span>
                    <span className="gami-progress-subtitle">2/3 envíos. <span className="gami-progress-hint">Agrega uno más y accede a los beneficios.</span></span>
                  </div>
                  <div className="gami-rect-dots">
                    <div className="gami-rect-dot filled"></div>
                    <div className="gami-rect-dot filled"></div>
                    <div className="gami-rect-dot"></div>
                  </div>
                  <div className="gami-progress-arrow">
                    <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </div>
                </div>
              </>
            )}
          </section>

          {/* BANNER MARKETPLACE STARKEN */}
          {activeRole === 'Somos Partner' && (
            <div className="db-marketplace-banner-container">
              <div className="db-marketplace-banner">
                {/* Lado izquierdo: contenido */}
                <div className="db-mp-banner-left">
                  <span className="db-mp-badge">✦ NUEVO · Marketplace Starken</span>
                  
                  <h2 className="db-mp-title">
                    ¡Vende tus productos y <span className="db-mp-gradient-text">envía con Starken</span> desde un solo lugar!
                  </h2>
                  
                  <p className="db-mp-subtitle">
                    Llega a miles de compradores. Publica fácil, vende más y cada vez que envíes con nosotros acumulas puntos para ganar beneficios exclusivos.
                  </p>
                  
                  <div className="db-mp-chips-container">
                    <span className="db-mp-chip">✦ Sin comisión el 1er mes</span>
                    <span className="db-mp-chip">✦ Acumula puntos</span>
                    <span className="db-mp-chip">✦ Envíos con descuento</span>
                  </div>
                  
                  <Link to="/marketplace" className="db-mp-cta-btn">
                    Explorar Marketplace <span className="db-mp-arrow">→</span>
                  </Link>
                </div>
                
                {/* Lado derecho: ilustración CSS animada */}
                <div className="db-mp-banner-right">
                  <div className="db-mp-illustration">
                    {/* Caja principal de envío (Starken style) */}
                    <div className="db-mp-box-main float-anim">
                      <div className="db-mp-box-inner">📦</div>
                    </div>
                    {/* Tarjeta de producto flotante */}
                    <div className="db-mp-card-float float-anim-delay-1">
                      <div className="db-mp-card-header">
                        <span className="db-mp-card-dot red"></span>
                        <span className="db-mp-card-dot yellow"></span>
                        <span className="db-mp-card-dot green"></span>
                      </div>
                      <div className="db-mp-card-body">
                        <div className="db-mp-card-img-placeholder">🛍️</div>
                        <div className="db-mp-card-text-line short"></div>
                        <div className="db-mp-card-text-line"></div>
                        <span className="db-mp-card-price">$12.990</span>
                      </div>
                    </div>
                    {/* Globito de venta o notificación */}
                    <div className="db-mp-badge-sale float-anim-delay-2">
                      <span className="sale-icon">✨</span>
                      <span className="sale-text">¡Vendido!</span>
                    </div>
                    
                    {/* Estrellitas decorativas */}
                    <div className="db-mp-sparkle sparkle-1">✦</div>
                    <div className="db-mp-sparkle sparkle-2">✨</div>
                    <div className="db-mp-sparkle sparkle-3">✦</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ENVÍOS RECIENTES */}
          <section className="db-recent-shipments-wrapper">
            
            <div className="db-shipments-widgets-container">
              {/* COLUMNA 1: Envíos que envié */}
              <div className="db-recent-shipments-widget">
                <div className="db-widget-header">
                  <h3 className="db-col-title">Envíos recientes</h3>
                  <button className="db-ghost-btn">Ver historial completo</button>
                </div>
                <div className="db-shipments-list">
                  {/* ESTADO 1: Solicitud creada */}
                  <div className="db-shipment-card">
                    <div className="shipment-left">
                      <div className="shipment-details">
                        <h4>Envío para Ana Rojas</h4>
                        <p className="shipment-number">N°222456801</p>
                        <p className="shipment-route">Santiago <span className="route-arrow">→</span> Iquique</p>
                        <span className="shipment-updated">Actualizado hace 10 min</span>
                      </div>
                    </div>
                    <div className="shipment-right">
                      <div className="shipment-status status-created">Solicitud creada</div>
                      <button className="shipment-view-more">Ver seguimiento <span className="arrow">→</span></button>
                    </div>
                  </div>

                  {/* ESTADO 2: Recepcionado por Starken */}
                  <div className="db-shipment-card">
                    <div className="shipment-left">
                      <div className="shipment-details">
                        <h4>Envío para Carlos Vega</h4>
                        <p className="shipment-number">N°222456802</p>
                        <p className="shipment-route">Valparaíso <span className="route-arrow">→</span> Viña del Mar</p>
                        <span className="shipment-updated">Actualizado hoy 09:15</span>
                      </div>
                    </div>
                    <div className="shipment-right">
                      <div className="shipment-status status-received">Recepcionado por Starken</div>
                      <button className="shipment-view-more">Ver seguimiento <span className="arrow">→</span></button>
                    </div>
                  </div>

                  {/* ESTADO 3: En tránsito */}
                  <div className="db-shipment-card">
                    <div className="shipment-left">
                      <div className="shipment-details">
                        <h4>Envío para Luis Medina</h4>
                        <p className="shipment-number">N°222456803</p>
                        <p className="shipment-route">Antofagasta <span className="route-arrow">→</span> Santiago</p>
                        <span className="shipment-updated">Actualizado hoy 12:40</span>
                      </div>
                    </div>
                    <div className="shipment-right">
                      <div className="shipment-status status-transit">En tránsito</div>
                      <button className="shipment-view-more">Ver seguimiento <span className="arrow">→</span></button>
                    </div>
                  </div>
                </div>
              </div>

              {activeRole === 'Somos Partner' ? (
              <div className="db-stats-widget">

                {/* Tarjeta 1: Salud de Envíos y SLA */}
                <div className="db-stat-card-inner premium-card partner-sla-card">
                  <div className="db-stat-card-header">
                    <h4 className="db-stat-card-title">Salud de Envíos y SLA</h4>
                    <span className={`db-stat-badge ${slaPercentage >= 98 ? 'success' : 'warning'}`}>
                      {slaPercentage >= 98 ? 'Excelente' : 'Aceptable'}
                    </span>
                  </div>
                  
                  <div className="db-donut-chart-wrapper">
                    <div className="db-donut-chart">
                      <svg viewBox="0 0 100 100" className="circular-chart">
                        {/* Background track */}
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                        {/* Progress track */}
                        <circle cx="50" cy="50" r="40" 
                          fill="none" 
                          stroke="url(#slaGrad)" 
                          strokeWidth="8" 
                          strokeLinecap="round"
                          strokeDasharray={`${slaPercentage * 2.5132} 251.32`}
                          transform="rotate(-90 50 50)" 
                          style={{ transition: 'stroke-dasharray 0.5s ease' }}
                        />
                        <defs>
                          <linearGradient id="slaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#8B5CF6" />
                            <stop offset="100%" stopColor="#029E47" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="donut-labels center-metric">
                        <span className="metric-value">{slaPercentage}%</span>
                        <span className="metric-label">SLA</span>
                      </div>
                    </div>
                    
                    <div className="db-stat-legend">
                      <div className="legend-item"><span className="dot purple"></span> Entregados (145)</div>
                      <div className="legend-item"><span className="dot blue"></span> En Tránsito (24)</div>
                      <div className="legend-item"><span className="dot red"></span> Incidencias ({partnerIncidents.filter(i => i.status === 'pending').length})</div>
                    </div>
                  </div>

                  {/* Incidencias accionables */}
                  <div className="partner-incidents-section">
                    <h5 className="partner-section-title">Incidencias Críticas ({partnerIncidents.filter(i => i.status === 'pending').length})</h5>
                    <div className="partner-incidents-list">
                      {partnerIncidents.map(inc => (
                        <div key={inc.id} className={`partner-incident-card ${inc.status}`}>
                          <div className="partner-incident-main">
                            <div className="partner-incident-info">
                              <div className="partner-incident-meta">
                                <span className="partner-incident-id">N°{inc.id}</span>
                                <span className="partner-incident-recipient">{inc.recipient}</span>
                              </div>
                              <p className="partner-incident-desc">{inc.desc}</p>
                              {inc.status === 'resolved' && (
                                <p className="partner-incident-resolution">
                                  <strong>Resuelto:</strong> {inc.resolvedValue}
                                </p>
                              )}
                            </div>
                            
                            {inc.status === 'pending' && resolvingPartnerId !== inc.id && (
                              <button 
                                className="partner-btn-resolve-trigger"
                                onClick={() => handleResolvePartner(inc.id)}
                              >
                                Resolver
                              </button>
                            )}
                            
                            {inc.status === 'resolved' && (
                              <span className="partner-incident-resolved-badge">
                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                Listo
                              </span>
                            )}
                          </div>

                          {resolvingPartnerId === inc.id && (
                            <div className="partner-incident-form animate-slide-down">
                              {inc.type === 'address' ? (
                                <div className="partner-input-group">
                                  <input 
                                    type="text" 
                                    placeholder="Depto, oficina o indicación..." 
                                    value={partnerAddressInput}
                                    onChange={(e) => setPartnerAddressInput(e.target.value)}
                                    className="partner-incident-input"
                                  />
                                </div>
                              ) : (
                                <div className="partner-input-group">
                                  <input 
                                    type="tel" 
                                    placeholder="Ej: +56 9 8765 4321..." 
                                    value={partnerContactInput}
                                    onChange={(e) => setPartnerContactInput(e.target.value)}
                                    className="partner-incident-input"
                                  />
                                </div>
                              )}
                              <div className="partner-form-actions">
                                <button className="partner-btn-cancel" onClick={() => setResolvingPartnerId(null)}>Cancelar</button>
                                <button 
                                  className="partner-btn-submit"
                                  onClick={() => handleConfirmResolvePartner(inc.id, inc.type)}
                                  disabled={inc.type === 'address' ? !partnerAddressInput.trim() : !partnerContactInput.trim()}
                                >
                                  Resolver
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Tarjeta 2: Crecimiento y Ahorro (Gráfico Mixto) */}
                <div className="db-stat-card-inner premium-card partner-growth-card">
                  <div className="db-stat-card-header partner-header-with-progress">
                    <div className="header-title-area">
                      <h4 className="db-stat-card-title">Ahorro y Envíos Mensuales</h4>
                      <span className="db-stat-badge savings">💰 $45.200 ahorrados hoy</span>
                    </div>

                    <div className="partner-header-progress">
                      <div className="progress-labels">
                        <span className="progress-title">Progreso de Categoría</span>
                        <span className="progress-value">35/50 envíos</span>
                      </div>
                      <div className="progress-bar-mini">
                        <div className="progress-fill-mini" style={{ width: '70%' }}></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Gráfico Mixto SVG */}
                  <div className="db-mixed-chart-container">
                    <svg viewBox="0 0 400 160" className="db-mixed-svg">
                      <defs>
                        {/* Gradiente para barras de volumen */}
                        <linearGradient id="barGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#a855f7" />
                          <stop offset="100%" stopColor="#411C72" />
                        </linearGradient>
                        {/* Gradiente de relleno bajo la línea de ahorro */}
                        <linearGradient id="lineAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="rgba(0, 168, 89, 0.2)" />
                          <stop offset="100%" stopColor="rgba(0, 168, 89, 0)" />
                        </linearGradient>
                        {/* Filtro de brillo para la línea de ahorro */}
                        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#029E47" floodOpacity="0.4" />
                        </filter>
                      </defs>

                      {/* Líneas de cuadrícula horizontal */}
                      <g className="grid-lines">
                        <line x1="40" y1="20" x2="380" y2="20" stroke="#f1f5f9" strokeDasharray="3 3" />
                        <line x1="40" y1="60" x2="380" y2="60" stroke="#f1f5f9" strokeDasharray="3 3" />
                        <line x1="40" y1="100" x2="380" y2="100" stroke="#f1f5f9" strokeDasharray="3 3" />
                        <line x1="40" y1="140" x2="380" y2="140" stroke="#cbd5e1" />
                      </g>

                      {/* Eje Y izquierdo: Envíos */}
                      <g className="axis-labels y-axis-left">
                        <text x="30" y="24" textAnchor="end">1k</text>
                        <text x="30" y="64" textAnchor="end">500</text>
                        <text x="30" y="104" textAnchor="end">250</text>
                        <text x="30" y="144" textAnchor="end">0</text>
                      </g>

                      {/* Barras de Envíos */}
                      <g className="bars">
                        {/* Ene: y=140-60%=80, height=60 */}
                        <rect x="62" y="80" width="16" height="60" rx="3" fill="url(#barGrad)" className="chart-bar tooltip-trigger">
                          <title>Ene: 600 envíos</title>
                        </rect>
                        {/* Feb: y=140-40%=100, height=40 */}
                        <rect x="114" y="100" width="16" height="40" rx="3" fill="url(#barGrad)" className="chart-bar tooltip-trigger">
                          <title>Feb: 400 envíos</title>
                        </rect>
                        {/* Mar: y=140-70%=98, height=70 */}
                        <rect x="166" y="70" width="16" height="70" rx="3" fill="url(#barGrad)" className="chart-bar tooltip-trigger">
                          <title>Mar: 700 envíos</title>
                        </rect>
                        {/* Abr: y=140-80%=60, height=80 */}
                        <rect x="218" y="60" width="16" height="80" rx="3" fill="url(#barGrad)" className="chart-bar tooltip-trigger">
                          <title>Abr: 800 envíos</title>
                        </rect>
                        {/* May: y=140-75%=65, height=75 */}
                        <rect x="270" y="65" width="16" height="75" rx="3" fill="url(#barGrad)" className="chart-bar tooltip-trigger">
                          <title>May: 750 envíos</title>
                        </rect>
                        {/* Jun: y=140-95%=45, height=95 */}
                        <rect x="322" y="45" width="16" height="95" rx="3" fill="#029E47" className="chart-bar tooltip-trigger growth">
                          <title>Jun: 950 envíos</title>
                        </rect>
                      </g>

                      {/* Área rellena bajo la línea de ahorro */}
                      <path 
                        d="M 70 140 L 70 110 L 122 120 L 174 90 L 226 70 L 278 80 L 330 50 L 330 140 Z" 
                        fill="url(#lineAreaGrad)" 
                      />

                      {/* Línea de Ahorros ($) */}
                      <path 
                        d="M 70 110 L 122 120 L 174 90 L 226 70 L 278 80 L 330 50" 
                        fill="none" 
                        stroke="#029E47" 
                        strokeWidth="3.5" 
                        strokeLinecap="round" 
                        filter="url(#glow)"
                        className="chart-line"
                      />

                      {/* Nodos/Puntos de Ahorro */}
                      <g className="dots">
                        <circle cx="70" cy="110" r="4.5" fill="#ffffff" stroke="#029E47" strokeWidth="2.5" className="chart-dot"><title>Ene Ahorro: $20.000</title></circle>
                        <circle cx="122" cy="120" r="4.5" fill="#ffffff" stroke="#029E47" strokeWidth="2.5" className="chart-dot"><title>Feb Ahorro: $15.000</title></circle>
                        <circle cx="174" cy="90" r="4.5" fill="#ffffff" stroke="#029E47" strokeWidth="2.5" className="chart-dot"><title>Mar Ahorro: $28.000</title></circle>
                        <circle cx="226" cy="70" r="4.5" fill="#ffffff" stroke="#029E47" strokeWidth="2.5" className="chart-dot"><title>Abr Ahorro: $38.000</title></circle>
                        <circle cx="278" cy="80" r="4.5" fill="#ffffff" stroke="#029E47" strokeWidth="2.5" className="chart-dot"><title>May Ahorro: $32.000</title></circle>
                        <circle cx="330" cy="50" r="5.5" fill="#ffffff" stroke="#029E47" strokeWidth="3" className="chart-dot highlight"><title>Jun Ahorro: $45.200</title></circle>
                      </g>

                      {/* Eje X Etiquetas */}
                      <g className="axis-labels x-axis">
                        <text x="70" y="156" textAnchor="middle">ene</text>
                        <text x="122" y="156" textAnchor="middle">feb</text>
                        <text x="174" y="156" textAnchor="middle">mar</text>
                        <text x="226" y="156" textAnchor="middle">abr</text>
                        <text x="278" y="156" textAnchor="middle">may</text>
                        <text x="330" y="156" textAnchor="middle">jun</text>
                      </g>
                    </svg>

                    {/* Leyenda del gráfico mixto */}
                    <div className="db-chart-legend mixed">
                      <div className="legend-item"><span className="bar-indicator purple"></span> Envíos (Volumen)</div>
                      <div className="legend-item"><span className="line-indicator green"></span> Ahorro ($)</div>
                    </div>
                  </div>

                  {/* Proyección de Categoría (Gamificación) */}
                  <div className="projection-info-box">
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    <span>
                      Al ritmo actual de <strong>2.9 envíos/día</strong>, alcanzarás la <strong>Categoría Montaña (15% desc. + retiros gratis)</strong> en <strong>5 días</strong>. El ciclo cierra en 12 días.
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="db-recent-shipments-widget">
                <div className="db-widget-header">
                  <h3 className="db-col-title">Envíos por recibir</h3>
                  <button className="db-ghost-btn">Ver historial completo</button>
                </div>
                <div className="db-shipments-list">
                  {/* ESTADO 4: En sucursal de destino */}
                  <div className="db-shipment-card">
                    <div className="shipment-left">
                      <div className="shipment-details">
                        <h4>Envío para Paula Torres</h4>
                        <p className="shipment-number">N°222456804</p>
                        <p className="shipment-route">Santiago <span className="route-arrow">→</span> La Serena</p>
                        <div className="shipment-helper-badge">
                          <svg viewBox="0 0 24 24" width="12" height="12" stroke="#029E47" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                          <span>Disponible para retiro en La Serena Centro.</span>
                        </div>
                        <span className="shipment-updated">Actualizado hoy 15:20</span>
                      </div>
                    </div>
                    <div className="shipment-right">
                      <div className="shipment-status status-destination">
                        <span className="blinking-dot"></span> Disponible para retiro
                      </div>
                      <button className="shipment-view-more">Ver seguimiento <span className="arrow">→</span></button>
                    </div>
                  </div>

                  {/* ESTADO 5: En reparto a domicilio */}
                  <div className="db-shipment-card">
                    <div className="shipment-left">
                      <div className="shipment-details">
                        <h4>Envío para Iván González</h4>
                        <p className="shipment-number">N°222456799</p>
                        <p className="shipment-route">Santiago <span className="route-arrow">→</span> Concepción</p>
                        <div className="shipment-helper-badge">
                          <svg viewBox="0 0 24 24" width="12" height="12" stroke="#029E47" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                          <span>Llega hoy antes de las 21:00 hrs.</span>
                        </div>
                        <span className="shipment-updated">Actualizado hoy 18:45</span>
                      </div>
                    </div>
                    <div className="shipment-right">
                      <div className="shipment-status status-delivery">En reparto a domicilio</div>
                      <button className="shipment-view-more">Ver seguimiento <span className="arrow">→</span></button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            </div>
          </section>

        
            </>
          )}
        </div>
        )}
      </main>

      {/* Floating AI Mascot Button */}
      <button className="db-ai-fab" onClick={() => setIsChatOpen(true)} title="Pregúntale a Starkin">
        <div className="fab-avatar-wrapper">
          <img 
            src={
              activeRole === 'Somos Partner' ? '/starkin-sp.png' :
              activeRole === 'Empresas' ? '/starkin-e.png' : '/starkin-p.png'
            } 
            alt="Starkin AI" 
            className="fab-avatar"
          />
          <span className="fab-online-dot"></span>
        </div>
        <span className="fab-pulse"></span>
      </button>

      {/* AI Chat Drawer */}
      <div className={`db-ai-drawer-overlay ${isChatOpen ? 'open' : ''}`} onClick={() => setIsChatOpen(false)}>
        <div className="db-ai-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="drawer-header">
            <div className="drawer-header-left">
              <div className="drawer-avatar-wrapper">
                <img 
                  src={
                    activeRole === 'Somos Partner' ? '/starkin-sp.png' :
                    activeRole === 'Empresas' ? '/starkin-e.png' : '/starkin-p.png'
                  } 
                  alt="Starkin" 
                  className="drawer-avatar" 
                />
                <span className="drawer-online-dot"></span>
              </div>
              <div className="drawer-header-info">
                <h3>{activeRole === 'Somos Partner' ? 'Starkin SP' : activeRole === 'Empresas' ? 'Starkin Empresas' : 'Starkin'}</h3>
                <p>Asistente de IA Starken • En línea</p>
              </div>
            </div>
            <button className="drawer-close-btn" onClick={() => setIsChatOpen(false)} title="Cerrar">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <div className="drawer-chat-area">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`chat-message ${msg.sender}`}>
                {msg.sender === 'starkin' && (
                  <img 
                    src={
                      activeRole === 'Somos Partner' ? '/starkin-sp.png' :
                      activeRole === 'Empresas' ? '/starkin-e.png' : '/starkin-p.png'
                    } 
                    alt="Starkin" 
                    className="msg-avatar" 
                  />
                )}
                <div className="msg-bubble">
                  <p>{msg.text}</p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="chat-message starkin typing">
                <img 
                  src={
                    activeRole === 'Somos Partner' ? '/starkin-sp.png' :
                    activeRole === 'Empresas' ? '/starkin-e.png' : '/starkin-p.png'
                  } 
                  alt="Starkin" 
                  className="msg-avatar" 
                />
                <div className="msg-bubble">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Suggestions Area */}
          <div className="drawer-suggestions">
            <p className="suggestions-title">Sugerencias rápidas:</p>
            <div className="suggestions-grid">
              {getSuggestions().map((suggestion, index) => (
                <button key={index} className="suggest-chip" onClick={() => handleSendMessage(suggestion)}>
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <div className="drawer-input-area">
            <input 
              type="text" 
              placeholder="Escribe tu mensaje aquí..." 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="drawer-input"
            />
            <button className="drawer-send-btn" onClick={() => handleSendMessage()} title="Enviar">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Overlay de Cierre de Sesión */}
      {isLoggingOut && (
        <div className="logout-overlay">
          <div className="logout-spinner-container">
            <svg className="logout-spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <circle cx="12" cy="12" r="10" strokeOpacity="0.2"></circle>
              <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round"></path>
            </svg>
            <p>Cerrando sesión de forma segura...</p>
          </div>
        </div>
      )}

      {/* ONBOARDING OVERLAY */}
      {isOnboardingActive && (activeRole === 'Persona Natural' || activeRole === 'Somos Partner') && (
        <>
          <div className="onboarding-backdrop" onClick={handleSkipOnboarding}></div>
          <div 
            className="onboarding-card" 
            style={{ 
              top: tooltipStyle.top, 
              left: tooltipStyle.left 
            }}
          >
            <div className={`onboarding-arrow ${tooltipStyle.arrowDirection || 'up'}`}></div>
            
            <div className="onboarding-header">
              <div className="onboarding-mascot-badge">
                <span style={{ marginRight: '4px' }}>✨</span>
                <span>{onboardingSteps[currentStep - 1]?.mascot || ''}</span>
              </div>
              <span className="onboarding-step-counter">
                {currentStep} de {onboardingSteps.length}
              </span>
            </div>
            
            <h4 className="onboarding-title">
              {onboardingSteps[currentStep - 1]?.title || ''}
            </h4>
            <p className="onboarding-body">
              {onboardingSteps[currentStep - 1]?.body || ''}
            </p>
            
            <div className="onboarding-footer">
              <button className="onboarding-btn-skip" onClick={handleSkipOnboarding}>
                Omitir
              </button>
              
              <div className="onboarding-nav">
                <button 
                  className="onboarding-btn-arrow" 
                  onClick={handlePrevStep}
                  disabled={currentStep === 1}
                  title="Anterior"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                </button>
                
                <div className="onboarding-dots">
                  {onboardingSteps.map((_, index) => (
                    <span 
                      key={index} 
                      className={`onboarding-dot ${currentStep === index + 1 ? 'active' : ''}`}
                    ></span>
                  ))}
                </div>
                
                <button 
                  className="onboarding-btn-arrow" 
                  onClick={handleNextStep}
                  title={currentStep === onboardingSteps.length ? "Finalizar" : "Siguiente"}
                >
                  {currentStep === onboardingSteps.length ? (
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;

