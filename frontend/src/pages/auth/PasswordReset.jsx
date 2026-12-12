import { useState } from 'react';
import { ArrowRight, KeyRound } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import AuthFrame from './AuthFrame';

export default function PasswordReset() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: searchParams.get('email') || '', password: '', password_confirmation: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setMessage('');
    setSubmitting(true);
    try {
      await api.get('/sanctum/csrf-cookie');
      const response = await api.post('/api/reset-password/confirm', { ...form, token });
      setMessage(response.data.message || 'Password updated. You can sign in now.');
      window.setTimeout(() => navigate('/auth/login', { replace: true }), 1400);
    } catch (error) {
      setErrors(error.response?.data?.errors || {});
      setMessage(error.response?.data?.message || 'We could not reset your password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame eyebrow={<><KeyRound size={13} /> SECURE ACCOUNT RECOVERY</>} title="Choose a new password" description="Create a new password for your OUYY account.">
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="reference-login-label" htmlFor="new-password-email">Email address
          <input id="new-password-email" name="email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          {errors.email?.[0] && <small className="login-field-error">{errors.email[0]}</small>}
        </label>
        <label className="reference-login-label" htmlFor="new-password">New password
          <input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          {errors.password?.[0] && <small className="login-field-error">{errors.password[0]}</small>}
        </label>
        <label className="reference-login-label" htmlFor="confirm-new-password">Confirm new password
          <input id="confirm-new-password" name="password_confirmation" type="password" autoComplete="new-password" value={form.password_confirmation} onChange={(event) => setForm({ ...form, password_confirmation: event.target.value })} required />
          {errors.password_confirmation?.[0] && <small className="login-field-error">{errors.password_confirmation[0]}</small>}
        </label>
        {errors.token?.[0] && <p className="login-error" role="alert">{errors.token[0]}</p>}
        {message && <p className={errors.token ? 'login-error' : 'auth-notice'} role="status">{message}</p>}
        <button className="reference-login-submit" type="submit" disabled={submitting}>{submitting ? 'Updating password…' : 'Update password'} <ArrowRight size={16} /></button>
        <p className="login-register-link"><Link to="/auth/login">Return to sign in</Link></p>
      </form>
    </AuthFrame>
  );
}
