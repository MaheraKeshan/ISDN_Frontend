import { Link } from "react-router-dom";
import { FiPackage, FiMapPin, FiPhone, FiMail, FiFacebook, FiTwitter, FiInstagram, FiLinkedin } from "react-icons/fi";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          
          {/* Brand Section */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 text-white">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <FiPackage className="text-xl" />
              </div>
              <span className="text-xl font-bold tracking-tight">ISDN Distribution</span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500">
              Islandwide Supply & Distribution Network. connecting manufacturers to retailers with speed, reliability, and real-time tracking.
            </p>
            <div className="flex gap-4 pt-2">
              <SocialLink href="#" icon={<FiFacebook />} />
              <SocialLink href="#" icon={<FiTwitter />} />
              <SocialLink href="#" icon={<FiInstagram />} />
              <SocialLink href="#" icon={<FiLinkedin />} />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-bold mb-4 uppercase text-sm tracking-wider">Platform</h3>
            <ul className="space-y-2 text-sm">
              <li><FooterLink to="/products">Wholesale Catalog</FooterLink></li>
              <li><FooterLink to="/track-order">Track Shipment</FooterLink></li>
              <li><FooterLink to="/login">Partner Login</FooterLink></li>
              <li><FooterLink to="/register">Become a Retailer</FooterLink></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-bold mb-4 uppercase text-sm tracking-wider">Support</h3>
            <ul className="space-y-2 text-sm">
              <li><FooterLink to="/contact">Contact Support</FooterLink></li>
              <li><FooterLink to="/about">About Us</FooterLink></li>
              <li><FooterLink to="/terms">Terms of Service</FooterLink></li>
              <li><FooterLink to="/privacy">Privacy Policy</FooterLink></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-bold mb-4 uppercase text-sm tracking-wider">Contact Us</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <FiMapPin className="text-blue-500 mt-1 shrink-0" />
                <span>
                  123 Logistics Way,<br />
                  Colombo 03, Sri Lanka
                </span>
              </li>
              <li className="flex items-center gap-3">
                <FiPhone className="text-blue-500 shrink-0" />
                <span>+94 11 234 5678</span>
              </li>
              <li className="flex items-center gap-3">
                <FiMail className="text-blue-500 shrink-0" />
                <span>support@islandlink.lk</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-600">
            © {currentYear} ISDN Pvt Ltd. All rights reserved.
          </p>
          <div className="flex gap-6 text-xs text-slate-600">
            <Link to="/privacy" className="hover:text-white transition">Privacy</Link>
            <Link to="/terms" className="hover:text-white transition">Terms</Link>
            <Link to="/cookies" className="hover:text-white transition">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Helper Components for clean code
function FooterLink({ to, children }) {
  return (
    <Link to={to} className="hover:text-blue-400 transition-colors duration-200">
      {children}
    </Link>
  );
}

function SocialLink({ href, icon }) {
  return (
    <a 
      href={href} 
      className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300"
    >
      {icon}
    </a>
  );
}