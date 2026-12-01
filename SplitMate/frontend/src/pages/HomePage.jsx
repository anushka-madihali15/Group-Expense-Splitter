
import { Link } from 'react-router-dom';
import {
  Wallet,
  Users,
  Receipt,
  HandCoins,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Mail,
  Sparkles,
  CircleCheck,
  TrendingUp,
} from 'lucide-react';

const pageStyles = `
.home-page {
  min-height: 100vh;
  overflow: hidden;
  color: #183646;
  background: #f5f9f9;
  font-family: 'DM Sans', sans-serif;
}

.home-nav {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  min-height: 78px;
  padding: 14px 7%;
  background: rgba(255,255,255,.94);
  border-bottom: 1px solid #e4eeee;
}

.home-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  color: #092f3e;
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -1px;
  text-decoration: none;
}

.home-brand strong {
  color: #12a6a7;
}

.home-brand-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 15px;
  color: white;
  background: linear-gradient(145deg, #12a6a7, #087684);
  box-shadow: 0 7px 18px rgba(8,127,140,.2);
}

.home-nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.home-link {
  padding: 12px 16px;
  border-radius: 11px;
  color: #183646;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
  transition: background .2s ease;
}

.home-link:hover {
  background: #e9f6f5;
}

.home-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 13px 20px;
  border: 1px solid #087f8c;
  border-radius: 12px;
  background: linear-gradient(135deg, #0b939b, #087684);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 7px 17px rgba(8,127,140,.16);
  transition: transform .2s ease, box-shadow .2s ease;
}

.home-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 11px 24px rgba(8,127,140,.23);
}

.home-button.secondary {
  background: #fff;
  color: #087f8c;
  box-shadow: none;
}

.home-button.secondary:hover {
  background: #eaf7f6;
  box-shadow: none;
}

.home-hero {
  position: relative;
  isolation: isolate;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 475px;
  padding: 76px 7% 80px;
  text-align: center;
  background:
    radial-gradient(ellipse at 5% 10%, rgba(92,210,198,.17), transparent 34%),
    radial-gradient(ellipse at 95% 85%, rgba(40,171,185,.14), transparent 35%),
    linear-gradient(135deg, #f4fbfa 0%, #ffffff 52%, #eef9f8 100%);
}

.home-hero::before,
.home-hero::after {
  position: absolute;
  z-index: -1;
  content: '';
  border: 1px solid rgba(16,165,168,.13);
  border-radius: 50%;
  pointer-events: none;
}

.home-hero::before {
  top: 38px;
  left: -90px;
  width: 270px;
  height: 270px;
  box-shadow:
    0 0 0 30px rgba(16,165,168,.025),
    0 0 0 60px rgba(16,165,168,.02);
}

.home-hero::after {
  right: -65px;
  bottom: -100px;
  width: 320px;
  height: 320px;
  box-shadow:
    0 0 0 30px rgba(16,165,168,.025),
    0 0 0 60px rgba(16,165,168,.02);
}

.home-hero-content {
  width: 100%;
  max-width: 800px;
  animation: home-appear .6s ease both;
}

@keyframes home-appear {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.home-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 15px;
  border: 1px solid #c8e9e5;
  border-radius: 40px;
  background: rgba(228,247,244,.9);
  color: #087f8c;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.1px;
}

.home-eyebrow svg {
  color: #0b999c;
}

.home-hero h1 {
  margin: 25px 0 20px;
  color: #092f3e;
  font-size: clamp(42px, 6vw, 70px);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -3px;
}

.home-hero h1 span {
  color: #0c9b9e;
  background: linear-gradient(100deg, #087f8c, #21b8a9);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.home-description {
  max-width: 620px;
  margin: 0 auto;
  color: #6e828d;
  font-size: 15px;
  line-height: 1.95;
}

.home-hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 13px;
  margin-top: 30px;
}

.home-trust {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 23px;
  margin-top: 28px;
  color: #607983;
  font-size: 12px;
}

.home-trust span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.home-trust svg {
  color: #13956d;
}

.home-features {
  position: relative;
  padding: 65px 7% 76px;
  background: #fff;
  border-top: 1px solid #e6eeee;
}

.home-section-heading {
  max-width: 650px;
  margin: 0 auto 36px;
  text-align: center;
}

.home-section-kicker {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #087f8c;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.home-section-heading h2 {
  margin: 13px 0 12px;
  color: #092f3e;
  font-size: clamp(27px, 3.5vw, 37px);
  font-weight: 800;
  letter-spacing: -1.3px;
}

.home-section-heading p {
  max-width: 540px;
  margin: 0 auto;
  color: #728590;
  font-size: 14px;
  line-height: 1.85;
}

.home-feature-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  max-width: 1240px;
  margin: 0 auto;
}

.home-feature-card {
  position: relative;
  padding: 25px 22px 23px;
  border: 1px solid #e4eded;
  border-radius: 18px;
  background: linear-gradient(145deg, #fff, #fbfefe);
  transition: transform .22s ease, border-color .22s ease,
    box-shadow .22s ease;
}

.home-feature-card:hover {
  transform: translateY(-5px);
  border-color: #b9e3df;
  box-shadow: 0 15px 34px rgba(9,47,62,.07);
}

.home-feature-icon {
  display: grid;
  place-items: center;
  width: 49px;
  height: 49px;
  margin-bottom: 20px;
  border: 1px solid #d9f0ed;
  border-radius: 15px;
  background: linear-gradient(145deg, #e9f9f6, #dff3f2);
  color: #087f8c;
  transition: transform .2s ease;
}

.home-feature-card:hover .home-feature-icon {
  transform: scale(1.06);
}

.home-feature-card h3 {
  margin: 0 0 10px;
  color: #123746;
  font-size: 15px;
  font-weight: 750;
}

.home-feature-card p {
  margin: 0;
  color: #728590;
  font-size: 12px;
  line-height: 1.9;
}

.home-bottom-cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
  max-width: 1240px;
  margin: 45px auto 0;
  padding: 27px 30px;
  border: 1px solid #cde9e6;
  border-radius: 19px;
  background: linear-gradient(110deg, #edf9f7, #f6fbfb);
}

.home-bottom-cta h3 {
  margin: 0 0 7px;
  color: #103746;
  font-size: 18px;
}

.home-bottom-cta p {
  margin: 0;
  color: #728590;
  font-size: 12px;
  line-height: 1.7;
}

.home-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 24px 7%;
  background: #f5f9f9;
  color: #728590;
  font-size: 12px;
}

.home-footer strong {
  color: #087f8c;
}

.home-footer-tagline {
  display: flex;
  align-items: center;
  gap: 6px;
}

.home-footer-tagline svg {
  color: #0c9b9e;
}

@media (max-width: 900px) {
  .home-feature-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .home-hero {
    min-height: 430px;
    padding-top: 65px;
    padding-bottom: 65px;
  }
}

@media (max-width: 560px) {
  .home-nav {
    padding: 12px 5%;
  }

  .home-brand {
    gap: 8px;
    font-size: 21px;
  }

  .home-brand-icon {
    width: 39px;
    height: 39px;
  }

  .home-nav-actions {
    gap: 3px;
  }

  .home-link,
  .home-nav .home-button {
    padding: 10px;
    font-size: 11px;
  }

  .home-hero {
    min-height: auto;
    padding: 58px 6% 56px;
  }

  .home-hero h1 {
    font-size: 43px;
    letter-spacing: -1.8px;
  }

  .home-description {
    font-size: 13px;
  }

  .home-hero-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .home-hero-actions .home-button {
    width: 100%;
    box-sizing: border-box;
  }

  .home-trust {
    gap: 12px 17px;
    font-size: 11px;
  }

  .home-features {
    padding: 48px 5%;
  }

  .home-feature-grid {
    grid-template-columns: 1fr;
    gap: 13px;
  }

  .home-feature-card {
    padding: 21px;
  }

  .home-bottom-cta {
    align-items: flex-start;
    flex-direction: column;
    padding: 22px;
  }

  .home-footer {
    padding: 22px 5%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .home-hero-content {
    animation: none;
  }

  .home-button,
  .home-feature-card,
  .home-feature-icon {
    transition: none;
  }
}
`;

const features = [
  {
    icon: Users,
    title: 'Create groups',
    description:
      'Organize shared expenses for trips, friends, roommates, and everyday plans.',
  },
  {
    icon: Receipt,
    title: 'Track expenses',
    description:
      'Record who paid, choose participants, and split expenses equally or by custom amounts.',
  },
  {
    icon: HandCoins,
    title: 'Settle balances',
    description:
      'See who owes whom and record repayments to keep group balances up to date.',
  },
  {
    icon: Mail,
    title: 'Invite friends',
    description:
      'Invite registered users to your group and let them accept or reject invitations.',
  },
];

export default function HomePage() {
  return (
    <div className="home-page">
      <style>{pageStyles}</style>

      <header className="home-nav">
        <Link to="/" className="home-brand">
          <span className="home-brand-icon">
            <Wallet size={23} />
          </span>
          <span>
            Split<strong>Mate</strong>
          </span>
        </Link>

        <nav className="home-nav-actions">
          <Link to="/login" className="home-link">
            Log in
          </Link>

          <Link to="/register" className="home-button">
            Get started <ArrowRight size={15} />
          </Link>
        </nav>
      </header>

      <main>
        <section className="home-hero">
          <div className="home-hero-content">
            <span className="home-eyebrow">
              <Sparkles size={15} />
              SIMPLE · FAIR · ORGANIZED
            </span>

            <h1>
              Split expenses.
              <br />
              Keep <span>friendships.</span>
            </h1>

            <p className="home-description">
              Trips, dinners, shared plans — managing money with friends
              shouldn't be complicated. Keep expenses organized, see who owes
              whom, and settle up with SplitMate.
            </p>

            <div className="home-hero-actions">
              <Link to="/register" className="home-button">
                Create your account <ArrowRight size={16} />
              </Link>

              <Link to="/login" className="home-button secondary">
                I already have an account
              </Link>
            </div>

            <div className="home-trust">
              <span>
                <CheckCircle2 size={16} />
                Track shared costs
              </span>
              <span>
                <CheckCircle2 size={16} />
                Clear balances
              </span>
              <span>
                <CheckCircle2 size={16} />
                Easy settlements
              </span>
            </div>
          </div>
        </section>

        <section className="home-features">
          <div className="home-section-heading">
            <span className="home-section-kicker">
              <ShieldCheck size={15} />
              MADE FOR SHARED MOMENTS
            </span>

            <h2>Everything your group needs</h2>

            <p>
              Keep group expenses in one place, from the first payment to the
              final settlement.
            </p>
          </div>

          <div className="home-feature-grid">
            {features.map(({ icon: Icon, title, description }) => (
              <article className="home-feature-card" key={title}>
                <div className="home-feature-icon">
                  <Icon size={23} />
                </div>

                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>

          <div className="home-bottom-cta">
            <div>
              <h3>Ready to make splitting simpler?</h3>
              <p>
                Create your account and start organizing shared expenses
                with your group.
              </p>
            </div>

            <Link to="/register" className="home-button">
              Get started <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <span>
          <strong>SplitMate</strong> · Split. Settle. Smile.
        </span>

        <span className="home-footer-tagline">
          <CircleCheck size={14} />
          Clear expenses, happier friendships
        </span>
      </footer>
    </div>
  );
}
