"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, User, Eye, EyeOff, Check, ArrowLeft, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

type Step = 'home' | 'email' | 'password' | 'register' | 'success' | 'forgot' | 'reset';

const CustomInput = ({ 
  icon: Icon, 
  label, 
  type = "text", 
  placeholder, 
  value, 
  onChange, 
  isSuccess = false,
  isPassword = false,
  showPwd = false,
  setShowPwd = () => {},
  disabled = false
}: any) => (
  <div className="flex items-center justify-between px-4 py-2 border border-[#e5e7eb] rounded-[16px] bg-[#f8fafc] h-[64px] focus-within:border-[#101828] focus-within:ring-1 focus-within:ring-[#101828] transition-all">
    <div className="flex items-center gap-3 w-full">
      <div className="flex items-center justify-center min-w-8 min-h-8 w-8 h-8 rounded-lg">
        <Icon className="w-5 h-5 text-[#99a1af]" />
      </div>
      <div className="flex flex-col w-full">
        {value && <span className="text-[10px] font-medium text-[#6a7282] uppercase tracking-wide">{label}</span>}
        <input 
          type={isPassword ? (showPwd ? "text" : "password") : type} 
          className="text-[16px] font-medium text-[#101828] focus:outline-none bg-transparent w-full placeholder:text-[#99a1af]" 
          placeholder={!value ? placeholder : ""}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      </div>
    </div>
    
    {isSuccess && (
      <div className="flex items-center justify-center min-w-6 min-h-6 w-6 h-6 rounded-full bg-[#101828] ml-2">
        <Check className="w-4 h-4 text-white" />
      </div>
    )}
    
    {isPassword && (
      <button type="button" onClick={() => setShowPwd(!showPwd)} className="flex items-center justify-center min-w-6 min-h-6 w-6 h-6 ml-2 text-[#99a1af] hover:text-[#4a5565] transition-colors">
        {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    )}
  </div>
);

const Spinner = () => (
  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const ErrorDisplay = ({ error }: { error: string | null }) => (
  error ? (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-red-500 text-sm font-medium p-3 bg-red-50 rounded-[16px] border border-red-100">
      {error}
    </motion.div>
  ) : null
);

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<Step>('home');
  const { login, register: authRegister } = useAuth();
  
  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Validation
  const isValidEmail = email.includes('@') && email.includes('.');
  const isValidPassword = password.length >= 8;
  const passwordsMatch = password === confirmPassword && password.length > 0;

  useEffect(() => {
    const stepParam = searchParams.get('step') as Step;
    if (stepParam && ['home', 'email', 'password', 'register', 'success', 'forgot', 'reset'].includes(stepParam)) {
      setStep(stepParam);
    }
  }, [searchParams]);

  // Clear errors on step change
  useEffect(() => {
    setError(null);
  }, [step]);

  const handleAction = async (nextStep: Step | null, shouldMockApi = false) => {
    if (shouldMockApi) {
      setIsLoading(true);
      setError(null);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setIsLoading(false);
    }
    if (nextStep) setStep(nextStep);
  };

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await login(email, password);
      if (res.success) {
        setStep('success');
        setTimeout(() => {
          router.push('/');
        }, 1500);
      } else {
        setError(res.error || 'Login failed');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      let username = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '_');
      if (username.length < 3) {
        username = username + '123';
      }
      const nameParts = fullName.trim().split(' ');
      const first_name = nameParts[0] || '';
      const last_name = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

      const res = await authRegister(email, username, password, first_name, last_name);
      if (res.success) {
        setStep('success');
      } else {
        setError(res.error || 'Registration failed');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const response = await fetch(`${API_BASE_URL}/auth/password-reset/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to send password reset request');
      }
      setStep('reset');
    } catch (err: any) {
      setError(err.message || 'Failed to request password reset');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    console.log(`Login with ${provider}`);
  };


  const renderSocials = () => (
    <>
      <div className="flex items-center gap-[16px] h-[20px] w-full my-6">
        <div className="bg-[#e5e7eb] flex-[1_0_0] h-px min-w-px relative" />
        <div className="flex items-start relative shrink-0">
          <p className="font-medium leading-[20px] text-[#99a1af] text-[14px]">OR</p>
        </div>
        <div className="bg-[#e5e7eb] flex-[1_0_0] h-px min-w-px relative" />
      </div>
      <div className="flex flex-col sm:flex-row gap-[16px] w-full">
        <button
          onClick={() => handleSocialLogin("Google")}
          disabled={isLoading}
          className="border-2 border-[#e5e7eb] flex flex-[1_0_0] gap-[8px] h-[48px] items-center justify-center p-[14px] rounded-[16px] hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          <span className="font-medium text-[14px] text-[#364153]">Sign in with Google</span>
        </button>
        <button
          onClick={() => handleSocialLogin("Facebook")}
          disabled={isLoading}
          className="border-2 border-[#e5e7eb] flex flex-[1_0_0] gap-[8px] h-[48px] items-center justify-center p-[14px] rounded-[16px] hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <svg className="w-6 h-6" fill="#1877F2" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
          <span className="font-medium text-[14px] text-[#364153]">Sign in with Facebook</span>
        </button>
      </div>
    </>
  );

  const animationProps = {
    initial: { opacity: 0, x: 10 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -10 },
    transition: { duration: 0.25 }
  };

  const renderContent = () => {
    switch (step) {
      case 'home':
        return (
          <motion.div key="home" {...animationProps} className="flex flex-col gap-[16px] w-full">
            <div className="flex flex-col gap-[8px] mb-[16px]">
              <h1 className="text-[36px] font-medium text-[#101828] leading-[40px]">Welcome Back</h1>
              <p className="text-[16px] text-[#4a5565] leading-[24px]">Sign in to continue to your account</p>
            </div>
            <button onClick={() => setStep('email')} disabled={isLoading} className="border-2 border-[#101828] h-[56px] rounded-[16px] w-full flex items-center justify-center font-medium text-[#101828] text-[16px] hover:bg-slate-50 transition-colors disabled:opacity-50">
              Continue with Email
            </button>
            <button onClick={() => router.push('/')} disabled={isLoading} className="bg-[#101828] h-[56px] rounded-[16px] w-full flex items-center justify-center font-medium text-white text-[16px] hover:bg-slate-800 transition-colors disabled:opacity-50">
              Continue as Guest
            </button>
            {renderSocials()}
          </motion.div>
        );
      case 'email':
        return (
          <motion.div key="email" {...animationProps} className="flex flex-col gap-[16px] w-full">
            <div className="flex flex-col gap-[8px] mb-[16px]">
              <button onClick={() => setStep('home')} className="mb-[8px] text-[#4a5565] hover:text-[#101828] transition"><ArrowLeft className="w-5 h-5" /></button>
              <h1 className="text-[36px] font-medium text-[#101828] leading-[40px]">Welcome Back</h1>
              <p className="text-[16px] text-[#4a5565] leading-[24px]">Sign in to continue to your account</p>
            </div>
            <CustomInput icon={Mail} label="Email" type="email" placeholder="user@example.com" value={email} onChange={(e: any) => setEmail(e.target.value)} isSuccess={isValidEmail} />
            <ErrorDisplay error={error} />
            <button onClick={() => setStep('password')} className="bg-[#101828] h-[56px] rounded-[16px] w-full flex items-center justify-center font-medium text-white text-[16px] hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled={!isValidEmail || isLoading}>
              Continue with Email
            </button>
            <p className="text-[#4a5565] text-[14px] text-center mt-2">
              Don't you have an account? <button onClick={() => setStep('register')} className="text-red-600 font-medium hover:underline">Register</button>
            </p>
          </motion.div>
        );
      case 'password':
        return (
          <motion.div key="password" {...animationProps} className="flex flex-col gap-[16px] w-full">
            <div className="flex flex-col gap-[8px] mb-[16px]">
              <button onClick={() => setStep('email')} className="mb-[8px] text-[#4a5565] hover:text-[#101828] transition"><ArrowLeft className="w-5 h-5" /></button>
              <h1 className="text-[36px] font-medium text-[#101828] leading-[40px]">Welcome Back</h1>
              <p className="text-[16px] text-[#4a5565] leading-[24px]">{email}</p>
            </div>
            <div className="flex flex-col gap-[8px]">
              <CustomInput icon={Lock} label="Password" isPassword showPwd={showPassword} setShowPwd={setShowPassword} placeholder="Enter your password" value={password} onChange={(e: any) => setPassword(e.target.value)} />
              <div className="flex justify-end mt-[4px]">
                <button onClick={() => setStep('forgot')} className="text-[14px] text-[#4a5565] hover:text-[#101828] font-medium transition">Forgot Password?</button>
              </div>
            </div>
            <ErrorDisplay error={error} />
            <button onClick={handleLogin} className="bg-[#101828] h-[56px] rounded-[16px] w-full flex items-center justify-center font-medium text-white text-[16px] hover:bg-slate-800 transition-colors disabled:opacity-50" disabled={!password || isLoading}>
              {isLoading ? <Spinner /> : "Sign in"}
            </button>
            <p className="text-[#4a5565] text-[14px] text-center mt-2">
              Don't you have an account? <button onClick={() => setStep('register')} className="text-red-600 font-medium hover:underline">Register</button>
            </p>
          </motion.div>
        );
      case 'register':
        return (
          <motion.div key="register" {...animationProps} className="flex flex-col gap-[16px] w-full">
            <div className="flex flex-col gap-[8px] mb-[8px]">
              <button onClick={() => setStep('home')} className="mb-[8px] text-[#4a5565] hover:text-[#101828] transition"><ArrowLeft className="w-5 h-5" /></button>
              <h1 className="text-[36px] font-medium text-[#101828] leading-[40px]">Create Account</h1>
              <p className="text-[16px] text-[#4a5565] leading-[24px]">Start exploring trending magazines</p>
            </div>
            <CustomInput icon={User} label="Full name" placeholder="John Doe" value={fullName} onChange={(e: any) => setFullName(e.target.value)} isSuccess={fullName.length > 2} />
            <CustomInput icon={Mail} label="Email" type="email" placeholder="user@example.com" value={email} onChange={(e: any) => setEmail(e.target.value)} isSuccess={isValidEmail} />
            <CustomInput icon={Lock} label="Password" isPassword showPwd={showPassword} setShowPwd={setShowPassword} placeholder="••••••••" value={password} onChange={(e: any) => setPassword(e.target.value)} />
            <CustomInput icon={Lock} label="Confirm password" isPassword showPwd={showConfirmPassword} setShowPwd={setShowConfirmPassword} placeholder="••••••••" value={confirmPassword} onChange={(e: any) => setConfirmPassword(e.target.value)} isSuccess={passwordsMatch} />
            
            <ErrorDisplay error={error} />
            <button onClick={handleRegister} className="bg-[#101828] h-[56px] rounded-[16px] w-full flex items-center justify-center font-medium text-white text-[16px] hover:bg-slate-800 transition-colors mt-[8px] disabled:opacity-50" disabled={!fullName || !isValidEmail || !isValidPassword || !passwordsMatch || isLoading}>
              {isLoading ? <Spinner /> : "Register"}
            </button>
            <p className="text-[#4a5565] text-[14px] text-center mt-2">
              Already have an account? <button onClick={() => setStep('home')} className="text-red-600 font-medium hover:underline">Sign in</button>
            </p>
            {renderSocials()}
          </motion.div>
        );
      case 'success':
        return (
          <motion.div key="success" {...animationProps} className="flex flex-col gap-[16px] w-full items-center text-center">
            <div className="size-[80px] bg-[#f8fafc] rounded-full flex items-center justify-center mb-[8px]">
              <CheckCircle2 className="size-[40px] text-[#101828]" />
            </div>
            <h1 className="text-[30px] font-medium text-[#101828] leading-[36px]">Your account has been created successfully</h1>
            <p className="text-[16px] text-[#4a5565] leading-[24px] mb-[16px]">Explore trending magazines, latest news and stay informed.</p>
            <div className="flex flex-col gap-[12px] w-full">
              <button onClick={() => router.push('/')} className="bg-[#101828] h-[56px] rounded-[16px] w-full flex items-center justify-center font-medium text-white text-[16px] hover:bg-slate-800 transition-colors">
                Start Reading
              </button>
              <button onClick={() => router.push('/plans')} className="border-2 border-[#101828] h-[56px] rounded-[16px] w-full flex items-center justify-center font-medium text-[#101828] text-[16px] hover:bg-slate-50 transition-colors">
                Subscribe Now
              </button>
            </div>
          </motion.div>
        );
      case 'forgot':
        return (
          <motion.div key="forgot" {...animationProps} className="flex flex-col gap-[16px] w-full">
            <div className="flex flex-col gap-[8px] mb-[16px]">
              <button onClick={() => setStep('password')} className="mb-[8px] text-[#4a5565] hover:text-[#101828] transition"><ArrowLeft className="w-5 h-5" /></button>
              <h1 className="text-[36px] font-medium text-[#101828] leading-[40px]">Forgot Password</h1>
              <p className="text-[16px] text-[#4a5565] leading-[24px]">No worries, we'll send reset instructions</p>
            </div>
            <CustomInput icon={Mail} label="Email" type="email" placeholder="user@example.com" value={email} onChange={(e: any) => setEmail(e.target.value)} isSuccess={isValidEmail} />
            <ErrorDisplay error={error} />
            <button onClick={handleForgotPassword} className="bg-[#101828] h-[56px] rounded-[16px] w-full flex items-center justify-center font-medium text-white text-[16px] hover:bg-slate-800 transition-colors disabled:opacity-50" disabled={!isValidEmail || isLoading}>
              {isLoading ? <Spinner /> : "Send Email Link"}
            </button>
            <p className="text-[#4a5565] text-[14px] text-center mt-4">
              Already have an account? <button onClick={() => setStep('home')} className="text-red-600 font-medium hover:underline">Sign in</button>
            </p>
          </motion.div>
        );
      case 'reset':
        return (
          <motion.div key="reset" {...animationProps} className="flex flex-col gap-[16px] w-full">
            <div className="flex flex-col gap-[8px] mb-[16px]">
              <button onClick={() => setStep('forgot')} className="mb-[8px] text-[#4a5565] hover:text-[#101828] transition"><ArrowLeft className="w-5 h-5" /></button>
              <h1 className="text-[36px] font-medium text-[#101828] leading-[40px]">Reset Password</h1>
              <p className="text-[16px] text-[#4a5565] leading-[24px]">It must be of 8 characters</p>
            </div>
            <CustomInput icon={Lock} label="New Password" isPassword showPwd={showPassword} setShowPwd={setShowPassword} placeholder="••••••••" value={password} onChange={(e: any) => setPassword(e.target.value)} isSuccess={isValidPassword} />
            <CustomInput icon={Lock} label="Confirm New Password" isPassword showPwd={showConfirmPassword} setShowPwd={setShowConfirmPassword} placeholder="••••••••" value={confirmPassword} onChange={(e: any) => setConfirmPassword(e.target.value)} isSuccess={passwordsMatch} />
            <ErrorDisplay error={error} />
            <button onClick={() => handleAction('home', true)} className="bg-[#101828] h-[56px] rounded-[16px] w-full flex items-center justify-center font-medium text-white text-[16px] hover:bg-slate-800 transition-colors mt-2 disabled:opacity-50" disabled={!isValidPassword || !passwordsMatch || isLoading}>
              {isLoading ? <Spinner /> : "Set New Password"}
            </button>
          </motion.div>
        );
    }
  };

  return (
    <div className="bg-white flex w-full h-screen overflow-hidden p-[16px] sm:p-[24px] md:p-[32px] gap-[40px] justify-center">
      
      {/* Left Column (Auth Form) */}
      <div className="w-full lg:w-[530px] shrink-0 flex items-center justify-center overflow-y-auto">
        <div className="w-full max-w-[434px] flex flex-col items-start min-h-full py-8 relative">
          
          {/* Logo / Banner Image extracted from Figma */}
          <div className="h-[147px] relative shrink-0 w-full max-w-[316px] mb-[32px]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[16px]">
              {/* Fallback Truth Text if Image isn't loaded */}
              <span className="text-3xl font-bold tracking-tighter text-[#101828] absolute inset-0 flex items-center">TRUTH</span>
              <img 
                alt="Truth Banner" 
                className="absolute h-[123.24%] left-[-143.28%] max-w-none top-[-2.11%] w-[347.54%] z-10" 
                src="/f6cb9477a8e69ed01d4871075275551eb39c5100.png" 
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </div>
          </div>

          <div className="w-full flex-grow flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {renderContent()}
            </AnimatePresence>
          </div>
          
          <div className="mt-[48px] w-full">
            <p className="text-[12px] text-[#6a7282] leading-[19.5px]">
              By continuing, you agree to our <Link href="/terms" className="hover:text-[#101828] transition-colors font-medium">Terms of Service</Link> and <Link href="/privacy" className="hover:text-[#101828] transition-colors font-medium">Privacy Policy</Link>. We'll never share your information without your permission.
            </p>
          </div>
        </div>
      </div>

      {/* Right Column (Hero Banner) - STRICT IMAGE ASPECT RATIO */}
      <div className="hidden lg:flex h-full relative rounded-br-[128px] rounded-tl-[128px] overflow-hidden shrink min-w-0">
        
        {/* The image dictates the container width natively to preserve exact aspect ratio */}
        <img 
          src="/8425a4d57546d3446a8a6ff5d9d09844dad7f383.png" 
          alt="Background" 
          className="h-full w-auto max-w-[calc(100vw-650px)] object-cover" 
        />
        
        {/* Dark overlay gradient to ensure text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(16,24,40,0.9)] via-[rgba(16,24,40,0.2)] to-transparent z-10 w-full h-full pointer-events-none"></div>
        
        <div className="absolute bottom-0 left-0 right-0 z-20 text-white w-full p-[32px] mb-[64px] flex flex-col items-center justify-end text-center">
           <p className="font-['Inter:Medium',sans-serif] uppercase text-[#d1d5dc] text-[14px] tracking-[0.35px] font-medium leading-[20px] mb-[32px]">
             Premium Access
           </p>
           <p className="font-['Inter:Bold',sans-serif] font-bold text-[30px] leading-[37.5px] w-full max-w-[448px] mb-[128px]">
             "The best way to stay informed and inspired every day"
           </p>
           
           {/* Carousel Pagination Dots */}
           <div className="flex gap-[8px] justify-center items-center w-full px-[10%]">
             <div className="w-[32px] h-[4px] bg-white rounded-full transition-all cursor-pointer hover:bg-white/90"></div>
             <div className="w-[32px] h-[4px] bg-white/30 rounded-full cursor-pointer hover:bg-white/50 transition-all"></div>
             <div className="w-[32px] h-[4px] bg-white/30 rounded-full cursor-pointer hover:bg-white/50 transition-all"></div>
           </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
