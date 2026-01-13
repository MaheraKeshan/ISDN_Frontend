/* eslint-disable no-unused-vars */
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { BsCart3, BsSearch } from "react-icons/bs"; 
import { HiMenuAlt3, HiX } from "react-icons/hi"; // More modern menu icons
import { FiUser, FiLogOut, FiChevronRight } from "react-icons/fi"; 
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { TbCubeSend } from "react-icons/tb";

export default function Header() {
  const [sideDrawerOpened, setSideDrawerOpened] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation(); // To highlight active link
  
  const token = localStorage.getItem("token");
  const cartData = JSON.parse(localStorage.getItem("cart") || "[]");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("cart");
    toast.success("Logged out successfully");
    window.location.href = "/login"; 
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Catalog", path: "/products" },
    { name: "Trace Order", path: "/track-order" },
    { name: "Reviews", path: "/review" },
    { name: "Contact", path: "/contact" },
  ];

  // Additional links for logged-in users or specific roles could go here
  if (token) {
      navLinks.push({ name: "My Orders", path: "/customer-order" });
  }

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className={`fixed w-full z-50 transition-all duration-300 ${
          scrolled 
            ? "h-16 bg-white/80 backdrop-blur-md border-b border-gray-200/50 shadow-sm" 
            : "h-20 bg-white border-b border-transparent"
        }`}
      >
        <div className="container mx-auto h-full px-6 lg:px-12 flex justify-between items-center">
          
          {/* --- Brand Logo (TbCubeSend Version) --- */}
<Link to="/" className="flex items-center gap-3 group">
  
  {/* Logo Container */}
  <div className="relative w-11 h-11">
    {/* Background Layer (Lighter, Rotated) */}
    <div className="absolute inset-0 bg-gradient-to-tr from-blue-300 to-indigo-400 rounded-xl shadow-sm transform rotate-6 group-hover:rotate-12 transition-transform duration-300 ease-out opacity-70"></div>

    {/* Foreground Layer (Main Gradient) */}
    <div className="relative w-full h-full bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center text-white shadow-lg z-10">
      <TbCubeSend size={26} strokeWidth={1.5} />
    </div>
  </div>

  {/* Text */}
  <div className="flex flex-col">
    <span className="text-xl font-extrabold text-slate-900 leading-none tracking-tight">
      ISDN
    </span>
    <span className="text-[0.65rem] font-bold text-slate-500 uppercase tracking-[0.15em] group-hover:text-blue-600 transition-colors">
      Distribution
    </span>
  </div>
</Link>

          {/* --- Desktop Navigation --- */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className="relative py-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                >
                  {link.name}
                  {isActive && (
                    <motion.div 
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* --- Right Actions --- */}
          <div className="flex items-center gap-4">
            
            {/* Search */}
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/search")}
              className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors hidden sm:block"
            >
              <BsSearch size={18} />
            </motion.button>

            {/* Cart */}
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/cart")}
              className="relative p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors mr-2"
            >
              <BsCart3 size={20} />
              {cartData.length > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-white">
                  {cartData.length}
                </span>
              )}
            </motion.button>

            {/* Auth Button (Desktop) */}
            <div className="hidden lg:block">
              {token ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 rounded-full transition-all"
                >
                  <FiLogOut size={16} />
                  <span>Logout</span>
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate("/login")}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-full shadow-lg shadow-slate-900/20 transition-all"
                >
                  <FiUser size={16} />
                  <span>Partner Login</span>
                </motion.button>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setSideDrawerOpened(true)}
              className="lg:hidden p-2 text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <HiMenuAlt3 size={26} />
            </button>
          </div>
        </div>
      </motion.header>

      {/* --- Mobile Side Drawer --- */}
      <AnimatePresence>
        {sideDrawerOpened && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSideDrawerOpened(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 lg:hidden"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 right-0 w-80 bg-white z-50 shadow-2xl flex flex-col lg:hidden"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <span className="text-lg font-bold text-slate-900">Menu</span>
                <button 
                  onClick={() => setSideDrawerOpened(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
                >
                  <HiX size={24} />
                </button>
              </div>

              {/* Drawer Links */}
              <div className="flex-1 overflow-y-auto py-4">
                <div className="flex flex-col px-4 space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      to={link.path}
                      onClick={() => setSideDrawerOpened(false)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                        location.pathname === link.path 
                          ? "bg-blue-50 text-blue-700 font-semibold" 
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                      }`}
                    >
                      {link.name}
                      <FiChevronRight size={16} className={`opacity-50 ${location.pathname === link.path ? "text-blue-600" : ""}`} />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="p-6 border-t border-slate-100 bg-slate-50">
                {token ? (
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white border border-slate-200 text-red-600 font-semibold rounded-xl hover:bg-red-50 hover:border-red-100 transition-all shadow-sm"
                  >
                    <FiLogOut /> Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => { navigate("/login"); setSideDrawerOpened(false); }}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20"
                  >
                    <FiUser /> Partner Login
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}