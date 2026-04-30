'use client';

import { login } from './action';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';

export default function Auth() {
  const router = useRouter();
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async (formData) => {
    setError(null);
    
    startTransition(async () => {
      try {
        const result = await login(formData);
 
        if (result?.error) {
          setError(result.error);
          return;
        }
        router.push("/Form137/dashboard");
        router.refresh();
        
      } catch (err) {
        if (err.message === 'NEXT_REDIRECT') {
          return; 
        }
        console.error("Login attempt failed:", err);

        setError("An unexpected error occurred. Please try again.");
      }
    });
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="container" style={{ maxWidth: '1500px' }}>
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8 shadow-lg rounded-0 overflow-hidden bg-white d-flex p-0">

            <div 
              className="col-md-6 d-none d-md-flex flex-column align-items-center justify-content-center p-5 text-white position-relative" 
              style={{ 
                background: 'url("/images/login-bg.jpg")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat' }}>
              <div className="text-center text-dark position-relative" style={{ zIndex: 2 }}>
                <img src="/images/secondary.png" alt="NCES Logo" className="mb-4" style={{ width: '180px' }} />
                <h4 className="fw-bold text-shadow">Centralized Management System</h4>
                <h6 className="opacity-100 fw-medium">Integrated Student Academic Records & Comprehensive Asset Inventory Tracking</h6>
              </div>
            </div>

            <div className="col-12 col-md-6 p-4 p-lg-5">
              <div className="mb-5">
                <h3 className="fw-bold text-dark">Welcome Back</h3>
                <p className="text-muted small">Please enter your credentials to access your account.</p>
              </div>

              {error && (
                <div className="alert alert-danger border-0 d-flex align-items-center small py-2" role="alert">
                  <AlertCircle size={16} className="me-2" />
                  {error}
                </div>
              )}

              <form action={handleSubmit} className="needs-validation mt-5">
                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-white border-end-0">
                      <Mail size={18} className="text-muted" />
                    </span>
                    <input 
                      type="email" 
                      name="email" 
                      className="form-control border-start-0 ps-0" 
                      placeholder="name@nces.edu" 
                      required 
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <div className="d-flex justify-content-between">
                    <label className="form-label small fw-bold text-secondary">Password</label>
                  </div>
                  <div className="input-group">
                    <span className="input-group-text bg-white border-end-0">
                      <Lock size={18} className="text-muted" />
                    </span>
                    <input 
                      type={showPassword ? "text" : "password"} 
                      name="password" 
                      className="form-control border-start-0 border-end-0 ps-0" 
                      placeholder="••••••••" 
                      required 
                    />
                    <button 
                      type="button" 
                      className="input-group-text bg-white border-start-0"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isPending}
                  className="btn btn-success w-100 btn-sm fw-bold shadow-sm transition-all"
                  style={{ backgroundColor: '#2e7d32', transition: '0.2s' }}>
                  {isPending ? (
                    <div className="d-flex align-items-center justify-content-center">
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Signing in...
                    </div>
                  ) : 'Sign In'}
                </button>
              </form>

              <div className="text-center mt-5">
                <p className="x-small text-muted m-0">©2026 Centralized Management System</p>
                <p className="x-small text-muted" style={{ fontSize: '11px' }}>Authorized Personnel Only</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}