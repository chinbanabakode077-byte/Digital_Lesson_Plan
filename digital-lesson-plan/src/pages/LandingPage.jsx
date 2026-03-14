import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LandingPage.css';

const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="landing">
      <div className="landing-bg" aria-hidden="true">
        <div className="landing-grid" />
        <div className="landing-glow landing-glow--1" />
        <div className="landing-glow landing-glow--2" />
      </div>

      <header className="landing-header">
        <div className="landing-header-inner">
          <div className="landing-logo">
            <span className="landing-logo-icon">LP</span>
            <span className="landing-logo-text">LessonPlan</span>
          </div>
          <nav className="landing-nav">
            <Link to="/login" className="landing-nav-btn">Sign in</Link>
          </nav>
        </div>
      </header>

      <main className="landing-hero">
        <div className="landing-hero-inner">
          <p className="landing-badge">Digital Lesson Plan Management</p>
          <h1 className="landing-title">
            Streamline lesson planning from draft to approval
          </h1>
          <p className="landing-lead">
            Create, submit, and track lesson plans with role-based workflows. Built for institutions that value clarity and accountability.
          </p>
          <div className="landing-cta">
            <Link to="/login" className="landing-cta-primary">Get started</Link>
            <span className="landing-cta-note">Access provided by your institution</span>
          </div>
        </div>
      </main>

      <section className="landing-features">
        <div className="landing-features-inner">
          <div className="landing-feature">
            <div className="landing-feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
              </svg>
            </div>
            <h3>Role-based access</h3>
            <p>Teachers create and submit; HODs review and approve. Principals oversee activity.</p>
          </div>
          <div className="landing-feature">
            <div className="landing-feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3>Full lifecycle</h3>
            <p>Draft, submit, approve or reject—with clear status and audit trail.</p>
          </div>
          <div className="landing-feature">
            <div className="landing-feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                <path d="M10 3v4M10 17v4M3 10h4M17 10h4" />
              </svg>
            </div>
            <h3>Search &amp; print</h3>
            <p>Find plans quickly and generate print-ready lesson plan documents.</p>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <p>NIT Polytechnic, Nagpur · NBA Accredited Programmes</p>
      </footer>
    </div>
  );
};

export default LandingPage;
