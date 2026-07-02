import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import logo from '../assets/logo.png';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [showSplash, setShowSplash] = useState(true);
  const [splashOpacity, setSplashOpacity] = useState('opacity-100');
  const [loginOpacity, setLoginOpacity] = useState('opacity-0');

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setSplashOpacity('opacity-0');
    }, 2000);

    const timer2 = setTimeout(() => {
      setShowSplash(false);
      setTimeout(() => setLoginOpacity('opacity-100'), 50);
    }, 2500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      navigate('/');
    }
  };

  if (showSplash) {
    return (
      <div className={`flex h-screen w-full items-center justify-center bg-background px-4 transition-opacity duration-500 ${splashOpacity}`}>
        <div className="flex flex-col items-center justify-center space-y-6 animate-pulse">
          <div className="w-32 h-32 rounded-3xl overflow-hidden shadow-[0_0_40px_rgba(59,130,246,0.5)] border border-white/20">
            <img src={logo} alt="TaskVault Logo" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            TaskVault
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen w-full items-center justify-center bg-background px-4 transition-opacity duration-700 ${loginOpacity}`}>
      <div className="glass-card w-full max-w-md p-8 space-y-6 shadow-[0_0_30px_rgba(0,0,0,0.3)]">
        <div className="flex flex-col items-center justify-center text-center space-y-3 mb-8">
          <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-[0_0_20px_rgba(59,130,246,0.4)] border border-white/10 mb-2">
             <img src={logo} alt="TaskVault Logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">TaskVault</h1>
            <p className="text-gray-400">Sign in to your account</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative group">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={20} />
            <input
              type="email"
              required
              className="glass-input w-full pl-10 pr-4 py-3 transition-all"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={20} />
            <input
              type="password"
              required
              className="glass-input w-full pl-10 pr-4 py-3 transition-all"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="glass-button w-full py-3 mt-6 text-lg font-semibold tracking-wide">
            Sign In
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6 pt-4 border-t border-white/10">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary hover:text-blue-400 hover:underline font-medium transition-colors">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
