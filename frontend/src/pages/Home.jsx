import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Leaf,
  Sparkles,
  Truck,
  Utensils
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import FoodImage from '../components/FoodImage';
import { useAuth } from '../context/AuthContext';
import {
  FloatingProduceLayer,
  HarvestBasketIllustration,
  WarmMealIllustration
} from '../components/FoodIllustrations';
import { LANDING_GALLERY, PAGE_VISUALS } from '../assets/foodImages';

const TICKER_ITEMS = [
  'SHARE FOOD',
  'SPREAD HOPE',
  'REDUCE FOOD WASTE',
  'DIRECT KITCHEN TO SHELTER',
  '4-STAGE PICKUP TRACKING',
  'RESPONSIBLE FOOD SHARING'
];

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const donatePath =
    isAuthenticated && user?.role === 'donor' ? '/donor/add-food' : '/register';
  const findFoodPath =
    isAuthenticated && user?.role === 'receiver'
      ? '/receiver/available-food'
      : '/register';

  return (
    <div>
      <Navbar />

      {/* Editorial Hero with Diagonal Edge & Overlapping Food Collage */}
      <section className="editorial-hero">
        <FloatingProduceLayer />

        <div className="container editorial-hero-grid">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <motion.span
              className="hero-mission-tag"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
            >
              <Leaf size={14} />
              Responsible Food Sharing · Zero Waste
            </motion.span>

            <motion.h1
              className="editorial-hero-title"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
            >
              Share Food. <em>Spread Hope.</em>
            </motion.h1>

            <motion.p
              className="editorial-hero-lead"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
            >
              Every day, fresh surplus meals and wholesome produce go unused while
              communities face hunger. HarvestBridge connects food donors directly
              with shelters and receivers—turning surplus into nourishment with
              real-time pickup tracking.
            </motion.p>

            <motion.div
              className="hero-cta-cluster"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32 }}
            >
              <Link to={donatePath} className="btn btn-primary btn-lg">
                Donate Food
                <ArrowRight size={18} />
              </Link>
              <Link to={findFoodPath} className="btn btn-outline btn-lg">
                Find Food
              </Link>
            </motion.div>

            <motion.div
              className="hero-metrics-inline"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.42 }}
            >
              <div>
                <strong>Donor & Receiver</strong>
                <span>Two dedicated coordination workspaces</span>
              </div>
              <div>
                <strong>4-Stage Tracking</strong>
                <span>Not Started to Delivered visibility</span>
              </div>
              <div>
                <strong>Fresh Listings</strong>
                <span>Only non-expired food shown</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Overlapping Food Photography Collage */}
          <motion.div
            className="hero-collage"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15 }}
          >
            <div className="hero-pastel-blob" aria-hidden="true" />
            <div className="hero-arch-frame">
              <FoodImage
                src={PAGE_VISUALS.landingHero}
                foodName="Share Food. Spread Hope."
                category="Fresh Harvest"
                alt="Freshly prepared meal ready for community sharing"
              />
            </div>

            <motion.div
              className="hero-inset-dish"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <FoodImage
                src={PAGE_VISUALS.landingInset}
                foodName="Fresh Produce Bowl"
                category="Fresh Produce"
                alt="Colorful bowl of fresh vegetables and grains"
              />
            </motion.div>

            <motion.div
              className="hero-stamp-badge"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: 'var(--color-accent-dark)',
                  fontWeight: 800,
                  marginBottom: '0.25rem'
                }}
              >
                <Sparkles size={13} />
                Live Coordination
              </span>
              <strong style={{ fontSize: '0.95rem', display: 'block', lineHeight: 1.3 }}>
                Connecting surplus kitchens with local shelters
              </strong>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* About Section: Food Waste Reduction */}
      <section id="about" className="section-about-diagonal">
        <div className="container about-split-grid">
          <motion.div
            className="about-photo-stack"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
          >
            <div className="about-photo-card">
              <FoodImage
                src={PAGE_VISUALS.aboutLeft}
                foodName="Nutritious Meals"
                category="Cooked Meals"
                alt="Wholesome prepared food dishes"
              />
            </div>
            <div className="about-photo-card offset">
              <FoodImage
                src={PAGE_VISUALS.aboutRight}
                foodName="Fresh Ingredients"
                category="Fresh Produce"
                alt="Freshly harvested produce and fruits"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
          >
            <span className="eyebrow">Why HarvestBridge Exists</span>
            <h2
              style={{
                fontSize: 'clamp(1.95rem, 3.5vw, 2.85rem)',
                margin: '0.5rem 0 1rem'
              }}
            >
              Bridging Surplus Food and Community Need Without Waste
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem', marginBottom: '1.1rem' }}>
              Restaurants, event caterers, bakeries, and households often end the day
              with safe, untouched food. Meanwhile, shelters and relief kitchens spend
              hours searching for reliable meal supplies.
            </p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem', marginBottom: '1.6rem' }}>
              HarvestBridge provides a transparent, role-based workflow where donors
              list available portions with expiry times and receivers request exact
              quantities—eliminating guesswork and cutting avoidable food waste.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
              <span className="badge badge-available">Verified Expiry Dates</span>
              <span className="badge badge-pending">Quantity Safeguards</span>
              <span className="badge badge-picked">Direct Pickup Coordination</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Ticker Ribbon */}
      <div className="rescue-ticker" aria-hidden="true">
        <motion.div
          className="rescue-ticker-track"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
        >
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '2.5rem' }}
            >
              <span>{item}</span>
              <span style={{ color: '#E84E3B' }}>✦</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* How It Works */}
      <section id="how-it-works" className="section-pad">
        <div className="container">
          <div className="editorial-section-head">
            <div>
              <span className="eyebrow">How It Works</span>
              <h2>From Kitchen Surplus to Community Table in Three Steps</h2>
            </div>
            <p>
              Built for clarity and speed so donors and receivers can coordinate food
              rescue in minutes without complicated spreadsheets.
            </p>
          </div>

          <div className="process-timeline-grid">
            {[
              {
                num: '01',
                tone: 'cream',
                title: 'Post Surplus Food',
                desc: 'Donors enter food name, category, quantity (kg, packets, or plates), expiry date, and pickup location.',
                icon: Utensils,
                iconColor: '#191C1A'
              },
              {
                num: '02',
                tone: 'peach',
                title: 'Request & Approve',
                desc: 'Receivers browse available non-expired donations, request needed quantities, and donors approve or reject.',
                icon: HeartHandshake,
                iconColor: '#E84E3B'
              },
              {
                num: '03',
                tone: 'forest',
                title: 'Track Pickup & Delivery',
                desc: 'Both sides follow real-time 4-stage tracking: Not Started, Ready for Pickup, Picked Up, and Delivered.',
                icon: Truck,
                iconColor: '#1F5439'
              }
            ].map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  className={`process-panel ${step.tone}`}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  whileHover={{ y: -6 }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '2.2rem'
                    }}
                  >
                    <span className="process-num">{step.num}</span>
                    <Icon size={30} color={step.iconColor} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.48rem', marginBottom: '0.65rem' }}>
                      {step.title}
                    </h3>
                    <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Donor & Receiver Diagonal Showcase */}
      <section id="roles" className="section-roles-diagonal">
        <div className="container">
          <div className="editorial-section-head">
            <div>
              <span className="eyebrow">Donor & Receiver Experiences</span>
              <h2>Two Focused Workspaces. One Shared Mission.</h2>
            </div>
            <p>
              Donors manage surplus listings and pickup stages, while Receivers
              discover fresh food and track deliveries.
            </p>
          </div>

          <div className="split-showcase">
            <motion.div
              className="showcase-editorial-card donor-panel"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem'
                  }}
                >
                  <span className="badge badge-picked">For Food Donors</span>
                  <WarmMealIllustration size={86} />
                </div>

                <h3 style={{ fontSize: '1.9rem', marginTop: '0.8rem', marginBottom: '0.6rem' }}>
                  Share Surplus Before It Spoils
                </h3>
                <p style={{ color: 'var(--color-text-muted)' }}>
                  Designed for restaurants, caterers, bakeries, grocery stores, and
                  individuals with extra food.
                </p>

                <ul className="role-feature-list">
                  <li>
                    <CheckCircle2 size={18} color="#E84E3B" />
                    Add, edit, and delete surplus food donations anytime
                  </li>
                  <li>
                    <CheckCircle2 size={18} color="#E84E3B" />
                    Inspect receiver contact details before approving requests
                  </li>
                  <li>
                    <CheckCircle2 size={18} color="#E84E3B" />
                    Update pickup & delivery status across 4 clear stages
                  </li>
                </ul>
              </div>

              <div>
                <Link to={donatePath} className="btn btn-primary">
                  Donate Food
                  <ArrowRight size={17} />
                </Link>
              </div>
            </motion.div>

            <motion.div
              className="showcase-editorial-card receiver-panel"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.08 }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem'
                  }}
                >
                  <span className="badge badge-available">For Food Receivers</span>
                  <HarvestBasketIllustration size={86} />
                </div>

                <h3 style={{ fontSize: '1.9rem', marginTop: '0.8rem', marginBottom: '0.6rem' }}>
                  Find Fresh Food Nearby
                </h3>
                <p style={{ color: 'var(--color-text-muted)' }}>
                  Built for shelters, NGOs, community kitchens, hostels, and relief
                  volunteers serving people in need.
                </p>

                <ul className="role-feature-list">
                  <li>
                    <CheckCircle2 size={18} color="#1F5439" />
                    Browse live non-expired food donations with donor info
                  </li>
                  <li>
                    <CheckCircle2 size={18} color="#1F5439" />
                    Request exact quantities validated against remaining stock
                  </li>
                  <li>
                    <CheckCircle2 size={18} color="#1F5439" />
                    Track approved pickups from Not Started to Delivered
                  </li>
                </ul>
              </div>

              <div>
                <Link to={findFoodPath} className="btn btn-secondary">
                  Find Food
                  <ArrowRight size={17} />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Platform Guarantees (no fabricated numeric statistics) */}
      <section id="impact" className="impact-band">
        <div className="container">
          <div className="editorial-section-head" style={{ marginBottom: '2.6rem' }}>
            <div>
              <span className="eyebrow" style={{ color: '#FFE4CE' }}>
                Platform Architecture
              </span>
              <h2 style={{ color: '#FFF9F2' }}>
                Built for Accountable Food Rescue
              </h2>
            </div>
            <p style={{ color: 'rgba(255, 249, 242, 0.8)' }}>
              Real-time MongoDB records power every dashboard statistic once you sign in—
              no artificial counters or placeholder numbers.
            </p>
          </div>

          <div className="impact-hairline-grid">
            {[
              {
                title: '2 Roles',
                desc: 'JWT role isolation between Donor and Receiver workflows'
              },
              {
                title: '4 Stages',
                desc: 'Not Started, Ready for Pickup, Picked Up, and Delivered'
              },
              {
                title: 'Live Expiry',
                desc: 'Available listings automatically filter out expired food'
              },
              {
                title: 'Stock Checks',
                desc: 'Requests validate remaining unallocated quantity in real time'
              }
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                className="impact-hairline-cell"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
              >
                <div className="impact-stat-value">{item.title}</div>
                <div className="impact-stat-label">{item.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Asymmetric Food Gallery Mosaic */}
      <section id="gallery" className="section-pad">
        <div className="container">
          <div className="editorial-section-head">
            <div>
              <span className="eyebrow">Food Categories</span>
              <h2>Wholesome Food Shared Across Communities</h2>
            </div>
            <p>
              From warm cooked meals and bakery loaves to orchard fruits and staple
              dry grains.
            </p>
          </div>

          <div className="mosaic-gallery">
            {LANDING_GALLERY.map((item, idx) => (
              <motion.div
                key={item.title}
                className={`mosaic-card ${item.span}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <FoodImage
                  src={item.image}
                  foodName={item.title}
                  category={item.category}
                  alt={item.title}
                />
                <div className="gallery-overlay">
                  <h4>{item.title}</h4>
                  <span>{item.subtitle}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section style={{ paddingBottom: '5.5rem' }}>
        <div className="container">
          <motion.div
            className="cta-editorial-banner"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            <div>
              <span className="eyebrow">Join HarvestBridge</span>
              <h2
                style={{
                  fontSize: 'clamp(1.9rem, 3.2vw, 2.7rem)',
                  margin: '0.5rem 0 0.8rem'
                }}
              >
                Share Food. Spread Hope.
              </h2>
              <p style={{ color: 'var(--color-text-muted)', maxWidth: 520, marginBottom: '1.5rem' }}>
                Create your Donor or Receiver account in under a minute and start
                coordinating safe, zero-waste food deliveries.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
                <Link to={donatePath} className="btn btn-primary btn-lg">
                  Donate Food
                  <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="btn btn-outline btn-lg">
                  Sign In
                </Link>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <WarmMealIllustration size={180} />
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
