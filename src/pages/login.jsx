/* eslint-disable no-unused-vars */
import axios from "axios";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import { GrGoogle } from "react-icons/gr";
import { FiMail, FiLock, FiPackage } from "react-icons/fi"; 
import { useGoogleLogin } from "@react-oauth/google";
import { motion } from "framer-motion"; 
import { TbCubeSend } from "react-icons/tb"; // ✅ New Icon Import

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false); 
    const navigate = useNavigate();

    const handleRedirect = (role) => {
        switch(role) {
            case "admin": navigate("/admin"); break;
            case "rdc_staff": navigate("/staff/rdc"); break;
            case "logistics": navigate("/staff/logistics"); break;
            default: navigate("/"); 
        }
    };

    const googleLogin = useGoogleLogin({
        onSuccess: async (response) => {
            const accessToken = response.access_token;
            try {
                setIsLoading(true);
                const res = await axios.post(import.meta.env.VITE_BACKEND_URL + "users/login/google", { accessToken });
                toast.success("Welcome back to ISDN!");
                localStorage.setItem("token", res.data.token);
                localStorage.setItem("user", JSON.stringify(res.data.user)); 
                handleRedirect(res.data.role);
            } catch (error) {
                toast.error(error.response?.data?.message || "Google login failed");
            } finally {
                setIsLoading(false);
            }
        }
    });

    async function handleLogin(e) {
        if(e) e.preventDefault();
        if(!email || !password) return toast.error("Please fill in all fields");

        try {
            setIsLoading(true);
            const response = await axios.post(import.meta.env.VITE_BACKEND_URL + "users/login", { email, password });
            toast.success("Login successful");
            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data.user)); 
            handleRedirect(response.data.role);
        } catch (e) {
            toast.error(e.response?.data?.message || "Invalid credentials");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="w-full min-h-screen flex font-sans">
            
            {/* Left Side - Image (Unchanged) */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-blue-900">
                <div className="absolute inset-0 z-0">
                    <img 
                        src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=2070&auto=format&fit=crop" 
                        alt="Logistics Warehouse" 
                        className="w-full h-full object-cover opacity-40 mix-blend-overlay"
                    />
                </div>
                <div className="relative z-10 w-full h-full flex flex-col justify-between p-16 text-white">
                    <div className="flex items-center gap-2">
                        {/* Static Logo for Sidebar (can keep simple or update) */}
                        <div className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center border border-white/20">
                            <TbCubeSend size={24} />
                        </div>
                        <span className="text-2xl font-extrabold tracking-tight">ISDN</span>
                    </div>
                    <div className="mb-10">
                        <h1 className="text-5xl font-bold mb-6 leading-tight">Smart Distribution <br/> for a Connected Island.</h1>
                        <p className="text-blue-200 text-lg max-w-md leading-relaxed">Manage your inventory, track deliveries in real-time, and automate your supply chain.</p>
                    </div>
                    <div className="flex gap-4 text-sm text-blue-300 font-medium">
                        <span>© 2025 IslandLink</span>
                        <span>Privacy Policy</span>
                        <span>Terms of Service</span>
                    </div>
                </div>
            </div>

            {/* Right Side - Glassmorphism Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200">
                
                <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                <div className="absolute bottom-1/4 left-1/2 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="relative w-full max-w-md bg-white/40 backdrop-blur-xl p-8 sm:p-10 rounded-3xl shadow-2xl border border-white/50"
                >
                    {/* ✅ UPDATED HEADER WITH NEW LOGO */}
                    <div className="text-center mb-8 flex flex-col items-center">
                        <div className="lg:hidden flex justify-center mb-4">
                             {/* New Layered Logo for Mobile View */}
                             <div className="relative w-14 h-14">
                                <div className="absolute inset-0 bg-gradient-to-tr from-blue-300 to-indigo-400 rounded-xl shadow-lg transform rotate-6 opacity-80"></div>
                                <div className="relative w-full h-full bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center text-white shadow-2xl z-10">
                                    <TbCubeSend size={30} strokeWidth={1.5} />
                                </div>
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold text-slate-800 mb-2">Portal Access</h2>
                        <p className="text-slate-500 font-medium">Welcome back, please login.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600 uppercase ml-1">Email Address</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                    <FiMail size={18} />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@islandlink.lk"
                                    required
                                    className="w-full pl-11 pr-4 py-3.5 bg-white/60 border border-white/50 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/80 transition-all shadow-sm backdrop-blur-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-xs font-bold text-slate-600 uppercase">Password</label>
                                <Link to="/forget-password" class="text-xs font-bold text-blue-600 hover:text-blue-700">Forgot?</Link>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                    <FiLock size={18} />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    className="w-full pl-11 pr-4 py-3.5 bg-white/60 border border-white/50 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/80 transition-all shadow-sm backdrop-blur-sm"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3.5 bg-blue-600/90 hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 transform hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center backdrop-blur-md"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : "Sign In"}
                        </button>
                    </form>

                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-300/50"></div>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="px-4 bg-transparent text-slate-500 font-bold">Or continue with</span>
                        </div>
                    </div>

                    <button
                        onClick={() => { if (!isLoading) googleLogin(); }}
                        disabled={isLoading}
                        className="w-full py-3.5 bg-white/70 hover:bg-white text-slate-700 font-bold border border-white/60 rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-3 backdrop-blur-sm"
                    >
                        <GrGoogle className="text-xl text-red-500" />
                        <span>Sign in with Google</span>
                    </button>

                    <p className="mt-8 text-center text-sm text-slate-600">
                        New Retail Partner?{" "}
                        <Link to="/register" className="text-blue-700 font-bold hover:underline transition">
                            Apply for an account
                        </Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
}