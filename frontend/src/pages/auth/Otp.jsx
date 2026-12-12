import { useRef, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import AuthFrame from './AuthFrame';

export default function Otp() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const inputsRef = useRef([]);
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleDigitChange = (index, raw) => {
    const chars = raw.replace(/\D/g, '').split('');
    if (chars.length > 1) {
      const next = [...digits];
      chars.slice(0, 6 - index).forEach((char, offset) => { next[index + offset] = char; });
      setDigits(next);
      inputsRef.current[Math.min(index + chars.length, 5)]?.focus();
      return;
    }
    const next = [...digits];
    next[index] = chars[0] || '';
    setDigits(next);
    if (chars[0] && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handlePaste = (event) => {
    const chars = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split('');
    if (!chars.length) return;
    event.preventDefault();
    setDigits(Array.from({ length: 6 }, (_, index) => chars[index] || ''));
    inputsRef.current[Math.min(chars.length, 5)]?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      await api.get('/sanctum/csrf-cookie');
      const response = await api.post('/api/verify-email', { email: email.trim(), otp: digits.join('') });
      setMessage(response.data.message || 'Your email is verified. You can sign in.');
      window.setTimeout(() => navigate('/auth/login', { replace: true }), 1400);
    } catch (failure) {
      setError(failure.response?.data?.errors?.otp?.[0] || failure.response?.data?.errors?.email?.[0] || failure.response?.data?.message || 'Verification failed. Check the code and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame eyebrow={<><KeyRound size={13} /> EMAIL VERIFICATION</>} title="Check your inbox" description="Enter the six-digit code we sent to your email address.">
      <form className="auth-form" onSubmit={handleSubmit}>
        {searchParams.get('created') === '1' && <p className="auth-notice" role="status">Your account is ready. Verify your email to continue.</p>}
        <label className="reference-login-label" htmlFor="otp-email">Email address
          <input id="otp-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" required />
        </label>
        <div className="auth-otp-label">Verification code</div>
        <div className="auth-otp-inputs" onPaste={handlePaste}>
          {digits.map((digit, index) => (
            <input key={index} ref={(element) => { inputsRef.current[index] = element; }} type="text" inputMode="numeric" autoComplete={index === 0 ? 'one-time-code' : 'off'} aria-label={`Digit ${index + 1}`} value={digit} onChange={(event) => handleDigitChange(index, event.target.value)} onKeyDown={(event) => { if (event.key === 'Backspace' && !digit && index > 0) inputsRef.current[index - 1]?.focus(); }} />
          ))}
        </div>
        {error && <p className="login-error" role="alert">{error}</p>}
        {message && <p className="auth-notice" role="status">{message}</p>}
        <button className="reference-login-submit" type="submit" disabled={submitting || !email.trim() || digits.some((digit) => !digit)}>{submitting ? 'Verifying…' : 'Verify email'}</button>
        <p className="login-register-link">Already verified? <Link to="/auth/login">Sign in</Link></p>
      </form>
    </AuthFrame>
  );
}
