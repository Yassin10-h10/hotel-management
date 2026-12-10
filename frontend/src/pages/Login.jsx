import { useState } from 'react';
import { ArrowLeft, ArrowRight, ConciergeBell, Eye, EyeOff, ShieldCheck, UserRound } from 'lucide-react';

const spaces = [
  { id: 'client', label: 'Guest', note: 'Your stays & reservations', Icon: UserRound },
  { id: 'receptionist', label: 'Reception', note: 'Front desk workspace', Icon: ConciergeBell },
  { id: 'admin', label: 'Administration', note: 'Property management', Icon: ShieldCheck }
];

export default function Login({ onLoginSuccess, onBackHome }) {
  const [email, setEmail] = useState('camille@ouyy.com');
  const [password, setPassword] = useState('');
  const [space, setSpace] = useState('client');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const continueToSpace = (demo = false) => {
    if (!demo && (!email.trim() || !password.trim())) {
      setError('Enter your email address and password to continue.');
      return;
    }
    setError('');
    const demoUser = space === 'client'
      ? { name: 'Camille Laurent', email: 'camille@ouyy.com' }
      : space === 'admin'
        ? { name: 'Hotel Administrator', email: 'admin@ouyy.com' }
        : { name: 'Claire Moreau · Head Concierge', email: 'concierge@ouyy.com' };
    const userEmail = demo ? demoUser.email : email;
    const name = demo ? demoUser.name : userEmail.toLowerCase() === 'camille@ouyy.com' ? 'Camille Laurent' : userEmail.split('@')[0];
    onLoginSuccess({ name, email: userEmail, space, role: spaces.find((item) => item.id === space)?.label || 'Guest', remember });
  };

  return <main className="login-page login-reference">
    <button className="login-back" onClick={onBackHome}><ArrowLeft size={15}/> Back to the hotel</button>
    <section className="reference-login-content">
      <form className="reference-login-card" onSubmit={(event) => { event.preventDefault(); continueToSpace(); }}>
        <div className="reference-login-brand">
          <span className="reference-monogram">OY</span>
          <span><strong>OUYY</strong><small>Agadir · Private access</small></span>
        </div>
        <div className="reference-login-heading">
          <h1>Sign in</h1>
          <p>Choose your space and pick up where you left off.</p>
        </div>
        <div className="reference-space-picker" role="group" aria-label="Choose your space">
          {spaces.map(({ id, label }) => <button key={id} type="button" aria-pressed={space === id} onClick={() => { setSpace(id); setError(''); }} className={space === id ? 'selected' : ''}>{label}</button>)}
        </div>
        <p className="reference-space-note">{spaces.find((item) => item.id === space)?.note}</p>
        {error && <p className="login-error" role="alert">{error}</p>}
        <label className="reference-login-label">Email address
          <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com"/>
        </label>
        <label className="reference-login-label password-label">Password
          <span className="reference-password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password"/><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></span>
        </label>
        <div className="reference-login-options"><label><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)}/> Keep me signed in on this device</label><button type="button" onClick={() => setError('Please contact the front desk to reset your password.')}>Forgot password?</button></div>
        <button className="reference-login-submit" type="submit">Sign in <ArrowRight size={16}/></button>
        <button className="reference-login-demo" type="button" onClick={() => continueToSpace(true)}>Explore demo space</button>
      </form>
      <footer className="reference-login-footer">© 2026 OUYY <span>·</span> Privacy <span>·</span> Terms <span>·</span> Help</footer>
    </section>
  </main>;
}
