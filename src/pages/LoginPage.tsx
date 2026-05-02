import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Mail, Lock, User, ShieldCheck, Stethoscope, Chrome } from 'lucide-react';
import { motion } from 'motion/react';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>(UserRole.PATIENT);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleNeedsRole, setGoogleNeedsRole] = useState<any>(null);
  
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && profile && !googleNeedsRole) {
      if (!profile.onboarded) {
        navigate('/onboarding');
      } else {
        navigate(profile.role === UserRole.PATIENT ? '/patient/dashboard' : '/doctor/dashboard');
      }
    }
  }, [user, profile, navigate, googleNeedsRole]);

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const userRef = doc(db, 'users', result.user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        // Needs role selection
        setGoogleNeedsRole(result.user);
      } else {
        await refreshProfile();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRoleSelection = async () => {
    if (!googleNeedsRole) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'users', googleNeedsRole.uid), {
        id: googleNeedsRole.uid,
        name: googleNeedsRole.displayName || 'Google User',
        email: googleNeedsRole.email,
        role: role,
        onboarded: false,
        createdAt: new Date().toISOString()
      });
      setGoogleNeedsRole(null);
      await refreshProfile();
      navigate('/onboarding');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(newUser, { displayName: name });
        
        await setDoc(doc(db, 'users', newUser.uid), {
          id: newUser.uid,
          name,
          email,
          role,
          onboarded: false,
          createdAt: new Date().toISOString()
        });
        
        await refreshProfile();
        navigate('/onboarding');
      }
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password sign-in is not enabled in Firebase Console. Please use Google Sign-In or enable the "Email/Password" provider in your Firebase Authentication settings.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (googleNeedsRole) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100"
      >
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">One Last Step</h2>
          <p className="text-gray-500 text-sm mt-2">Please select your account type to continue.</p>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => setRole(UserRole.PATIENT)}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
              role === UserRole.PATIENT 
                ? 'border-blue-600 bg-blue-50 text-blue-700' 
                : 'border-gray-100 bg-gray-50 text-gray-400'
            }`}
          >
            <ShieldCheck className="w-6 h-6 mb-2" />
            <span className="text-sm font-semibold">Patient</span>
          </button>
          <button
            onClick={() => setRole(UserRole.DOCTOR)}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
              role === UserRole.DOCTOR 
                ? 'border-blue-600 bg-blue-50 text-blue-700' 
                : 'border-gray-100 bg-gray-50 text-gray-400'
            }`}
          >
            <Stethoscope className="w-6 h-6 mb-2" />
            <span className="text-sm font-semibold">Doctor</span>
          </button>
        </div>
        <button
          onClick={handleGoogleRoleSelection}
          disabled={loading}
          className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold shadow-lg active:scale-95 transition-all"
        >
          {loading ? 'Setting up...' : 'Get Started'}
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-8 rounded-3xl shadow-xl shadow-blue-900/5 border border-gray-100"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        <p className="text-gray-500 text-sm mt-2">
          {isLogin ? 'Manage your health records securely' : 'Sign up to start sharing medical records'}
        </p>
      </div>

      <button
        onClick={handleGoogleSignIn}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 py-3 border-2 border-gray-100 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all mb-6"
      >
        <Chrome className="w-5 h-5 text-blue-500" />
        Continue with Google
      </button>

      <div className="relative mb-8 text-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-100"></div>
        </div>
        <span className="relative px-4 bg-white text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">OR</span>
      </div>

      {!isLogin && (
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            type="button"
            onClick={() => setRole(UserRole.PATIENT)}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
              role === UserRole.PATIENT 
                ? 'border-blue-600 bg-blue-50 text-blue-700' 
                : 'border-gray-100 bg-gray-50 text-gray-400'
            }`}
          >
            <ShieldCheck className="w-6 h-6 mb-2" />
            <span className="text-sm font-semibold">Patient</span>
          </button>
          <button
            type="button"
            onClick={() => setRole(UserRole.DOCTOR)}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
              role === UserRole.DOCTOR 
                ? 'border-blue-600 bg-blue-50 text-blue-700' 
                : 'border-gray-100 bg-gray-50 text-gray-400'
            }`}
          >
            <Stethoscope className="w-6 h-6 mb-2" />
            <span className="text-sm font-semibold">Doctor</span>
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500 ml-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="John Doe"
              />
            </div>
          </div>
        )}

        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-500 ml-1">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="name@example.com"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-500 ml-1">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="••••••••"
            />
          </div>
        </div>

        {error && (
          <p className="text-red-500 text-[10px] leading-tight px-1">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-600/30 active:scale-95 transition-all disabled:opacity-50 mt-4"
        >
          {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-gray-500">
        {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
        <button
          type="button"
          onClick={() => setIsLogin(!isLogin)}
          className="text-blue-600 font-semibold hover:underline"
        >
          {isLogin ? 'Sign Up' : 'Log In'}
        </button>
      </div>
    </motion.div>
  );
}
