import { useState } from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import AuthFrame from './AuthFrame';

export default function Reset() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);
    try {
      await api.get('/sanctum/csrf-cookie');
      const response = await api.post('/api/reset-password', { email });
      setMessage(response.data.message || 'If the account exists, reset instructions are on the way.');
    } catch (failure) {
      setError(failure.response?.data?.errors?.email?.[0] || failure.response?.data?.message || 'We could not send reset instructions. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame eyebrow={<><Mail size={13} /> ACCOUNT RECOVERY</>} title="Reset your password" description="Enter the email linked to your OUYY account and we’ll send reset instructions.">
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="reference-login-label" htmlFor="reset-email">Email address
          <input id="reset-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" required />
        </label>
        {error && <p className="login-error" role="alert">{error}</p>}
        {message && <p className="auth-notice" role="status">{message}</p>}
        <button className="reference-login-submit" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send reset link'} <ArrowRight size={16} /></button>
        <p className="login-register-link"><Link to="/auth/login">Return to sign in</Link></p>
      </form>
    </AuthFrame>
  );
}
