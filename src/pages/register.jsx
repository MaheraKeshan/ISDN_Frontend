/* eslint-disable no-unused-vars */
import axios from "axios";
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiUser, FiMail, FiLock, FiArrowRight } from "react-icons/fi";
import { TbCubeSend } from "react-icons/tb"; // ✅ New Icon

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    async function handleRegister(e) {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            await axios.post(import.meta.env.VITE_BACKEND_URL + "users", formData);
            toast.success("Registration successful!");
            navigate('/login');
        } catch (e) {
            toast.error(e.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    const container = {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
    };

    return (
        <div className="w-full min-h-screen relative flex justify-center md:justify-end items-center px-4 md:pr-16 lg:pr-24 font-sans overflow-hidden">
            
            {/* Background Image (Unchanged) */}
            <div 
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: `url('https://images.unsplash.com/photo-1580674285054-bed31e145f59?q=80&w=2070&auto=format&fit=crop')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <div className="absolute inset-0 bg-blue-900/40 mix-blend-multiply"></div>
            </div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.95, x: 50 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md relative z-10"
            >
                {/* Glassmorphism Card */}
                <motion.div 
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20"
                >
                    {/* ✅ UPDATED HEADER WITH NEW LOGO */}
                    <motion.div className="text-center mb-8 flex flex-col items-center" variants={item}>
                        
                        {/* New Layered Logo */}
                        <div className="relative w-14 h-14 mb-4">
                            {/* Background Layer */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-blue-300 to-indigo-400 rounded-xl shadow-lg transform rotate-6 opacity-80"></div>
                            {/* Foreground Layer */}
                            <div className="relative w-full h-full bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center text-white shadow-2xl z-10">
                                <TbCubeSend size={32} strokeWidth={1.5} />
                            </div>
                        </div>

                        <h1 className="text-3xl font-extrabold text-white tracking-tight">Partner Registration</h1>
                        <p className="mt-2 text-blue-100 text-sm font-medium">Join the IslandLink Supply Network</p>
                    </motion.div>

                    {/* Form (Unchanged) */}
                    <motion.form onSubmit={handleRegister} className="space-y-5" variants={container}>
                        
                        <motion.div variants={item} className="grid grid-cols-2 gap-4">
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FiUser className="h-5 w-5 text-gray-200 group-focus-within:text-white transition-colors" />
                                </div>
                                <input
                                    name="firstName"
                                    onChange={handleChange}
                                    value={formData.firstName}
                                    placeholder="First Name"
                                    className="w-full pl-10 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none transition backdrop-blur-sm"
                                    required
                                />
                            </div>

                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FiUser className="h-5 w-5 text-gray-200 group-focus-within:text-white transition-colors" />
                                </div>
                                <input
                                    name="lastName"
                                    onChange={handleChange}
                                    value={formData.lastName}
                                    placeholder="Last Name"
                                    className="w-full pl-10 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none transition backdrop-blur-sm"
                                    required
                                />
                            </div>
                        </motion.div>

                        <motion.div variants={item}>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FiMail className="h-5 w-5 text-gray-200 group-focus-within:text-white transition-colors" />
                                </div>
                                <input
                                    name="email"
                                    type="email"
                                    onChange={handleChange}
                                    value={formData.email}
                                    placeholder="Business Email Address"
                                    className="w-full pl-10 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none transition backdrop-blur-sm"
                                    required
                                />
                            </div>
                        </motion.div>

                        <motion.div variants={item}>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FiLock className="h-5 w-5 text-gray-200 group-focus-within:text-white transition-colors" />
                                </div>
                                <input
                                    name="password"
                                    type="password"
                                    onChange={handleChange}
                                    value={formData.password}
                                    placeholder="Password (Min 6 chars)"
                                    className="w-full pl-10 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none transition backdrop-blur-sm"
                                    required
                                    minLength="6"
                                />
                            </div>
                        </motion.div>

                        <motion.div variants={item} className="pt-4">
                            <motion.button
                                type="submit"
                                disabled={isSubmitting}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed backdrop-blur-sm"
                            >
                                {isSubmitting ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>Create Account <FiArrowRight className="ml-2" /></>
                                )}
                            </motion.button>
                        </motion.div>
                    </motion.form>

                    {/* Footer */}
                    <motion.div className="mt-8 text-center" variants={item}>
                        <p className="text-gray-200 text-sm">
                            Already a partner?{' '}
                            <button
                                onClick={() => navigate('/login')}
                                className="text-white font-bold hover:text-blue-300 underline underline-offset-2 transition-colors focus:outline-none"
                            >
                                Sign in to Portal
                            </button>
                        </p>
                    </motion.div>
                </motion.div>
            </motion.div>
        </div>
    );
}