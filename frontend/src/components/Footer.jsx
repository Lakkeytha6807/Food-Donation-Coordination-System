import { Link } from 'react-router-dom';
import { Leaf, HeartHandshake, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ color: '#FFFFFF', marginBottom: '0.9rem' }}>
              <span className="brand-badge">
                <Leaf size={20} />
              </span>
              <span>HarvestBridge</span>
            </div>
            <p style={{ color: 'rgba(255, 249, 242, 0.74)', maxWidth: 340 }}>
              A community food donation coordination platform connecting surplus
              kitchens, bakeries, and farms with shelters and people who need food.
            </p>
          </div>

          <div>
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><a href="/#about">About Food Rescue</a></li>
              <li><a href="/#how-it-works">How It Works</a></li>
              <li><a href="/#roles">Donors & Receivers</a></li>
              <li><a href="/#gallery">Food Gallery</a></li>
            </ul>
          </div>

          <div>
            <h4>Get Started</h4>
            <ul className="footer-links">
              <li><Link to="/register">Donate Food</Link></li>
              <li><Link to="/register">Find Food</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/donor/dashboard">Donor Studio</Link></li>
            </ul>
          </div>

          <div>
            <h4>Coordination Desk</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <HeartHandshake size={16} color="#E84E3B" />
                <span>Responsible Food Sharing</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={16} color="#E84E3B" />
                <span>support@harvestbridge.org</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={16} color="#E84E3B" />
                <span>Community Food Network</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} HarvestBridge Food Donation Coordination System.</span>
          <span>Share Food. Spread Hope.</span>
        </div>
      </div>
    </footer>
  );
}
