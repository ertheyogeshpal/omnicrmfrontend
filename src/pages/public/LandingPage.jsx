import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import Modal from '../../components/Modal';
import {
  Target,
  Users,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  MessageCircle,
  Star,
  Workflow,
  Building2,
  Award,
  Headphones,
  Sparkles
} from 'lucide-react';

const LandingPage = () => {
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [submittingDemo, setSubmittingDemo] = useState(false);
  const [demoForm, setDemoForm] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    notes: ''
  });

  const handleDemoSubmit = async (e) => {
    e.preventDefault();
    if (!demoForm.name.trim() || !demoForm.email.trim() || !demoForm.phone.trim()) {
      alert('Please fill Name, Email, and Mobile Number.');
      return;
    }
    try {
      setSubmittingDemo(true);
      const res = await api.post('/public/demo-request', demoForm);
      alert(res.data?.message || 'Demo request submitted! Our team will contact you shortly.');
      setIsDemoOpen(false);
      setDemoForm({ name: '', email: '', phone: '', companyName: '', notes: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit demo request. Please try again.');
    } finally {
      setSubmittingDemo(false);
    }
  };

  const services = [
    {
      icon: <Target size={28} color="#3b49df" />,
      bg: '#eef2ff',
      title: 'Lead Management',
      desc: 'Capture, assign, and track every client inquiry in a clean visual funnel with zero lead leakage.'
    },
    {
      icon: <Workflow size={28} color="#0284c7" />,
      bg: '#e0f2fe',
      title: 'Automated Workflows',
      desc: 'Streamline telecaller assignments, follow-up reminders, and custom pipeline stages effortlessly.'
    },
    {
      icon: <BarChart3 size={28} color="#10b981" />,
      bg: '#ecfdf5',
      title: 'Deep Analytics',
      desc: 'Real-time Highcharts dashboards for conversion rates, monthly targets, and team performance.'
    }
  ];

  const stats = [
    { icon: <Building2 size={22} color="#3b49df" />, value: '100+', label: 'Active Businesses' },
    { icon: <Target size={22} color="#3b49df" />, value: '50K+', label: 'Leads Tracked' },
    { icon: <Award size={22} color="#3b49df" />, value: '98%', label: 'Client Satisfaction' },
    { icon: <Headphones size={22} color="#3b49df" />, value: '24/7', label: 'Dedicated Support' }
  ];

  const plans = [
    {
      name: 'Starter',
      price: '₹999',
      cycle: '/month',
      desc: 'For small sales teams getting started',
      features: ['Up to 5 Team Members', 'Unlimited Leads', 'Custom Pipeline Stages', '1-Tap Call & WhatsApp']
    },
    {
      name: 'Growth',
      price: '₹2,499',
      cycle: '/month',
      popular: true,
      desc: 'Best for growing businesses & agencies',
      features: ['Up to 20 Team Members', 'Unlimited Leads', 'Excel Bulk Import & Export', 'Advanced Target Analytics']
    },
    {
      name: 'Enterprise',
      price: '₹4,999',
      cycle: '/month',
      desc: 'For large high-volume sales organizations',
      features: ['Up to 50+ Team Members', 'Unlimited Leads', 'Priority Support Helpdesk', 'Dedicated Onboarding']
    }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', color: '#0f172a', fontFamily: 'inherit' }}>
      {/* Top Navbar */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #f1f5f9',
        padding: '0.85rem 1.25rem'
      }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: '#3b49df',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontWeight: '900',
              fontSize: '1.05rem'
            }}>
              O
            </div>
            <span style={{ fontWeight: '800', fontSize: '1.125rem', letterSpacing: '-0.02em' }}>
              Omni<span style={{ color: '#3b49df' }}>CRM</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div className="landing-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <a href="#services" style={{ fontSize: '0.875rem', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>
                Services
              </a>
              <a href="#about" style={{ fontSize: '0.875rem', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>
                About
              </a>
              <a href="#pricing" style={{ fontSize: '0.875rem', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>
                Pricing
              </a>
            </div>
            <Link
              to="/login"
              style={{
                padding: '0.45rem 1.15rem',
                borderRadius: '999px',
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                color: '#0f172a',
                fontSize: '0.8125rem',
                fontWeight: '700',
                textDecoration: 'none',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
              }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with Curved Wave Accent */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: '3.5rem 1.25rem 3rem' }}>
        <div style={{
          maxWidth: '1160px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))',
          gap: '2.5rem',
          alignItems: 'center'
        }}>
          {/* Left Copy */}
          <div>
            <h1 style={{
              fontSize: 'clamp(2rem, 4.5vw, 3rem)',
              fontWeight: '900',
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              color: '#0f172a',
              marginBottom: '1rem'
            }}>
              The Smartest Way To Grow Your Sales
            </h1>
            <p style={{
              fontSize: '0.95rem',
              color: '#64748b',
              lineHeight: 1.65,
              marginBottom: '1.75rem',
              maxWidth: '480px'
            }}>
              Manage leads, assign telecallers, track monthly targets, and connect via 1-tap Call &amp; WhatsApp — built for Indian businesses on mobile and desktop.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
              <button
                type="button"
                onClick={() => setIsDemoOpen(true)}
                style={{
                  padding: '0.7rem 1.4rem',
                  borderRadius: '999px',
                  border: '1px solid #0f172a',
                  background: '#ffffff',
                  color: '#0f172a',
                  fontSize: '0.875rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem'
                }}
              >
                <span>Book Free Demo</span>
                <ArrowRight size={15} />
              </button>

              <Link
                to="/login"
                style={{
                  fontSize: '0.875rem',
                  fontWeight: '700',
                  color: '#3b49df',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <span>Login to CRM</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            {/* Subtle Trust Row */}
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', color: '#94a3b8', fontSize: '0.8125rem', fontWeight: '700' }}>
              <span>WhatsApp Sync</span>
              <span>•</span>
              <span>1-Tap Calling</span>
              <span>•</span>
              <span>Excel Import</span>
              <span>•</span>
              <span>Razorpay Ready</span>
            </div>
          </div>

          {/* Right Curved Visual Card */}
          <div style={{
            position: 'relative',
            background: 'linear-gradient(135deg, #3b49df 0%, #6366f1 100%)',
            borderRadius: '36px 16px 64px 16px',
            padding: '1.25rem',
            boxShadow: '0 20px 40px -12px rgba(59, 73, 223, 0.32)'
          }}>
            <div style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '1.25rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontWeight: '800', fontSize: '0.9375rem' }}>Live Sales Pipeline</span>
                <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#10b981', background: '#ecfdf5', padding: '0.2rem 0.6rem', borderRadius: '999px' }}>
                  +34% Growth
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.45rem', height: '95px', padding: '0.75rem', background: '#f8fafc', borderRadius: '12px', marginBottom: '0.85rem' }}>
                {[40, 58, 48, 76, 68, 92, 96].map((h, i) => (
                  <div key={i} style={{
                    flex: 1,
                    height: `${h}%`,
                    borderRadius: '6px 6px 0 0',
                    background: i % 2 === 0 ? '#3b49df' : '#818cf8'
                  }} />
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
                <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Leads</div>
                  <div style={{ fontWeight: '800', color: '#0f172a' }}>1,240</div>
                </div>
                <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Follow-up</div>
                  <div style={{ fontWeight: '800', color: '#3b49df' }}>486</div>
                </div>
                <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Won</div>
                  <div style={{ fontWeight: '800', color: '#10b981' }}>312</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" style={{ maxWidth: '1160px', margin: '0 auto', padding: '3rem 1.25rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: '800', marginBottom: '0.4rem' }}>
            Services We Provide
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', maxWidth: '500px', margin: 0 }}>
            Built for high-velocity sales teams to capture, follow up, and close deals faster.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
          gap: '1.5rem'
        }}>
          {services.map((s, idx) => (
            <div key={idx} className="card" style={{ padding: '1.75rem', textAlign: 'center', border: '1px solid #f1f5f9', boxShadow: '0 10px 30px -10px rgba(15, 23, 42, 0.06)' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '16px',
                background: s.bg,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem'
              }}>
                {s.icon}
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '0.5rem' }}>{s.title}</h3>
              <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: 1.6, marginBottom: '1.25rem' }}>{s.desc}</p>
              <button
                type="button"
                onClick={() => setIsDemoOpen(true)}
                style={{
                  padding: '0.4rem 1rem',
                  borderRadius: '999px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <span>Read More</span>
                <ArrowRight size={13} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* About Us / Why OmniCRM */}
      <section id="about" style={{ maxWidth: '1160px', margin: '0 auto', padding: '3rem 1.25rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          gap: '2.5rem',
          alignItems: 'center'
        }}>
          <div style={{
            background: '#eef2ff',
            borderRadius: '20px',
            padding: '1.5rem',
            boxShadow: '-12px 12px 0px #c7d2fe'
          }}>
            <div style={{ background: '#ffffff', borderRadius: '14px', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <Sparkles size={20} color="#3b49df" />
                <strong style={{ fontSize: '1rem' }}>Mobile-First Telecaller App</strong>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.6, margin: 0 }}>
                Your team can call, WhatsApp, and update lead follow-ups directly from their smartphones with zero desktop dependency.
              </p>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: '800', marginBottom: '0.75rem' }}>
              About OmniCRM
            </h2>
            <p style={{ fontSize: '0.92rem', color: '#64748b', lineHeight: 1.65, marginBottom: '1.25rem' }}>
              We help growing organizations replace messy spreadsheets with a unified, multi-tenant CRM. Track every employee&apos;s monthly target, customize pipeline stages, and monitor revenue in real time.
            </p>
            <button
              type="button"
              onClick={() => setIsDemoOpen(true)}
              style={{
                padding: '0.55rem 1.25rem',
                borderRadius: '999px',
                border: '1px solid #0f172a',
                background: '#ffffff',
                fontSize: '0.8125rem',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <span>Explore More</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section style={{ maxWidth: '1160px', margin: '0 auto', padding: '2.5rem 1.25rem' }}>
        <h2 style={{ fontSize: 'clamp(1.35rem, 3vw, 1.75rem)', fontWeight: '800', marginBottom: '1.5rem' }}>
          We Power 100+ Sales Teams &amp; Counting
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
          gap: '1rem'
        }}>
          {stats.map((st, i) => (
            <div key={i} className="card" style={{ padding: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.85rem', border: '1px solid #f1f5f9' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {st.icon}
              </div>
              <div>
                <div style={{ fontWeight: '900', fontSize: '1.1rem', color: '#0f172a' }}>{st.value}</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{st.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Client Feedback */}
      <section style={{ maxWidth: '1160px', margin: '0 auto', padding: '2.5rem 1.25rem' }}>
        <h2 style={{ fontSize: 'clamp(1.35rem, 3vw, 1.75rem)', fontWeight: '800', marginBottom: '1.25rem' }}>
          Our Clients Feedback
        </h2>
        <div style={{
          background: '#f5f6ff',
          borderRadius: '18px',
          padding: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}>
          <div style={{ display: 'flex', gap: '0.2rem' }}>
            {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />)}
          </div>
          <p style={{ fontSize: '0.95rem', color: '#334155', lineHeight: 1.65, margin: 0, maxWidth: '720px' }}>
            &quot;Our telecallers now follow up directly from their phones using 1-tap Call and WhatsApp. Lead conversion jumped 40% in the first month!&quot;
          </p>
          <div style={{ fontWeight: '800', fontSize: '0.875rem', color: '#0f172a' }}>
            Amit Sharma — <span style={{ fontWeight: '500', color: '#64748b' }}>Founder, Apex Technologies</span>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" style={{ maxWidth: '1160px', margin: '0 auto', padding: '2.5rem 1.25rem 4rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: '800', marginBottom: '0.4rem' }}>
            Simple, Transparent Pricing
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Unlimited leads on every plan. Pay only for your team seats.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
          gap: '1.5rem'
        }}>
          {plans.map((p, idx) => (
            <div
              key={idx}
              className="card"
              style={{
                padding: '1.75rem',
                border: p.popular ? '2px solid #3b49df' : '1px solid #e2e8f0',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '800', marginBottom: '0.25rem' }}>{p.name}</h3>
                <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: '1rem' }}>{p.desc}</p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '1.25rem' }}>
                  <span style={{ fontSize: '2rem', fontWeight: '900', color: '#0f172a' }}>{p.price}</span>
                  <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{p.cycle}</span>
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {p.features.map((feat, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#334155' }}>
                      <CheckCircle2 size={15} color="#10b981" style={{ flexShrink: 0 }} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setIsDemoOpen(true)}
                className={`btn ${p.popular ? 'btn-primary' : 'btn-secondary'}`}
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  borderRadius: '999px',
                  fontWeight: '700',
                  ...(p.popular ? { background: '#3b49df', borderColor: '#3b49df' } : {})
                }}
              >
                Book Free Demo
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Floating Contact / Demo CTA Banner + Footer */}
      <div style={{ background: '#f5f6ff', padding: '2.5rem 1.25rem 2rem' }}>
        <div className="landing-cta-banner" style={{
          maxWidth: '920px',
          margin: '-4.5rem auto 2.5rem',
          background: '#3b49df',
          borderRadius: '18px',
          padding: '1.75rem 2rem',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          boxShadow: '0 16px 32px -8px rgba(59, 73, 223, 0.35)'
        }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 0.25rem', color: '#ffffff' }}>
              Ready to see OmniCRM in action?
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#c7d2fe' }}>
              Book a free live demo and get dummy credentials to test with your team.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsDemoOpen(true)}
            style={{
              padding: '0.65rem 1.4rem',
              borderRadius: '999px',
              border: 'none',
              background: '#ffffff',
              color: '#3b49df',
              fontWeight: '800',
              fontSize: '0.875rem',
              cursor: 'pointer'
            }}
          >
            Book a Free Demo
          </button>
        </div>

        <footer style={{ maxWidth: '1160px', margin: '0 auto', textAlign: 'center', color: '#64748b', fontSize: '0.8125rem' }}>
          <div style={{ fontWeight: '800', color: '#0f172a', marginBottom: '0.25rem' }}>
            OmniCRM — Multi-Tenant Sales &amp; Lead Management
          </div>
          <div>© {new Date().getFullYear()} OmniCRM. All rights reserved.</div>
        </footer>
      </div>

      {/* Book a Free Demo Modal */}
      <Modal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        title="Book a Free Live Demo"
      >
        <form onSubmit={handleDemoSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="e.g. Rahul Sharma"
              value={demoForm.name}
              onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mobile Number *</label>
            <input
              type="tel"
              className="form-input"
              required
              placeholder="e.g. 9876543210"
              value={demoForm.phone}
              onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              type="email"
              className="form-input"
              required
              placeholder="e.g. rahul@company.com"
              value={demoForm.email}
              onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Company / Business Name (Optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Apex Technologies"
              value={demoForm.companyName}
              onChange={(e) => setDemoForm({ ...demoForm, companyName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Requirements / Notes (Optional)</label>
            <textarea
              className="form-input"
              rows={2}
              placeholder="Team size or specific requirements..."
              value={demoForm.notes}
              onChange={(e) => setDemoForm({ ...demoForm, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsDemoOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submittingDemo} style={{ background: '#3b49df', borderColor: '#3b49df' }}>
              {submittingDemo ? 'Submitting...' : 'Request Free Demo'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LandingPage;
