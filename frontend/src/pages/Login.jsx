import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Hotel, ShieldCheck } from 'lucide-react';
import api from '../services/api';

export default function Login({ onLoginSuccess, onBackHome }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '', remember: 'off' });
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setErrors({});
    try {
      await api.get('/sanctum/csrf-cookie');
      const { data } = await api.post('/api/login', form);
      api.setToken(data.token);
      if (data.needs_verification) {
        navigate(`/auth/otp?email=${encodeURIComponent(form.email)}`);
        return;
      }
      const account = data.user;
      onLoginSuccess?.({ name: account.name, email: account.email, space: account.role, role: account.role });
    } catch (error) {
      const status = error.response?.status;
      const responseErrors = error.response?.data?.errors || {};
      setErrors(responseErrors);
      const serverMessage = responseErrors.email?.[0] || error.response?.data?.message;
      const diagnostic = status === 419
        ? 'Your login session expired. Refresh the page and try again.'
        : status >= 500
          ? `Laravel returned HTTP ${status}. Check the backend terminal for the database or server error.`
          : status
            ? `Sign-in failed (HTTP ${status}). ${serverMessage || 'Check the email and password.'}`
            : 'Cannot reach the Laravel API. Check that the backend is running on port 8000 and try again.';
      setMessage(status === 419 || status >= 500 ? diagnostic : serverMessage || diagnostic);
    } finally {
      setSubmitting(false);
    }
  };

  const signInWithGoogle = () => window.location.assign(`${api.baseURL}/api/google/redirect`);
  const googleError = searchParams.get('google');

  return <main className="login-page login-reference">
    <button className="login-back" type="button" onClick={onBackHome || (() => navigate('/'))}><ArrowLeft size={15}/> Back to OUYY</button>
    <section className="reference-login-content">
      <form className="reference-login-card" onSubmit={submit}>
        <div className="reference-login-brand">
          <span className="reference-monogram"><Hotel size={18}/></span>
          <span><strong>OUYY</strong><small>AGADIR · HOTEL ACCESS</small></span>
        </div>
        <div className="reference-login-heading">
          <p className="login-eyebrow"><ShieldCheck size={13}/> SECURE SIGN IN</p>
          <h1>Welcome back</h1>
          <p>Sign in to continue to your OUYY workspace.</p>
        </div>

        {googleError && <p className="login-error" role="alert">{googleError === 'disabled' ? 'This account is disabled.' : googleError === 'no_email' ? 'Google did not provide an email address.' : 'Google sign-in could not be completed.'}</p>}
        {message && <p className="login-error" role="alert">{message}</p>}

        <label className="reference-login-label" htmlFor="login-email">Email address
          <input id="login-email" name="email" type="email" autoComplete="username" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="name@example.com" required/>
          {errors.email?.[0] && <small className="login-field-error">{errors.email[0]}</small>}
        </label>

        <label className="reference-login-label password-label" htmlFor="login-password">Password
          <span className="reference-password-field"><input id="login-password" name="password" type={visiblePassword ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Enter your password" required/><button type="button" aria-label={visiblePassword ? 'Hide password' : 'Show password'} onClick={() => setVisiblePassword((visible) => !visible)}>{visiblePassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></span>
          {errors.password?.[0] && <small className="login-field-error">{errors.password[0]}</small>}
        </label>

        <div className="reference-login-options"><label><input type="checkbox" checked={form.remember === 'on'} onChange={(event) => setForm({ ...form, remember: event.target.checked ? 'on' : 'off' })}/> Keep me signed in</label><Link to="/auth/reset">Forgot password?</Link></div>
        <button className="reference-login-submit" type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={16}/></button>
        <button className="reference-login-demo" type="button" onClick={signInWithGoogle}>Continue with Google</button>
        <p className="login-register-link">New to OUYY? <Link to="/auth/register">Create an account</Link></p>
        <p className="login-role-note">Your access space is set by your account: guest, reception or administration.</p>
      </form>
      <footer className="reference-login-footer">© 2026 OUYY <span>·</span> Agadir, Morocco</footer>
    </section>
  </main>;
}
