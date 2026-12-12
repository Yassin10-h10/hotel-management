import { ArrowLeft, Hotel } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function AuthFrame({ eyebrow, title, description, children, wide = false }) {
  const navigate = useNavigate();

  return (
    <main className="login-page login-reference auth-page">
      <button className="login-back" type="button" onClick={() => navigate('/auth/login')}>
        <ArrowLeft size={15} /> Back to sign in
      </button>
      <section className={`reference-login-content auth-content ${wide ? 'auth-content-wide' : ''}`}>
        <div className="reference-login-card auth-card">
          <Link className="reference-login-brand auth-brand" to="/" aria-label="OUYY home">
            <span className="reference-monogram"><Hotel size={18} /></span>
            <span><strong>OUYY</strong><small>AGADIR · HOTEL ACCESS</small></span>
          </Link>
          <div className="reference-login-heading">
            <p className="login-eyebrow auth-eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          {children}
        </div>
        <footer className="reference-login-footer">© 2026 OUYY <span>·</span> Agadir, Morocco</footer>
      </section>
    </main>
  );
}
