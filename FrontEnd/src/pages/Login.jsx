import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';


const Login = () => {
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [step, setStep] = useState('email'); // 'email' or 'otp'
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentEmail, setSentEmail] = useState('');
  const { otpLogin } = useAuth();
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!name || !username || !password) {
          throw new Error('Please fill all fields');
        }
        await authAPI.signup({ name, email, password, username });
      } else {
        if (!password) {
          throw new Error('Please enter password');
        }
        await authAPI.login({ email, password });
      }
      setSentEmail(email);
      setStep('otp');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        await authAPI.verifySignupOtp({ email, otp });
        setMode('login');
        setStep('email');
        setOtp('');
        setPassword('');
        setError('Account verified! Please login.');
        return;
      }
      const user = await otpLogin(email, otp);
      if (user.role === 'admin') {
        navigate('/dashboard');
      } else {
        navigate('/orders');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isValidEmail = (email) => /^[\w\.-]+@[\w\.-]+\.[a-zA-Z]{2,}$/.test(email);

  const resendOtp = async () => {
    setError('');
    setStep('email');
    setOtp('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-5 relative overflow-hidden">
      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl p-10 rounded-3xl shadow-2xl border border-white/20 hover:-translate-y-1 hover:shadow-3xl transition-all duration-300 rounded-3xl">
        <div className="text-center mb-8">
          <h1 className="text-6xl font-black bg-gradient-to-r from-cafe-gold-500 via-cafe-gold-600 to-cafe-gold-700 bg-clip-text text-transparent mb-2 leading-tight [before:content-☕ before:mr-2 before:text-5xl before:inline-block]">Rakshi Cafe</h1>
          <p className="text-gray-500 text-lg font-medium mb-8">Cafe Management System</p>
          <div className="[mode-toggle]:relative [mode-toggle]:mb-8 [mode-toggle]:bg-white/80 [mode-toggle]:rounded-2xl [mode-toggle]:overflow-hidden [mode-toggle]:shadow-2xl [mode-toggle]:backdrop-blur-2xl [mode-toggle]:border [mode-toggle]:border-white/20">
            <button
              className={`flex-1 p-4 border-none bg-transparent text-lg font-semibold cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] text-gray-600 hover:bg-blue-50/50 hover:text-gray-700 relative z-10 toggle-login ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setStep('email');
                setError('');
                setOtp('');
              }}
            >
              Login
            </button>
            <button
              className={`flex-1 p-4 border-none bg-transparent text-lg font-semibold cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] text-gray-600 hover:bg-blue-50/50 hover:text-gray-700 relative z-10 toggle-signup ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => {
                setMode('signup');
                setStep('email');
                setError('');
                setOtp('');
              }}
            >
              Signup
            </button>
            <div className="[mode-toggle]:after:absolute [mode-toggle]:after:top-1 [mode-toggle]:after:bottom-1 [mode-toggle]:after:left-1 [mode-toggle]:after:w-[calc(50%-0.25rem)] [mode-toggle]:after:bg-gradient-to-r [mode-toggle]:after:from-cafe-gold-500 [mode-toggle]:after:to-cafe-gold-600 [mode-toggle]:after:rounded-xl [mode-toggle]:after:transition-transform [mode-toggle]:after:duration-400 [mode-toggle]:after:ease-[cubic-bezier(0.4,0,0.2,1)] [mode-toggle]:after:z-0 after:content-[''] after:top-1 after:bottom-1 after:left-1 after:w-[calc(50%-0.25rem)] after:bg-gradient-to-r after:from-cafe-gold-500 after:to-cafe-gold-600 after:rounded-xl after:transition-transform after:duration-400 after:ease-[cubic-bezier(0.4,0,0.2,1)] after:z-0"></div>
          </div>
        </div>

        {error && (
          <div className="bg-gradient-to-r from-red-100 to-pink-100 text-red-700 p-3 rounded-2xl mb-5 text-sm border-l-4 border-red-400 animate-shake">
            {error}
          </div>
        )}

        {step === 'email' && (
          <form onSubmit={handleSendOtp} className="[&>div]:relative [&>div]:mb-7">
            {mode === 'signup' && (
              <>
                <div className="[&>label]:absolute [&>label]:top-5 [&>label]:left-5 [&>label]:text-gray-400 [&>label]:font-medium [&>label]:text-sm [&>label]:pointer-events-none [&>label]:transition-all [&>label]:duration-300 [&>label]:bg-transparent">
                  <label htmlFor="name">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Enter your full name"
                    className="w-full p-5 border-2 border-gray-200 rounded-2xl text-lg transition-all duration-300 ease-in-out bg-gray-50/50 backdrop-blur-sm [&:focus]:border-cafe-gold-500 [&:focus]:shadow-[0_0_0_4px_rgba(212,165,116,0.15)] [&:focus]:bg-white [&:focus]:-translate-y-0.5 [&:valid]~label [&:focus]~label:top-0 [&:focus]~label:left-4 [&:focus]~label:text-xs [&:focus]~label:text-cafe-gold-500 [&:focus]~label:bg-white/90 [&:focus]~label:px-2 [&:valid]~label:top-0 [&:valid]~label:left-4 [&:valid]~label:text-xs [&:valid]~label:text-cafe-gold-500 [&:valid]~label:bg-white/90 [&:valid]~label:px-2"
                  />
                </div>
                <div className="[&>label]:absolute [&>label]:top-5 [&>label]:left-5 [&>label]:text-gray-400 [&>label]:font-medium [&>label]:text-sm [&>label]:pointer-events-none [&>label]:transition-all [&>label]:duration-300 [&>label]:bg-transparent">
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="Enter username"
                    className="w-full p-5 border-2 border-gray-200 rounded-2xl text-lg transition-all duration-300 ease-in-out bg-gray-50/50 backdrop-blur-sm [&:focus]:border-cafe-gold-500 [&:focus]:shadow-[0_0_0_4px_rgba(212,165,116,0.15)] [&:focus]:bg-white [&:focus]:-translate-y-0.5 [&:valid]~label [&:focus]~label:top-0 [&:focus]~label:left-4 [&:focus]~label:text-xs [&:focus]~label:text-cafe-gold-500 [&:focus]~label:bg-white/90 [&:focus]~label:px-2 [&:valid]~label:top-0 [&:valid]~label:left-4 [&:valid]~label:text-xs [&:valid]~label:text-cafe-gold-500 [&:valid]~label:bg-white/90 [&:valid]~label:px-2"
                  />
                </div>
              </>
            )}
            <div className="[&>label]:absolute [&>label]:top-5 [&>label]:left-5 [&>label]:text-gray-400 [&>label]:font-medium [&>label]:text-sm [&>label]:pointer-events-none [&>label]:transition-all [&>label]:duration-300 [&>label]:bg-transparent">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
                className="w-full p-5 border-2 border-gray-200 rounded-2xl text-lg transition-all duration-300 ease-in-out bg-gray-50/50 backdrop-blur-sm [&:focus]:border-cafe-gold-500 [&:focus]:shadow-[0_0_0_4px_rgba(212,165,116,0.15)] [&:focus]:bg-white [&:focus]:-translate-y-0.5 [&:valid]~label [&:focus]~label:top-0 [&:focus]~label:left-4 [&:focus]~label:text-xs [&:focus]~label:text-cafe-gold-500 [&:focus]~label:bg-white/90 [&:focus]~label:px-2 [&:valid]~label:top-0 [&:valid]~label:left-4 [&:valid]~label:text-xs [&:valid]~label:text-cafe-gold-500 [&:valid]~label:bg-white/90 [&:valid]~label:px-2"
              />
            </div>
            <div className="[&>label]:absolute [&>label]:top-5 [&>label]:left-5 [&>label]:text-gray-400 [&>label]:font-medium [&>label]:text-sm [&>label]:pointer-events-none [&>label]:transition-all [&>label]:duration-300 [&>label]:bg-transparent">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength="6"
                placeholder="Enter password (min 6 chars)"
                className="w-full p-5 border-2 border-gray-200 rounded-2xl text-lg transition-all duration-300 ease-in-out bg-gray-50/50 backdrop-blur-sm [&:focus]:border-cafe-gold-500 [&:focus]:shadow-[0_0_0_4px_rgba(212,165,116,0.15)] [&:focus]:bg-white [&:focus]:-translate-y-0.5 [&:valid]~label [&:focus]~label:top-0 [&:focus]~label:left-4 [&:focus]~label:text-xs [&:focus]~label:text-cafe-gold-500 [&:focus]~label:bg-white/90 [&:focus]~label:px-2 [&:valid]~label:top-0 [&:valid]~label:left-4 [&:valid]~label:text-xs [&:valid]~label:text-cafe-gold-500 [&:valid]~label:bg-white/90 [&:valid]~label:px-2"
              />
            </div>
            <button type="submit" disabled={loading || !isValidEmail(email)} className="[login-btn]:w-full [login-btn]:p-4 [login-btn]:border-none [login-btn]:rounded-2xl [login-btn]:text-xl [login-btn]:font-semibold [login-btn]:cursor-pointer [login-btn]:transition-all [login-btn]:duration-300 [login-btn]:ease-[cubic-bezier(0.4,0,0.2,1)] [login-btn]:mb-3 bg-gradient-to-r from-cafe-gold-500 via-cafe-gold-600 to-cafe-gold-700 text-white shadow-xl hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-cafe-gold-500/50 relative overflow-hidden before:absolute before:inset-0 before:-left-full before:w-full before:h-full before:bg-gradient-to-r before:from-transparent before:via-white/30 before:to-transparent before:transition-all before:duration-700 hover:before:left-full">
              {loading ? 'Sending...' : mode === 'signup' ? 'Signup & Send OTP' : 'Send OTP'}
            </button>
          </form>
        )}

        {step === 'otp' && (
          <div className="[&>div]:[&>label]:block [&>div]:mb-7">
            <div className="[&>label]:block [&>label]:mb-2 [&>label]:text-gray-700 [&>label]:font-semibold [&>label]:text-sm">
              <label>Sent to</label>
              <input
                type="email"
                value={sentEmail}
                readOnly
                className="[readonly-email]:bg-gray-100/80 [readonly-email]:text-gray-500 [readonly-email]:cursor-not-allowed w-full p-5 border-2 border-gray-200 rounded-2xl text-lg bg-gray-50/50"
              />
            </div>
            <div className="[&>label]:block [&>label]:mb-2 [&>label]:text-gray-700 [&>label]:font-semibold [&>label]:text-sm">
              <label htmlFor="otp">Enter 6-digit OTP</label>
              <input
                type="text"
                id="otp"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                maxLength="6"
                required
                placeholder="123456"
                className="tracking-[0.3em] font-mono text-2xl text-center font-bold uppercase bg-gradient-to-r from-gray-50 to-gray-100 w-full p-5 border-2 border-gray-200 rounded-2xl text-lg"

              />
              <p className="[otp-help]:text-sm [otp-help]:text-gray-500 [otp-help]:mt-2 [otp-help]:text-center">
                Check your email. Expires in 5 minutes. <button type="button" onClick={resendOtp} className="[resend-btn]:bg-none [resend-btn]:border-none [resend-btn]:text-blue-500 [resend-btn]:underline [resend-btn]:cursor-pointer [resend-btn]:text-sm hover:text-blue-600">Resend</button>
              </p>
            </div>
            <div className="[form-actions]:flex [form-actions]:gap-3">
              <button
                type="button"
                className="[back-btn]:flex-1 [back-btn]:p-4 [back-btn]:border-none [back-btn]:rounded-2xl [back-btn]:text-lg [back-btn]:font-semibold [back-btn]:cursor-pointer [back-btn]:transition-all [back-btn]:duration-300 bg-gray-600 text-white hover:bg-gray-700 mr-3"
                onClick={() => setStep('email')}
              >
                Back
              </button>
              <button type="button" disabled={loading || otp.length !== 6} onClick={handleVerifyOtp} className="[login-btn]:flex-1 [login-btn]:p-4 [login-btn]:border-none [login-btn]:rounded-2xl [login-btn]:text-lg [login-btn]:font-semibold [login-btn]:cursor-pointer [login-btn]:transition-all [login-btn]:duration-300 bg-gradient-to-r from-cafe-gold-500 via-cafe-gold-600 to-cafe-gold-700 text-white shadow-xl hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-cafe-gold-500/50 relative overflow-hidden before:absolute before:inset-0 before:-left-full before:w-full before:h-full before:bg-gradient-to-r before:from-transparent before:via-white/30 before:to-transparent before:transition-all before:duration-700 hover:before:left-full [&:disabled]:opacity-60 [&:disabled]:cursor-not-allowed [&:disabled]:!transform-none">
                {loading ? 'Verifying...' : 'Verify & Login'}
              </button>
            </div>
          </div>
        )}

        <div className="[login-footer]:mt-8 [login-footer]:pt-6 [login-footer]:border-t [login-footer]:border-gray-200 [login-footer]:text-center">
          <p className="[login-footer_p]:text-gray-500 [login-footer_p]:text-xs [login-footer_p]:leading-relaxed [login-footer_p]:mb-2">Note: Configure SMTP in BackEnd/.env for real emails. Demo mode shows backend responses.</p>
          <p className="[login-footer_p]:text-gray-500 [login-footer_p]:text-xs [login-footer_p]:leading-relaxed">Admin can register staff after login via /users.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
