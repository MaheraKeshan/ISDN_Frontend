/* eslint-disable no-unused-vars */
import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  FiBox, 
  FiUsers, 
  FiShoppingCart, 
  FiMessageSquare, 
  FiPlusSquare, 
  FiLogOut,
  FiHome,
  FiTruck,
  FiLayout,
  FiTrendingUp
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

// Components 
import AddProductPage from "./admin/addProductPage";
import AdminProductsPage from "./admin/AdminProductsPage";
import EditProductPage from "./admin/editProductPage";
import AdminOrdersPage from "./admin/AdminOrdersPage";
import AdminUserPage from "./admin/adminUserPage";
import AdminReviewsPage from "./admin/AdminReviewsPage";
import Loading from "../components/loading";
import AdminKPIPage from "./admin/AdminKPIPage";

export default function AdminPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setStatus("unauthenticated");
      navigate("/login");
    } else {
      // Fetch user profile to verify admin role
      axios
        .get(import.meta.env.VITE_BACKEND_URL + "users/", { // Changed to /profile to get current user
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((response) => {
          if (response.data.role !== "admin") {
            setStatus("unauthorized");
            toast.error("Access Denied: Head Office Authorization Required");
            navigate("/");
          } else {
            setStatus("authenticated");
            setUser(response.data);
          }
        })
        .catch((error) => {
          console.error(error);
          setStatus("unauthenticated");
          toast.error("Session expired. Please login again.");
          localStorage.removeItem("token");
          navigate("/login");
        });
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const menuItems = [
    { name: "Inventory", path: "/admin/products", icon: <FiBox size={20} /> },
    { name: "Retail Partners", path: "/admin/users", icon: <FiUsers size={20} /> },
    { name: "Wholesale Orders", path: "/admin/orders", icon: <FiShoppingCart size={20} /> },
    { name: "Quality Reports", path: "/admin/reviews", icon: <FiMessageSquare size={20} /> },
    { name: "Analytics", path: "/admin/analytics", icon: <FiTrendingUp size={20} /> },
  ];

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <Loading />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans overflow-hidden">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-2xl flex-shrink-0 z-20">
        
        {/* Brand Header */}
        <div className="h-20 flex items-center px-6 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-900/20">
              <FiLayout size={24} />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight">ISDN Admin</h1>
              <p className="text-xs text-slate-400 uppercase tracking-widest">Head Office</p>
            </div>
          </div>
        </div>

        {/* User Info (Mini Profile) */}
        <div className="px-6 py-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-bold border-2 border-slate-600">
                    {user?.firstName?.charAt(0) || "A"}
                </div>
                <div className="overflow-hidden">
                    <p className="text-sm font-semibold truncate">{user?.firstName} {user?.lastName}</p>
                    <p className="text-xs text-green-400 flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        Online
                    </p>
                </div>
            </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          <p className="px-3 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Management</p>
          
          {menuItems.map((item) => {
            const isActive = path.includes(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group ${
                  isActive 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-900/20" 
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span className={isActive ? "text-white" : "text-slate-500 group-hover:text-white transition-colors"}>
                    {item.icon}
                </span>
                <span className="font-medium text-sm">{item.name}</span>
                {isActive && <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full"></div>}
              </Link>
            );
          })}

          <div className="pt-6 mt-6 border-t border-slate-800">
             <p className="px-3 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Quick Actions</p>
             <Link
                to="/admin/add-product"
                className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                  path.includes("/add-product")
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <FiPlusSquare size={20} />
                <span className="font-medium text-sm">Add New Item</span>
              </Link>
          </div>
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950">
            <Link 
                to="/" 
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-3 px-2 py-1 transition-colors text-sm"
            >
                <FiHome size={16} /> Visit Storefront
            </Link>
            <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white px-4 py-2.5 rounded-lg transition-all duration-200 text-sm font-bold border border-red-900/30 hover:border-red-600"
            >
                <FiLogOut size={16} /> Sign Out
            </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-100 overflow-hidden relative">
        
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-8 z-10">
            <h2 className="text-xl font-bold text-slate-800">
                {path.includes("products") && "Inventory Management"}
                {path.includes("users") && "Retail Partner Directory"}
                {path.includes("orders") && "Order Processing"}
                {path.includes("reviews") && "Quality Assurance Reports"}
                {path.includes("add-product") && "New Inventory Item"}
                {path.includes("edit-product") && "Update Item Details"}
                {path === "/admin" && "Dashboard Overview"}
                {path.includes("analytics") && "Key Performance Indicators"}
            </h2>
            <div className="text-sm text-slate-500">
                <span className="font-medium text-slate-900">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
        </header>

        {/* Content Scroll Area */}
        <div className="flex-1 overflow-y-auto p-8 relative">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
            
            <AnimatePresence mode="wait">
                <motion.div
                    key={location.pathname}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="relative z-10"
                >
                    <Routes>
                        <Route path="/products" element={<AdminProductsPage />} />
                        <Route path="/users" element={<AdminUserPage />} />
                        <Route path="/orders" element={<AdminOrdersPage />} />
                        <Route path="/reviews" element={<AdminReviewsPage />} />
                        <Route path="/add-product" element={<AddProductPage />} />
                        <Route path="/edit-product" element={<EditProductPage />} />
                        {/* Default Route Redirect */}
                        <Route path="*" element={<AdminProductsPage />} /> 
                        <Route path="/analytics" element={<AdminKPIPage />} />
                    </Routes>
                </motion.div>
            </AnimatePresence>
        </div>
      </main>
    </div>
  );
}