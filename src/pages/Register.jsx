import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Register.css';

const formatRut = (value) => {
  const clean = value.replace(/[^0-9kK]/g, '').toUpperCase();
  if (clean.length === 0) return '';
  if (clean.length <= 1) return clean;
  let body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  body = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${body}-${dv}`;
};

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Details
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});

  // OTP State
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);
  const [timeLeft, setTimeLeft] = useState(30);

  // Details State
  const [nombre, setNombre] = useState('');
  const [rut, setRut] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [aceptaTerminos, setAceptaTerminos] = useState(false);

  useEffect(() => {
    let timer;
    if (step === 2 && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, timeLeft]);

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setErrors({ email: 'Ingresa un correo válido' });
      return;
    }
    setErrors({});
    setStep(2);
    setTimeLeft(30);
  };

  const handleOtpChange = (index, value) => {
    const val = value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    // Auto-advance
    if (val && index < 5) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1].focus();
    }
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otp.join('').length < 6) {
      setErrors({ otp: 'Ingresa el código completo' });
      return;
    }
    setErrors({});
    setStep(3);
  };

  const handleFinalSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!nombre) newErrors.nombre = 'El nombre es obligatorio';
    const cleanRut = (rut || '').replace(/[^0-9kK]/g, '');
    if (!rut) {
      newErrors.rut = 'Ingresa un RUT';
    } else if (cleanRut.length < 8 || cleanRut.length > 9) {
      newErrors.rut = 'El RUT ingresado es incorrecto';
    }
    if (!password || password.length < 6) newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    if (password !== confirmPassword) newErrors.confirmPassword = 'Las contraseñas no coinciden';
    if (!aceptaTerminos) newErrors.terminos = 'Debes aceptar los términos y condiciones';

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      // Simular registro exitoso
      navigate('/dashboard');
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-form-section">
        <div className="auth-form-card" style={{ paddingTop: step > 1 ? '32px' : '48px' }}>
          
          <Link to="/" style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <img src="/logo.png" alt="Starken Logo" style={{ height: '88px' }} />
          </Link>

          {step > 1 && (
            <button className="btn-auth-back" onClick={() => setStep(step - 1)}>
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
              Volver
            </button>
          )}

          <div className="auth-step-indicator">
            <div className={`step-dot ${step === 1 ? 'active' : ''}`}></div>
            <div className={`step-dot ${step === 2 ? 'active' : ''}`}></div>
            <div className={`step-dot ${step === 3 ? 'active' : ''}`}></div>
          </div>

          {step === 1 && (
            <div className="fade-in">
              <h2>Crea tu cuenta</h2>
              <p>Comienza a gestionar tus envíos con Starken</p>

              <form onSubmit={handleEmailSubmit}>
                <div className="auth-input-group">
                  <label>Correo electrónico</label>
                  <input 
                    type="email" 
                    className={`auth-input ${errors.email ? 'error' : ''}`}
                    placeholder="ejemplo@correo.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setErrors({}); }}
                  />
                  {errors.email && <span className="auth-microcopy">{errors.email}</span>}
                </div>
                
                <button type="submit" className="btn-auth-primary">
                  Enviar código de verificación
                </button>
              </form>

              <div className="auth-separator">O regístrate con</div>

              <div className="social-login-container">
                <button className="btn-social">
                  <svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continuar con Google
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="fade-in">
              <h2>Verifica tu correo</h2>
              <p>Enviamos un código de 6 dígitos a <strong>{email}</strong></p>

              <form onSubmit={handleVerifyOtp}>
                <div className="otp-container">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      type="text"
                      className="otp-input"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      ref={(el) => (otpRefs.current[index] = el)}
                      autoFocus={index === 0}
                    />
                  ))}
                </div>
                {errors.otp && <div className="auth-microcopy" style={{ textAlign: 'center', marginBottom: '16px' }}>{errors.otp}</div>}

                <button type="submit" className="btn-auth-primary">
                  Verificar código
                </button>
              </form>

              <div className="resend-code">
                ¿No recibiste el código? 
                <button disabled={timeLeft > 0} onClick={() => setTimeLeft(30)}>
                  {timeLeft > 0 ? `Reenviar en 00:${timeLeft.toString().padStart(2, '0')}` : 'Reenviar ahora'}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="fade-in">
              <h2>Tus Datos</h2>
              <p>Completa la información para terminar tu registro</p>

              <form onSubmit={handleFinalSubmit}>
                <div className="auth-input-group">
                  <label>Nombre Completo</label>
                  <input 
                    type="text" 
                    className={`auth-input ${errors.nombre ? 'error' : ''}`}
                    placeholder="Juan Pérez"
                    value={nombre}
                    onChange={(e) => { setNombre(e.target.value); setErrors({...errors, nombre: null}); }}
                  />
                  {errors.nombre && <span className="auth-microcopy">{errors.nombre}</span>}
                </div>

                <div className="auth-input-group">
                  <label>RUT</label>
                  <input 
                    type="text" 
                    className={`auth-input ${errors.rut ? 'error' : ''}`}
                    placeholder="12.345.678-9"
                    maxLength={12}
                    value={rut}
                    onChange={(e) => { setRut(formatRut(e.target.value)); setErrors({...errors, rut: null}); }}
                  />
                  {errors.rut && <span className="auth-microcopy">{errors.rut}</span>}
                </div>

                <div className="auth-input-group">
                  <label>Contraseña</label>
                  <input 
                    type="password" 
                    className={`auth-input ${errors.password ? 'error' : ''}`}
                    placeholder="Mínimo 6 caracteres"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setErrors({...errors, password: null}); }}
                  />
                  {errors.password && <span className="auth-microcopy">{errors.password}</span>}
                </div>

                <div className="auth-input-group" style={{ marginBottom: '0' }}>
                  <label>Confirmar Contraseña</label>
                  <input 
                    type="password" 
                    className={`auth-input ${errors.confirmPassword ? 'error' : ''}`}
                    placeholder="Mínimo 6 caracteres"
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setErrors({...errors, confirmPassword: null}); }}
                  />
                  {errors.confirmPassword && <span className="auth-microcopy">{errors.confirmPassword}</span>}
                </div>

                <div className="terms-container">
                  <input 
                    type="checkbox" 
                    id="terms" 
                    checked={aceptaTerminos}
                    onChange={(e) => { setAceptaTerminos(e.target.checked); setErrors({...errors, terminos: null}); }}
                  />
                  <label htmlFor="terms">
                    Acepto los <Link to="#">Términos, Condiciones y Políticas de Privacidad</Link> de Starken.
                  </label>
                </div>
                {errors.terminos && <span className="auth-microcopy" style={{ display: 'block', marginTop: '-16px', marginBottom: '16px' }}>{errors.terminos}</span>}

                <button type="submit" className="btn-auth-primary">
                  Finalizar y Crear Cuenta
                </button>
              </form>
            </div>
          )}

          {step === 1 && (
            <div className="auth-footer-link">
              ¿Ya tienes cuenta? 
              <Link to="/login">Inicia sesión aquí</Link>
            </div>
          )}
        </div>
      </div>

      <div className="auth-banner-section">
        <div className="auth-banner-content">
          <h2>Únete a Starken</h2>
          <p>Disfruta de beneficios exclusivos, historial de envíos y pagos más rápidos al crear tu cuenta.</p>
        </div>
      </div>
    </div>
  );
};

export default Register;
