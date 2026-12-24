import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, LogIn, ArrowLeft } from 'lucide-react';
import { getBrandingSettings, resolveAssetUrl } from '../../services/branding';
import { getApiBase } from '../../services/apiConfig';

export default function Login() {
  const navigate = useNavigate();
  const [branding, setBranding] = useState({});
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slowWait, setSlowWait] = useState(false);
  const [error, setError] = useState('');
  const [socialNotice, setSocialNotice] = useState('');

  useEffect(() => {
    let active = true;
    getBrandingSettings()
      .then((data) => active && setBranding(data || {}))
      .catch(() => {});
    const refresh = () =>
      getBrandingSettings()
        .then((data) => active && setBranding(data || {}))
        .catch(() => {});
    window.addEventListener('ytgi-branding-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('ytgi-branding-updated', refresh);
    };
  }, []);

  const logoUrl = resolveAssetUrl(branding['branding.logo_url']);
  const orgName = branding['org.name'] || 'YTGI';

  const handleSocial = (provider) => {
    setSocialNotice(
      `${provider} sign-in is not yet configured. Please use email and password, or contact the YTGI administrator to enable ${provider} OAuth.`
    );
    setTimeout(() => setSocialNotice(''), 6000);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setSlowWait(false);
    setLoading(true);

    const base = getApiBase();
    // Render's free tier can take ~50s to wake up after inactivity. Show a
    // progress hint and stop waiting after 90s instead of hanging indefinitely.
    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 90000);
    const slowTimer = setTimeout(() => setSlowWait(true), 8000);

    try {
      const res = await fetch(`${base}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });

      // A non-JSON body (proxy error page, gateway timeout, etc.) must not be
      // reported as a "network error" — read the text and surface it.
      const raw = await res.text();
      let data = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = { error: raw.slice(0, 300) || `Login failed (HTTP ${res.status})` };
      }

      if (!res.ok) {
        setError(data.error || data.message || `Login failed (HTTP ${res.status})`);
        setLoading(false);
        return;
      }

      localStorage.setItem('ytgi_access_token', data.accessToken);
      localStorage.setItem('ytgi_user', JSON.stringify(data.user));

      const roles = data.user?.roles || [];
      if (
        roles.includes('SUPER_ADMIN') ||
        roles.includes('SYSTEM_ADMIN') ||
        roles.includes('ADMIN')
      ) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      // Only genuine connection failures land here.
      if (err?.name === 'AbortError') {
        setError(
          'The backend took too long to respond (90s). The Render service may be asleep or down — please retry in a moment.'
        );
      } else {
        const hint = /^http:\/\//i.test(base)
          ? ' A deployed HTTPS site cannot call an http:// API — use an HTTPS backend URL.'
          : '';
        setError(
          `Cannot reach the server at ${base}/auth/login.${hint} ${err?.message || ''}`.trim()
        );
      }
    } finally {
      clearTimeout(abortTimer);
      clearTimeout(slowTimer);
      setSlowWait(false);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 to-blue-100 dark:from-slate-900 dark:to-slate-800 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Back to Home */}
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-sky-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>

        {/* Logo + Heading */}
        <div className="text-center mb-8">
          {logoUrl ? (
            <div className="relative w-24 h-24 mx-auto mb-5 rounded-3xl bg-white p-2.5 shadow-2xl shadow-sky-900/20 ring-1 ring-sky-200/80 flex items-center justify-center">
              <span className="absolute -inset-1.5 rounded-3xl bg-gradient-to-br from-sky-400/40 to-indigo-500/30 blur-lg -z-10" />
              <img src={logoUrl} alt={orgName} className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white font-bold text-3xl mx-auto mb-5 shadow-xl shadow-sky-500/25">
              Y
            </div>
          )}
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Welcome back</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Sign in to your {orgName} account</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-slate-700">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          {socialNotice && (
            <div className="mb-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800">
              <p className="text-sm text-amber-800 dark:text-amber-200">{socialNotice}</p>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <input type="checkbox" className="rounded" />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-sky-600 hover:text-sky-700 font-medium">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-sky-500 text-white py-3 rounded-lg font-semibold hover:bg-sky-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : <><LogIn className="w-5 h-5" /> Sign In</>}
            </button>
            {loading && slowWait && (
              <p className="text-xs text-center text-sky-700 dark:text-sky-300">
                First request may take up to a minute while the backend wakes up. Please keep this tab open.
              </p>
            )}
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-white dark:bg-slate-900 text-gray-500 dark:text-gray-400">
                Or continue with
              </span>
            </div>
          </div>

          {/* Social Sign-In */}
          <div className="space-y-2">
            {/* Google */}
            <button
              type="button"
              onClick={() => handleSocial('Google')}
              className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 py-2.5 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            {/* Facebook */}
            <button
              type="button"
              onClick={() => handleSocial('Facebook')}
              className="w-full flex items-center justify-center gap-3 bg-[#1877F2] text-white py-2.5 rounded-lg font-medium hover:bg-[#166fe5] transition"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Continue with Facebook
            </button>

            {/* Instagram — disabled, not a consumer OAuth provider */}
            <button
              type="button"
              disabled
              title="Instagram is not an authentication provider for consumer apps. Follow YTGI on Instagram instead."
              className="w-full flex items-center justify-center gap-3 bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-gray-500 py-2.5 rounded-lg font-medium cursor-not-allowed border border-gray-200 dark:border-slate-700"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              Continue with Instagram (unavailable)
            </button>
          </div>

          {/* Sign Up */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700 text-center text-sm text-gray-600 dark:text-gray-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-sky-600 font-semibold hover:text-sky-700">
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}