/* eslint-disable no-unused-vars */
import { Route, Routes, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
    Truck,          // For Delivery
    Package,        // For Products
    BarChart3,      // For Dashboard/Stats
    ChevronRight,
    Star,
    Clock,          // For Real-time updates
    MapPin,         // For GPS Tracking
    ShieldCheck     // For Secure payments
} from "lucide-react";

// Assuming these components exist in your project structure
import Header from "../components/header";
import ProductPage from "./client/productPage";
import ProductOverviewPage from "./client/productOverviewPage";
import CartPage from "./client/cart";
import CheckoutPage from "./client/checkOut";
import SearchProductPage from "./client/searchProducts";
import AboutPage from "./client/about";
import ContactPage from "./client/contact";
import ProductReviewsPage from "./client/reviews";
import TrackOrderPage from "./client/TrackOrderPage";
import CustomerOrderPage from "./client/CustomerOrderPage";

export default function HomePage() {
    return (
        <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800 overflow-x-hidden font-sans">
        <Header />

        <main className="flex-1 w-full">
            <Routes>
            <Route path="/" element={<HomeLanding />} />
            <Route path="/products" element={<ProductPage />} />
            <Route path="/about" element={<AboutPage />} /> 
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/overview/:id" element={<ProductOverviewPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/search" element={<SearchProductPage />} />
            <Route path="/review" element={<ProductReviewsPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} /> {/* Placeholder for Track Order Page */}
            <Route path="/customer-order" element={<CustomerOrderPage />} /> {/* Placeholder for Customer Orders Page */}
            </Routes>
        </main>
        </div>
    );
}

function HomeLanding() {
    return (
        <>
        {/* Hero Section - B2B Logistics Theme */}
        <section className="relative bg-gradient-to-br from-blue-900 via-slate-800 to-slate-900 text-white overflow-hidden">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=2070&auto=format&fit=crop')] opacity-20 bg-cover bg-center"></div>
            </div>
            
            <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 flex flex-col md:flex-row items-center relative z-10"
            >
            <div className="md:w-1/2 text-center md:text-left mb-12 md:mb-0">
                <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="inline-block px-4 py-1.5 mb-4 text-xs font-bold tracking-wider text-blue-200 uppercase bg-blue-900/50 border border-blue-700 rounded-full"
                >
                Island-wide Distribution Network
                </motion.div>

                <motion.h1 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight"
                >
                Supply Chain <span className="text-blue-400">Simplified.</span>
                </motion.h1>
                
                <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="text-lg md:text-xl text-slate-300 max-w-xl mx-auto md:mx-0 mb-8 leading-relaxed"
                >
                Empowering 5,000+ retail outlets with real-time ordering, automated inventory, and next-day delivery across the island.
                </motion.p>
                
                <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start"
                >
                <Link
                    to="/products"
                    className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-lg shadow-lg hover:shadow-blue-500/25 transform hover:-translate-y-1 transition-all duration-300"
                >
                    <Package size={22} />
                    Browse Catalog
                </Link>
                <Link
                    to="/contact"
                    className="inline-flex items-center justify-center gap-2 bg-transparent text-white border border-slate-600 hover:border-white font-bold py-4 px-8 rounded-lg transition-all duration-300"
                >
                    Partner With Us
                    <ChevronRight size={18} />
                </Link>
                </motion.div>
            </div>
            
            <motion.div 
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="md:w-1/2 relative pl-0 md:pl-10"
            >
                <div className="relative rounded-xl overflow-hidden shadow-2xl border border-slate-700">
                <img 
                    src="https://images.unsplash.com/photo-1553413077-190dd305871c?q=80&w=1470&auto=format&fit=crop" 
                    alt="Distribution Center" 
                    className="w-full h-[450px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
                </div>
                
                {/* Floating Stats Card 1 */}
                <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="absolute -bottom-6 -left-6 bg-white text-slate-900 p-5 rounded-lg shadow-xl"
                >
                <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-2.5 rounded-full">
                    <Clock className="text-green-600" size={24} />
                    </div>
                    <div>
                    <p className="font-bold text-lg">24 - 48 Hrs</p>
                    <p className="text-xs text-slate-500 font-medium">Delivery Guarantee</p>
                    </div>
                </div>
                </motion.div>

                {/* Floating Stats Card 2 */}
                <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.5 }}
                className="absolute top-10 -right-4 bg-blue-600 text-white p-4 rounded-lg shadow-lg"
                >
                <div className="flex flex-col items-center">
                    <span className="font-bold text-2xl">5</span>
                    <span className="text-xs uppercase tracking-wider text-blue-100">Regional Centers</span>
                </div>
                </motion.div>
            </motion.div>
            </motion.div>
        </section>

        {/* Categories / Best Sellers Section */}
        <section className="py-20 bg-white">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="flex justify-between items-end mb-12"
            >
                <div>
                <h2 className="text-3xl font-bold text-slate-900">Popular Wholesale Items</h2>
                <p className="text-slate-500 mt-2">High-demand FMCG products ready for bulk order.</p>
                </div>
                <Link to="/products" className="hidden md:flex items-center text-blue-600 font-semibold hover:text-blue-800 transition-colors">
                View All Inventory <ChevronRight size={16} />
                </Link>
            </motion.div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1, duration: 0.6 }}
                >
                {/* Product 1: Cleaning */}
                <ProductCard 
                    name="Sunlight Soap (Box of 24)" 
                    category="Home Care"
                    price="Rs. 3,600" 
                    stock="In Stock"
                    image="https://images.unsplash.com/photo-1584634731339-252c581abfc5?q=80&w=1475&auto=format&fit=crop" 
                />
                </motion.div>
                
                <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, duration: 0.6 }}
                >
                {/* Product 2: Food */}
                <ProductCard 
                    name="Munchee Biscuits Assorted" 
                    category="Packaged Food"
                    price="Rs. 4,200" 
                    stock="Low Stock"
                    image="https://images.unsplash.com/photo-1558961363-fa8fdf82db35?q=80&w=1530&auto=format&fit=crop" 
                />
                </motion.div>
                
                <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, duration: 0.6 }}
                >
                {/* Product 3: Beverage */}
                <ProductCard 
                    name="Coca Cola 1.5L (Pack of 6)" 
                    category="Beverages"
                    price="Rs. 2,100" 
                    stock="In Stock"
                    image="https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=1470&auto=format&fit=crop" 
                />
                </motion.div>
                
                <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, duration: 0.6 }}
                >
                {/* Product 4: Personal Care */}
                <ProductCard 
                    name="Lifebuoy Handwash 5L" 
                    category="Personal Care"
                    price="Rs. 1,850" 
                    stock="In Stock"
                    image="https://images.unsplash.com/photo-1585842378081-5c0203acf740?q=80&w=1470&auto=format&fit=crop" 
                />
                </motion.div>
            </div>
            </div>
        </section>
        
        {/* Why Partner With ISDN */}
        <section className="bg-slate-50 py-20 border-y border-slate-200">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-slate-900">Why Partner With IslandLink?</h2>
                <p className="text-slate-500 mt-2">Modernizing distribution with technology.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
                <FeatureHighlight 
                icon={<MapPin className="text-blue-600"/>} 
                title="Real-Time GPS Tracking" 
                description="Track your bulk orders from our RDC to your doorstep with live GPS integration." 
                />
                <FeatureHighlight 
                icon={<BarChart3 className="text-blue-600"/>} 
                title="Smart Inventory Sync" 
                description="Our centralized system ensures you never order out-of-stock items. Live updates across 5 RDCs." 
                />
                <FeatureHighlight 
                icon={<ShieldCheck className="text-blue-600"/>} 
                title="Automated Billing" 
                description="Get digital invoices instantly and pay securely online. No more manual paperwork." 
                />
            </div>
            </div>
        </section>
        </>
    );
}

// Updated Product Card for B2B Context
function ProductCard({ name, category, price, stock, image }) {
    return (
        <motion.div 
        whileHover={{ y: -5 }}
        className="group relative bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200"
        >
        <div className="relative h-48 bg-slate-100 overflow-hidden">
            <img 
            src={image} 
            alt={name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
            />
            <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-slate-700">
            {category}
            </div>
        </div>
        
        <div className="p-4">
            <h3 className="font-semibold text-slate-900 mb-1 leading-tight">{name}</h3>
            <div className="flex justify-between items-center mt-2">
            <span className="text-blue-600 font-bold">{price}</span>
            <span className={`text-xs px-2 py-1 rounded-full ${stock === 'In Stock' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                {stock}
            </span>
            </div>
        </div>
        
        <Link 
            to="/products" 
            className="absolute inset-0 z-10"
            aria-label={`View ${name}`}
        ></Link>
        </motion.div>
    );
}

// Feature Highlight Component
function FeatureHighlight({ icon, title, description }) {
    return (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all">
        <div className="flex items-center justify-center h-14 w-14 rounded-lg bg-blue-50 mb-6 mx-auto md:mx-0">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-3 text-center md:text-left">{title}</h3>
        <p className="text-slate-500 leading-relaxed text-center md:text-left">{description}</p>
        </div>
    );
}

// 404 Page (Unchanged functionality, just styling tweak)
function NotFoundPage() {
    return (
        <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-32 px-4"
        >
        <h2 className="text-8xl font-black text-slate-200 mb-4">404</h2>
        <p className="text-xl text-slate-600 mb-8">Page not found in the system.</p>
        <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-blue-600 font-bold hover:underline"
        >
            Return to Dashboard
        </Link>
        </motion.div>
    );
}