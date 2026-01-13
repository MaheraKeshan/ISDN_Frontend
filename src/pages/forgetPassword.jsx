/* eslint-disable no-unused-vars */
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiMail, FiLock, FiKey, FiArrowLeft, FiCheckCircle } from "react-icons/fi";

export default function ForgetPasswordPage() {
    const [step, setStep] = useState(1); // 1: Email, 2: OTP & Reset
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();

    // Step 1: Send OTP
    async function sendOtp(e) {
        e.preventDefault();
        if (!email) return toast.error("Please enter your email");

        setIsLoading(true);
        try {
            const response = await axios.post(import.meta.env.VITE_BACKEND_URL + "users/sent-otp", { email });
            toast.success("OTP sent! Check your inbox.");
            setStep(2);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Failed to send OTP");
        } finally {
            setIsLoading(false);
        }
    }

    // Step 2: Verify & Reset
    async function verifyAndReset(e) {
        e.preventDefault();
        
        if (!otp || !newPassword || !confirmPassword) {
            return toast.error("Please fill all fields");
        }
        if (newPassword !== confirmPassword) {
            return toast.error("Passwords do not match");
        }

        setIsLoading(true);
        try {
            const otpInNumberFormat = parseInt(otp, 10);
            await axios.post(import.meta.env.VITE_BACKEND_URL + "users/reset-password", {
                email,
                otp: otpInNumberFormat,
                newPassword,
            });
            
            toast.success("Password reset successfully!");
            navigate("/login");
            
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Invalid OTP or Error");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200 font-sans p-4 relative overflow-hidden">
            
            {/* Background Blobs for Glass Effect */}
            <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
            <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="relative w-full max-w-md bg-white/40 backdrop-blur-xl border border-white/50 p-8 rounded-3xl shadow-2xl"
            >
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
                        {step === 1 ? <FiLock size={30} /> : <FiKey size={30} />}
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        {step === 1 ? "Forgot Password?" : "Reset Password"}
                    </h2>
                    <p className="text-slate-500 text-sm mt-2">
                        {step === 1 
                            ? "Enter your email to receive a verification code." 
                            : `Enter the code sent to ${email}`
                        }
                    </p>
                </div>

                <AnimatePresence mode="wait">
                    {step === 1 ? (
                        <motion.form 
                            key="step1"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            onSubmit={sendOtp} 
                            className="space-y-6"
                        >
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-600 uppercase ml-1">Email Address</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                        <FiMail size={18} />
                                    </div>
                                    <input
                                        type="email"
                                        placeholder="name@islandlink.lk"
                                        className="w-full pl-11 pr-4 py-3.5 bg-white/60 border border-white/50 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/80 transition-all shadow-sm backdrop-blur-sm"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={isLoading}
                                className="w-full py-3.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:shadow-blue-500/40 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
                            >
                                {isLoading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : "Send Reset Code"}
                            </button>
                        </motion.form>
                    ) : (
                        <motion.form 
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            onSubmit={verifyAndReset} 
                            className="space-y-5"
                        >
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-600 uppercase ml-1">OTP Code</label>
                                <input
                                    type="text"
                                    placeholder="Enter 6-digit code"
                                    className="w-full px-4 py-3.5 bg-white/60 border border-white/50 rounded-xl text-center text-xl font-bold tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all shadow-sm"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    maxLength={6}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-600 uppercase ml-1">New Password</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3.5 bg-white/60 border border-white/50 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all shadow-sm"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-600 uppercase ml-1">Confirm Password</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3.5 bg-white/60 border border-white/50 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all shadow-sm"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <button 
                                type="submit" 
                                disabled={isLoading}
                                className="w-full py-3.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all disabled:opacity-70 flex justify-center items-center gap-2"
                            >
                                {isLoading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <FiCheckCircle size={18} /> Reset Password
                                    </>
                                )}
                            </button>

                            <button 
                                type="button"
                                onClick={() => setStep(1)}
                                className="w-full py-3 text-slate-500 font-medium hover:text-slate-700 transition-colors text-sm"
                            >
                                Change Email / Resend
                            </button>
                        </motion.form>
                    )}
                </AnimatePresence>

                <div className="mt-8 pt-6 border-t border-slate-200/60 text-center">
                    <Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors">
                        <FiArrowLeft /> Back to Login
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}