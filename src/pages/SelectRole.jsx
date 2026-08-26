import React from 'react';
import { useNavigate } from 'react-router-dom';
import './SelectRole.css';

const SelectRole = () => {
  const navigate = useNavigate();

  const roles = [
    {
      id: 'Persona Natural',
      title: 'Persona Natural',
      desc: 'Realiza envíos ocasionales, cotiza tarifas al instante y haz seguimiento de tus encomiendas.',
      icon: (
        <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      ),
      badge: 'Básico',
      colorClass: 'role-persona'
    },
    {
      id: 'Somos Partner',
      title: 'Somos Partner',
      desc: 'El club para emprendedores. Obtén descuentos por volumen, retiros a domicilio y acumula puntos.',
      icon: (
        <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
      ),
      badge: 'Emprendedores',
      colorClass: 'role-partner'
    },
    {
      id: 'Empresas',
      title: 'Empresas B2B',
      desc: 'Acceso a integraciones API, importador masivo de envíos, centro de facturación y línea de crédito.',
      icon: (
        <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="10" width="20" height="12" rx="2" ry="2"></rect>
          <path d="M6 10V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6"></path>
          <line x1="12" y1="14" x2="12" y2="18"></line>
        </svg>
      ),
      badge: 'Corporativo',
      colorClass: 'role-empresas'
    }
  ];

  const handleSelectRole = (roleId) => {
    localStorage.setItem('userRole', roleId);
    // Redirigir al dashboard pasando el rol inicial seleccionado
    navigate('/dashboard', { state: { initialRole: roleId } });
  };

  return (
    <div className="select-role-container">
      {/* Red de rutas en el fondo (solo líneas de transmisión de red) */}
      <div className="tech-route-network">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          {/* Líneas de conexión (rutas) */}
          <path d="M 15 20 Q 50 10 85 15" className="tech-path path-1" fill="none" strokeWidth="0.2" />
          <path d="M 15 20 Q 12 50 10 80" className="tech-path path-2" fill="none" strokeWidth="0.2" />
          <path d="M 10 80 Q 50 85 90 75" className="tech-path path-3" fill="none" strokeWidth="0.2" />
          <path d="M 85 15 Q 88 45 90 75" className="tech-path path-4" fill="none" strokeWidth="0.2" />
          <path d="M 15 20 L 90 75" className="tech-path path-5" fill="none" strokeWidth="0.15" />
          <path d="M 85 15 L 10 80" className="tech-path path-6" fill="none" strokeWidth="0.15" />
        </svg>
      </div>

      <div className="select-role-card">
        <div className="select-role-header">
          <img src="/logo.png" alt="Starken Logo" className="select-role-logo" />
          <h2>¡Hola, Juan Pérez!</h2>
          <p>Selecciona el perfil o segmento con el que deseas operar hoy:</p>
        </div>

        <div className="roles-grid">
          {roles.map((role) => (
            <div 
              key={role.id} 
              className={`role-card ${role.colorClass}`}
              onClick={() => handleSelectRole(role.id)}
            >
              <div className="role-card-accent"></div>
              <span className="role-badge">{role.badge}</span>
              <div className="role-icon-wrapper">
                {role.icon}
              </div>
              <h3>{role.title}</h3>
              <p>{role.desc}</p>
              <div className="role-card-footer">
                <span>Ingresar perfil</span>
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </div>
            </div>
          ))}
        </div>

        <div className="select-role-footer">
          <p>Podrás cambiar de perfil en cualquier momento desde el selector en la cabecera del dashboard.</p>
        </div>
      </div>
    </div>
  );
};

export default SelectRole;
