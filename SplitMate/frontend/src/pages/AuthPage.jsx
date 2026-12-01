import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { Toast } from '../components/UI.jsx';
import { Wallet, LoaderCircle, Eye, EyeOff } from 'lucide-react';
const pageStyles = `
.auth-brand {
display: flex;
align-items: center;
gap: 10px;
font: 800 22px Manrope,sans-serif;
letter-spacing: -.8px;
}
.auth-brand>span:last-child>span {
color: #36c4c0;
}
.auth-screen {
min-height: 100vh;
display: flex;
flex-direction: column;
align-items: center;
justify-content: center;
padding: 30px 16px;
background: radial-gradient(ellipse at top left,#d9f2ef 0%,transparent 42%),#f4f8f8;
}
.auth-brand {
margin-bottom: 22px;
color: #0b3444;
}
.auth-card {
width: min(450px,100%);
border: 1px solid #e0eaec;
border-radius: 19px;
padding: 34px;
background: #fff;
box-shadow: 0 18px 55px #092f3e0d;
}
.auth-copy {
text-align: center;
margin-bottom: 25px;
}
.auth-copy h1 {
font: 800 26px Manrope;
letter-spacing: -.8px;
margin: 10px 0 7px;
color: #092f3e;
}
.auth-copy p {
font-size: 12px;
color: #7a8b93;
margin: 0;
}
.auth-card .stack-form {
gap: 16px;
}
.auth-switch {
text-align: center;
font-size: 12px;
color: #71858e;
margin: 21px 0 0;
}
.text-button {
border: 0;
background: transparent;
color: #087f8c;
font-weight: 700;
padding: 0;
}
.auth-foot {
border-top: 1px solid #eef2f3;
margin-top: 24px;
padding-top: 16px;
text-align: center;
font-size: 10px;
color: #8b9aa0;
}
@media (max-width:460px) {
.auth-card {
padding: 25px 21px;
}
}
.password-input-wrap {
position: relative;
display: flex;
align-items: center;
width: 100%;
}
.password-input-wrap input {
width: 100%;
padding-right: 45px;
box-sizing: border-box;
}
.password-toggle {
position: absolute;
right: 12px;
top: 50%;
transform: translateY(-50%);
display: flex;
align-items: center;
justify-content: center;
padding: 4px;
border: none;
background: transparent;
color: #728590;
cursor: pointer;
z-index: 2;
}
.password-toggle:hover {
color: #087f8c;
}
.password-toggle:focus-visible {
outline: 2px solid #087f8c;
outline-offset: 2px;
border-radius: 4px;
}
`;
export default function AuthPage({ mode }) {
  const app = useApp();
  const page = mode;
  const { auth, setAuth, busy, setPage } = app;
  const submitAuth = (event) => app.submitAuth(event, mode);
  const [showPassword, setShowPassword] = useState(false);
  return <>
    <div className="auth-screen">
  <style>{pageStyles}</style>
  <div className="auth-brand">
    <span className="brand-mark">
      <Wallet />
    </span>
    <span>
      Split<span>Mate</span>
    </span>
  </div>

  <section className="auth-card">
    <div className="auth-copy">
      <span className="eyebrow">
        SPLIT EXPENSES. NOT FRIENDSHIPS.
      </span>

      <h1>
        {page === 'register' ? 'Create your account' : 'Welcome back'}
      </h1>

      <p>
        {page === 'register' ? 'Start sharing group costs with less hassle.' : 'Sign in to see your groups and settle up.'}
      </p>
    </div>

    <form onSubmit={submitAuth} className="stack-form">
      {page === 'register' && <label>
        Full name
        <input required minLength="2" maxLength="100" autoComplete="name" value={auth.fullName} onChange={e => setAuth({
            ...auth,
            fullName: e.target.value
          })} placeholder="Your full name" />
        </label>}

        <label>
          Email address
          <input required type="email" autoComplete="email" value={auth.email} onChange={e => setAuth({
            ...auth,
            email: e.target.value
          })} placeholder="you@example.com" />
          </label>

          <label>
            Password

            <div className="password-input-wrap">
              <input required type={showPassword ? 'text' : 'password'} minLength="8" autoComplete={page === 'register' ? 'new-password' : 'current-password'} value={auth.password} onChange={e => setAuth({
              ...auth,
              password: e.target.value
            })} placeholder={page === 'register' ? 'At least 8 characters' : 'Enter your password'} />

                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} title={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            <button className="btn primary full" disabled={busy}>
              {busy && <LoaderCircle className="spin" size={17} />}
              {page === 'register' ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <p className="auth-switch">
            {page === 'register' ? 'Already have an account?' : 'New to SplitMate?'}

            {' '}

            <button type="button" className="text-button" onClick={() => {
          setAuth({
            fullName: '',
            email: '',
            password: ''
          });
          setShowPassword(false);
          setPage(page === 'register' ? 'login' : 'register');
        }}>
              {page === 'register' ? 'Sign in' : 'Create an account'}
            </button>
          </p>

          <div className="auth-foot">
            Your group expenses, organized in one place.
          </div>
        </section>
      </div>
    {app.notice && <Toast notice={app.notice} />}
  </>;
}
