/* eslint-disable no-unused-vars */
import { useEffect, useState } from 'react'
import axios from 'axios'
import ProductCard from '../../components/productCard'
import { motion, AnimatePresence } from 'framer-motion'
import { FiSearch, FiFilter, FiPackage } from 'react-icons/fi' // Added icons
import Loading from '../../components/loading' // Assuming you have a loading component

export default function ProductPage() {
    const [products, setProducts] = useState([])
    const [filteredProducts, setFilteredProducts] = useState([]) // State for search
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [searchQuery, setSearchQuery] = useState("") // Search state

    useEffect(() => {  
        const fetchProducts = async () => {
            try {
                // Ensure this matches your backend route
                const response = await axios.get(import.meta.env.VITE_BACKEND_URL + "products")
                setProducts(response.data)
                setFilteredProducts(response.data) // Initialize filtered list
            } catch (err) {
                setError(err.message)
            } finally {
                setIsLoading(false)
            }
        }
        
        fetchProducts()
    }, [])

    // Handle Search Logic
    useEffect(() => {
        const results = products.filter(product =>
            product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (product.productId && product.productId.toLowerCase().includes(searchQuery.toLowerCase()))
        );
        setFilteredProducts(results);
    }, [searchQuery, products]);

    // Animation variants
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05
            }
        }
    }

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-50">
                <div className="bg-white border-l-4 border-red-500 text-slate-700 px-8 py-6 rounded-lg shadow-lg max-w-md text-center">
                    <h3 className="text-xl font-bold text-red-600 mb-2">System Error</h3>
                    <p>{error}</p>
                    <button 
                        onClick={() => window.location.reload()} 
                        className="mt-4 bg-slate-800 text-white px-4 py-2 rounded hover:bg-slate-700 transition"
                    >
                        Retry Connection
                    </button>
                </div>
            </div>
        )
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-50">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-4 text-slate-600 font-semibold animate-pulse">Syncing Inventory...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 pt-24 font-sans">
            <div className="max-w-7xl mx-auto">
                
                {/* Page Header & Search */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                                Wholesale Catalog
                            </span>
                        </div>
                        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
                            Inventory Items
                        </h1>
                        <p className="mt-2 text-lg text-slate-500">
                            Browse and order stock for your retail outlet.
                        </p>
                    </motion.div>

                    {/* Search Bar */}
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="w-full md:w-96"
                    >
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FiSearch className="text-slate-400" />
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm shadow-sm transition-all"
                                placeholder="Search by Name or SKU..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </motion.div>
                </div>

                {/* Product Grid */}
                <AnimatePresence>
                    {filteredProducts.length > 0 ? (
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="show"
                            className="grid grid-cols-1 gap-y-8 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8"
                        >
                            {filteredProducts.map((product) => (
                                <motion.div key={product._id || product.productId} variants={item} layout>
                                    <ProductCard product={product} />
                                </motion.div>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }}
                            className="text-center py-24 bg-white rounded-2xl border border-dashed border-slate-300"
                        >
                            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FiPackage className="text-4xl text-slate-300" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-700">No Items Found</h3>
                            <p className="text-slate-500 mt-1">
                                We couldn't find any inventory matching "{searchQuery}".
                            </p>
                            <button 
                                onClick={() => setSearchQuery("")}
                                className="mt-4 text-blue-600 font-semibold hover:underline"
                            >
                                Clear Search
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Floating Filter Button (Optional for B2B) */}
                <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="fixed bottom-8 right-8 z-40"
                >
                    <button className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-6 rounded-full shadow-xl flex items-center gap-2 border border-slate-700">
                        <FiFilter className="w-5 h-5" />
                        <span>Filter Categories</span>
                    </button>
                </motion.div>
            </div>
        </div>
    )
}