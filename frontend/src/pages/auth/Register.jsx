import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import AuthFrame from './AuthFrame';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [visible, setVisible] = useState({ password: false, confirmation: false });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: undefined }));
    setMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setMessage('');
    if (form.password !== form.password_confirmation) {
      setErrors({ password_confirmation: ['Passwords do not match.'] });
      return;
    }
    setSubmitting(true);
    try {
      await api.get('/sanctum/csrf-cookie');
      await api.post('/api/register', form);
      navigate(`/auth/otp?email=${encodeURIComponent(form.email.trim())}&created=1`, { replace: true });
    } catch (error) {
      setErrors(error.response?.data?.errors || {});
      setMessage(error.response?.data?.message || error.message || 'We could not create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame eyebrow={<><UserRound size={13} /> GUEST ACCOUNT</>} title="Create your account" description="Set up your guest profile to access your OUYY stays.">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {message && <p className="login-error" role="alert">{message}</p>}
        <label className="reference-login-label" htmlFor="register-name">Full name
          <input id="register-name" name="name" autoComplete="name" value={form.name} onChange={handleChange} placeholder="Your full name" maxLength={60} required />
          {errors.name?.[0] && <small className="login-field-error">{errors.name[0]}</small>}
        </label>
        <label className="reference-login-label" htmlFor="register-email">Email address
          <input id="register-email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="name@example.com" required />
          {errors.email?.[0] && <small className="login-field-error">{errors.email[0]}</small>}
        </label>
        <label className="reference-login-label" htmlFor="register-password">Password
          <span className="reference-password-field"><input id="register-password" name="password" type={visible.password ? 'text' : 'password'} autoComplete="new-password" minLength={8} value={form.password} onChange={handleChange} placeholder="At least 8 characters" required /><button type="button" aria-label={visible.password ? 'Hide password' : 'Show password'} onClick={() => setVisible((current) => ({ ...current, password: !current.password }))}>{visible.password ? <EyeOff size={16} /> : <Eye size={16} />}</button></span>
          {errors.password?.[0] && <small className="login-field-error">{errors.password[0]}</small>}
        </label>
        <label className="reference-login-label" htmlFor="register-confirmation">Confirm password
          <span className="reference-password-field"><input id="register-confirmation" name="password_confirmation" type={visible.confirmation ? 'text' : 'password'} autoComplete="new-password" value={form.password_confirmation} onChange={handleChange} placeholder="Enter your password again" required /><button type="button" aria-label={visible.confirmation ? 'Hide confirmation' : 'Show confirmation'} onClick={() => setVisible((current) => ({ ...current, confirmation: !current.confirmation }))}>{visible.confirmation ? <EyeOff size={16} /> : <Eye size={16} />}</button></span>
          {errors.password_confirmation?.[0] && <small className="login-field-error">{errors.password_confirmation[0]}</small>}
        </label>
        <button className="reference-login-submit" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'} <ArrowRight size={16} /></button>
        <p className="login-register-link">Already have an account? <Link to="/auth/login">Sign in</Link></p>
      </form>
    </AuthFrame>
  );
}
