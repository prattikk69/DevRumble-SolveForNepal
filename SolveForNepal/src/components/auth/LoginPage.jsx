import React, { useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { useApp } from '../../context/AppContext';
import { MapPin, ShieldAlert, CheckCircle2 } from 'lucide-react';

export const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('citizen'); // 'citizen' or 'admin'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setPortal } = useApp();

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        // Fetch role from firestore (optional here, AppContext handles it mostly)
        try {
          const userDoc = await getDoc(doc(db, 'users', userCred.user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            if (userData.role === 'admin') {
              setPortal('admin');
              window.location.hash = '#/admin/overview';
            } else {
              setPortal('citizen');
              window.location.hash = '#/';
            }
          } else {
            setPortal('citizen');
            window.location.hash = '#/';
          }
        } catch (dbError) {
          console.error("Firestore getDoc error:", dbError);
          setPortal('citizen');
          window.location.hash = '#/';
        }
      } else {
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCred.user, { displayName: name });
        // Save user to firestore
        try {
          await setDoc(doc(db, 'users', userCred.user.uid), {
            name,
            email,
            role,
            createdAt: new Date().toISOString()
          });
        } catch (dbError) {
          console.error("Firestore setDoc error:", dbError);
        }
        
        if (role === 'admin') {
          setPortal('admin');
          window.location.hash = '#/admin/overview';
        } else {
          setPortal('citizen');
          window.location.hash = '#/';
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-100 flex font-sans overflow-hidden">
      {/* Left Aside (Visible on md+ screens) */}
      <aside className="hidden md:flex md:w-[400px] lg:w-[500px] bg-indigo-900 p-12 text-white flex-col justify-between relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-bl-full"></div>
        <div className="z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-indigo-900 font-bold text-xl">S</div>
            <h1 className="text-2xl font-bold tracking-tight">SolveForNepal</h1>
          </div>
          <h2 className="text-4xl font-light leading-tight mb-6">Empowering <span className="font-semibold">Communities</span> Through Technology</h2>
          <p className="text-indigo-200 text-lg leading-relaxed mb-8">A unified portal for disaster relief, resource management, and localized growth initiatives. Powered by high-reliability cloud architecture.</p>
          <div className="flex items-center gap-4 text-sm bg-indigo-800/50 p-4 rounded-xl border border-indigo-700">
            <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
            <span className="text-indigo-100 font-mono">Firebase Security: Active</span>
          </div>
        </div>
        <div className="text-indigo-300 text-xs border-t border-indigo-800 pt-6">
          &copy; {new Date().getFullYear()} SolveForNepal Initiative. DevRumble Edition.
        </div>
      </aside>

      {/* Right Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-12 overflow-y-auto">
        <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden shrink-0 my-auto">
          
          {/* Header */}
          <div className="bg-slate-50 border-b border-slate-100 p-8">
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              {isLogin ? 'Welcome Back' : 'Create an Account'}
            </h3>
            <p className="text-slate-500 text-sm">
              {isLogin ? 'Please select your access level to proceed to the dashboard.' : 'Enter your details to register a new account.'}
            </p>
          </div>
          
          <div className="p-8">
            {/* Role Selectors */}
            <div className="flex gap-4 mb-8">
              <button 
                type="button"
                onClick={() => setRole('citizen')}
                className={`flex-1 flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                  role === 'citizen' 
                    ? 'border-indigo-600 bg-indigo-50' 
                    : 'border-transparent bg-slate-50 hover:bg-slate-100 group'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  role === 'citizen' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600 group-hover:bg-slate-300'
                }`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                </div>
                <span className={`font-semibold ${role === 'citizen' ? 'text-indigo-900' : 'text-slate-600'}`}>
                  Client Portal
                </span>
              </button>
              
              <button 
                type="button"
                onClick={() => setRole('admin')}
                className={`flex-1 flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                  role === 'admin' 
                    ? 'border-indigo-600 bg-indigo-50' 
                    : 'border-transparent bg-slate-50 hover:bg-slate-100 group'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  role === 'admin' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600 group-hover:bg-slate-300'
                }`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                </div>
                <span className={`font-semibold ${role === 'admin' ? 'text-indigo-900' : 'text-slate-600'}`}>
                  Admin Panel
                </span>
              </button>
            </div>

            {/* Auth Form */}
            <form onSubmit={handleAuth} className="space-y-5">
              {!isLogin && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    required
                  />
                </div>
              )}
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organization.np"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  required
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-xl text-sm font-medium">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between py-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                  <span className="text-sm text-slate-600">Keep me signed in</span>
                </label>
                <a href="#" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">Forgot password?</a>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className={`w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-black transition-colors shadow-lg shadow-slate-200 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {loading ? 'Please wait...' : (isLogin ? 'Sign In to SolveForNepal' : 'Create Account')}
              </button>
            </form>

            <div className="relative py-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-400 font-semibold tracking-wider">Secure Authentication</span>
              </div>
            </div>

            <div className="flex justify-center text-sm text-slate-500 gap-1">
              {isLogin ? 'New to the platform?' : 'Already have an account?'}
              <button 
                type="button" 
                onClick={() => setIsLogin(!isLogin)} 
                className="text-indigo-600 font-bold hover:underline focus:outline-none"
              >
                {isLogin ? 'Create account' : 'Sign in'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
