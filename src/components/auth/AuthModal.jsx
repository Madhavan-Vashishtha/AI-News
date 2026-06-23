import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, ArrowRight, ShieldCheck, Lock, User as UserIcon } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { auth, googleProvider, signInWithPopup, doc, setDoc, db, serverTimestamp } from '../../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

const BACKEND_URL = 'http://localhost:8000/api';

const PWD_RULE = {
  min: 8, u_case: /[A-Z]/, l_case: /[a-z]/, num: /[0-9]/, spec: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/,
};

function validatePassword(pwd) {
  const errors = [];
  if (!pwd || pwd.length < PWD_RULE.min) errors.push(`Minimum ${PWD_RULE.min} characters`);
  if (!PWD_RULE.u_case.test(pwd)) errors.push("1 uppercase letter");
  if (!PWD_RULE.l_case.test(pwd)) errors.push("1 lowercase letter");
  if (!PWD_RULE.num.test(pwd)) errors.push("1 number");
  if (!PWD_RULE.spec.test(pwd)) errors.push("1 special character");
  return errors;
}

export default function AuthModal() {
  const { isAuthModalOpen, setIsAuthModalOpen, setUserProfile } = useStore();
  
  // States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState('email'); // 'email' | 'password' | 'otp' | 'signup'
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [pwdErrors, setPwdErrors] = useState([]);

  const resetState = () => {
    setStep('email'); setEmail(''); setPassword(''); setConfirmPassword(''); setName(''); setOtp(['','','','','','']); setErrorMsg(''); setPwdErrors([]);
  };

  // Step 1: Check Email
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true); setErrorMsg('');
    try {
      // Check if user exists in Firebase via Backend
      const checkRes = await fetch(`${BACKEND_URL}/check-email`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email })
      });
      const checkData = await checkRes.json();

      if (checkData.exists) {
        setStep('password'); // Old user, ask for password
      } else {
        // New user, send OTP
        const res = await fetch(`${BACKEND_URL}/send-otp`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email })
        });
        const data = await res.json();
        if(data.success) setStep('otp');
        else setErrorMsg(data.message || 'Failed to send OTP. Try again.');
      }
    } catch (err) { setErrorMsg('Backend connection failed. Please check server.'); } 
    finally { setIsLoading(false); }
  };

  // Step 2A: Existing User Login
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true); setErrorMsg('');
    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", userCred.user.uid), { lastLogin: serverTimestamp() }, { merge: true });
      setIsAuthModalOpen(false);
      resetState();
    } catch (err) {
      if (err.code === 'auth/wrong-password') setErrorMsg('Incorrect password. Did you sign up with Google?');
      else setErrorMsg('Invalid email or password.');
    } finally { setIsLoading(false); }
  };

  // Step 2B: New User OTP Verify
  const verifyOtp = async () => {
    const otpString = otp.join('');
    if(otpString.length !== 6) return;
    setIsLoading(true); setErrorMsg('');
    try {
      const res = await fetch(`${BACKEND_URL}/verify-otp`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email, otp: otpString })
      });
      const data = await res.json();
      if(data.success) {
        setStep('signup'); // Validated! Move to password creation
      } else setErrorMsg('Invalid OTP.');
    } catch (err) { setErrorMsg('Verification Failed. Check Network.'); } 
    finally { setIsLoading(false); }
  };

  // Step 3B: New User Account Creation
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    
    // Validate password
    const errors = validatePassword(password);
    if (errors.length > 0) {
      setPwdErrors(errors); return;
    }
    if (password !== confirmPassword) {
      setPwdErrors(["Passwords do not match."]); return;
    }

    setIsLoading(true); setErrorMsg(''); setPwdErrors([]);
    try {
      // Register with Firebase
      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      // Update Display Name
      await updateProfile(userCred.user, { displayName: name });
      
      const newProfile = { 
        name: name, email: email, searches: 0, saved: 0, lastLogin: serverTimestamp() 
      };

      // Create Firestore Doc
      await setDoc(doc(db, "users", userCred.user.uid), newProfile, { merge: true });
      
      // Force sync with local store to prevent race condition showing email instead of name
      setUserProfile(newProfile);

      setIsAuthModalOpen(false);
      resetState();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create account.');
    } finally { setIsLoading(false); }
  };

  // Google Login (Fallback/Alternative)
  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true); setErrorMsg('');
      const result = await signInWithPopup(auth, googleProvider);
      
      const googleProfile = { 
        name: result.user.displayName, 
        email: result.user.email, 
        photoUrl: result.user.photoURL, 
        lastLogin: serverTimestamp() 
      };

      await setDoc(doc(db, "users", result.user.uid), googleProfile, { merge: true });
      
      // Force sync with local store
      setUserProfile(googleProfile);

      setIsAuthModalOpen(false);
      resetState();
    } catch(e) { 
      setErrorMsg(`Google Login Failed: Check blockers or API Keys.`); 
    } finally { setIsLoading(false); }
  };


  /* --- OTP Input Helpers --- */
  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;
    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);
    if (element.value !== '' && element.nextSibling) element.nextSibling.focus();
  };
  const handleOtpKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) e.target.previousSibling.focus();
  };


  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-md p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} 
            className="w-full max-w-[900px] bg-white dark:bg-zinc-950 border border-black/10 dark:border-white/10 rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.4)] overflow-hidden flex flex-col md:flex-row text-black dark:text-white"
          >
            
            <div className="hidden md:flex flex-col justify-center w-1/2 p-12 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/40 dark:to-purple-900/20 border-r border-black/5 dark:border-white/5 relative overflow-hidden">
              <div className="absolute top-[-20%] left-[-20%] w-[150%] h-[150%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent animate-spin-slow pointer-events-none"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-8 border border-blue-500/30">
                  <ShieldCheck className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h1 className="text-4xl font-extrabold mb-4">Nexus</h1>
                <p className="text-xl text-blue-600 dark:text-blue-400 font-semibold mb-6">Intelligence at Light Speed</p>
              </div>
            </div>

            <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center relative bg-transparent">
              <button onClick={() => {setIsAuthModalOpen(false); resetState();}} className="absolute top-6 right-6 p-2 opacity-50 hover:opacity-100 bg-black/5 dark:bg-white/5 rounded-full transition-colors"><X className="w-5 h-5" /></button>

              <AnimatePresence mode="wait">
                {/* --- STEP 1: EMAIL ENTRY --- */}
                {step === 'email' && (
                  <motion.div key="email" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="w-full max-w-sm mx-auto">
                    <h2 className="text-2xl font-bold mb-2">Sign In / Register</h2>
                    <p className="text-sm opacity-50 mb-8">Enter your email to get started.</p>

                    <form onSubmit={handleEmailSubmit} className="space-y-4">
                      <div className="flex items-center bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 focus-within:border-blue-500/50">
                        <Mail className="w-5 h-5 opacity-40 mr-3" />
                        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="flex-1 bg-transparent outline-none text-black dark:text-white placeholder-black/30 dark:placeholder-white/30" />
                      </div>
                      {errorMsg && <p className="text-red-500 dark:text-red-400 text-xs font-semibold bg-red-500/10 p-2 rounded">{errorMsg}</p>}
                      <button type="submit" disabled={isLoading} className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl active:scale-95 flex justify-center gap-2 transition-all disabled:opacity-70">{isLoading ? "Checking..." : <>Continue <ArrowRight className="w-4 h-4" /></>}</button>
                    </form>

                    <div className="relative flex items-center py-6"><div className="flex-grow border-t border-black/10 dark:border-white/10"></div><span className="mx-4 opacity-30 text-xs font-semibold uppercase">OR</span><div className="flex-grow border-t border-black/10 dark:border-white/10"></div></div>

                    <button onClick={handleGoogleLogin} disabled={isLoading} className="w-full py-3.5 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/10 dark:border-white/10 font-semibold rounded-xl flex items-center justify-center gap-3 active:scale-95 transition-all disabled:opacity-50">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                      Continue with Google
                    </button>
                  </motion.div>
                )}

                {/* --- STEP 2A: EXISTING USER PASSWORD --- */}
                {step === 'password' && (
                  <motion.div key="password" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="w-full max-w-sm mx-auto">
                    <h2 className="text-2xl font-bold mb-2">Welcome Back</h2>
                    <p className="text-sm opacity-50 mb-8">Enter your password to sign in.</p>
                    
                    <form onSubmit={handlePasswordLogin} className="space-y-4">
                      <div className="flex items-center bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3">
                        <Mail className="w-5 h-5 opacity-40 mr-3" />
                        <input type="email" disabled value={email} className="flex-1 bg-transparent outline-none text-black dark:text-white opacity-50" />
                      </div>
                      <div className="flex items-center bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 focus-within:border-blue-500/50">
                        <Lock className="w-5 h-5 opacity-40 mr-3" />
                        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="flex-1 bg-transparent outline-none text-black dark:text-white" />
                      </div>
                      {errorMsg && <p className="text-red-500 dark:text-red-400 text-xs font-semibold bg-red-500/10 p-2 rounded">{errorMsg}</p>}
                      <button type="submit" disabled={isLoading} className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl active:scale-95 transition-all disabled:opacity-70">{isLoading ? "Signing In..." : "Sign In"}</button>
                    </form>
                    <button onClick={() => {setStep('email'); setPassword(''); setErrorMsg('');}} className="w-full text-center text-xs opacity-40 hover:opacity-100 mt-6 transition-opacity">Use a different email</button>
                  </motion.div>
                )}

                {/* --- STEP 2B: NEW USER OTP VERIFY --- */}
                {step === 'otp' && (
                  <motion.div key="otp" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="w-full max-w-sm mx-auto">
                    <h2 className="text-2xl font-bold mb-2">Check your email</h2>
                    <p className="text-sm opacity-50 mb-8">We've sent a 6-digit code to <b>{email}</b></p>
                    
                    <div className="flex justify-between gap-2 mb-4">
                      {otp.map((data, index) => (
                        <input
                          className="w-12 h-14 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-center text-xl font-bold outline-none focus:border-blue-500 focus:bg-blue-500/10 text-black dark:text-white"
                          type="text" name="otp" maxLength="1" key={index} value={data} 
                          onChange={e => handleOtpChange(e.target, index)} 
                          onKeyDown={e => handleOtpKeyDown(e, index)}
                          onFocus={e => e.target.select()}
                        />
                      ))}
                    </div>

                    {errorMsg && <p className="text-red-500 dark:text-red-400 text-xs font-semibold mb-4 bg-red-500/10 p-2 rounded">{errorMsg}</p>}
                    
                    <button onClick={verifyOtp} disabled={isLoading || otp.join('').length !== 6} className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl active:scale-95 disabled:opacity-50 transition-all">{isLoading ? "Verifying..." : "Verify & Continue"}</button>
                    <button onClick={() => {setStep('email'); setErrorMsg(''); setOtp(['','','','','','']);}} className="w-full text-center text-xs opacity-40 hover:opacity-100 mt-6 transition-opacity">Use a different email</button>
                  </motion.div>
                )}

                {/* --- STEP 3B: NEW USER SET PASSWORD --- */}
                {step === 'signup' && (
                  <motion.div key="signup" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="w-full max-w-sm mx-auto">
                    <h2 className="text-2xl font-bold mb-2">Create Account</h2>
                    <p className="text-sm opacity-50 mb-6">Set up your profile and secure password.</p>
                    
                    <form onSubmit={handleSignupSubmit} className="space-y-3">
                        <div className="flex items-center bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 focus-within:border-blue-500/50">
                          <UserIcon className="w-5 h-5 opacity-40 mr-3 shrink-0" />
                          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="flex-1 bg-transparent outline-none text-black dark:text-white" />
                        </div>
                        <div className="flex items-center bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 focus-within:border-blue-500/50">
                          <Lock className="w-5 h-5 opacity-40 mr-3 shrink-0" />
                          <input type="password" required value={password} onChange={(e) => {setPassword(e.target.value); setPwdErrors([])}} placeholder="Create Password" className="flex-1 bg-transparent outline-none text-black dark:text-white" />
                        </div>
                        <div className="flex items-center bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 focus-within:border-blue-500/50">
                          <Lock className="w-5 h-5 opacity-40 mr-3 shrink-0" />
                          <input type="password" required value={confirmPassword} onChange={(e) => {setConfirmPassword(e.target.value); setPwdErrors([])}} placeholder="Confirm Password" className="flex-1 bg-transparent outline-none text-black dark:text-white" />
                        </div>
                        
                        {pwdErrors.length > 0 && (
                          <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl">
                            <p className="text-[10px] font-bold text-rose-500 mb-1">Password must contain:</p>
                            <ul className="list-disc pl-4 text-[10px] text-rose-500/80 space-y-0.5">
                              {pwdErrors.map((err, i) => <li key={i}>{err}</li>)}
                            </ul>
                          </div>
                        )}
                        
                        {errorMsg && <p className="text-red-500 dark:text-red-400 text-xs font-semibold bg-red-500/10 p-2 rounded">{errorMsg}</p>}
                        
                        <button type="submit" disabled={isLoading} className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl active:scale-95 transition-all mt-2 disabled:opacity-70">{isLoading ? "Creating Account..." : "Create Account & Login"}</button>
                    </form>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}