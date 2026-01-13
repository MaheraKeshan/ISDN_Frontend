/* eslint-disable no-unused-vars */
import { useState } from "react";
import axios from "axios"; // Import Axios for real API call
import { motion, AnimatePresence } from "framer-motion";
import { 
  FiSearch, 
  FiPackage, 
  FiTruck, 
  FiCheckCircle, 
  FiMapPin, 
  FiClock, 
  FiPhone,
  FiAlertCircle,
  FiUser
} from "react-icons/fi";

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [trackingData, setTrackingData] = useState(null);
  const [error, setError] = useState("");

  // ✅ Real API Call
  const handleTrack = async (e) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setLoading(true);
    setError("");
    setTrackingData(null);

    try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}orders/track/${orderId}`);
        setTrackingData(res.data);
    } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Order ID not found or network error.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-800 pt-20 font-sans">
      
      {/* Hero / Search Section */}
      <section className="bg-gradient-to-b from-slate-900 to-blue-900 text-white py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-blue-800/50 border border-blue-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
              <FiMapPin /> Real-Time GPS Tracking
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold mb-6">Track Your Shipment</h1>
            <p className="text-blue-100 mb-8 text-lg">
              Enter your Order ID (e.g., CBC00001) to see live delivery status.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleTrack} className="relative max-w-xl mx-auto">
              <input 
                type="text" 
                placeholder="Enter Tracking Number / Order ID" 
                className="w-full pl-6 pr-14 py-4 rounded-xl text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/50 shadow-2xl"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              />
              <button 
                type="submit"
                className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-700 text-white px-6 rounded-lg font-bold transition-all flex items-center justify-center"
                disabled={loading}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <FiSearch size={20} />
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Results Section */}
      <div className="max-w-screen-xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          
          {/* Error State */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-200 text-red-600 p-6 rounded-xl flex items-center justify-center gap-3 max-w-xl mx-auto"
            >
              <FiAlertCircle size={24} />
              <span className="font-semibold">{error}</span>
            </motion.div>
          )}

          {/* Success / Tracking Data State */}
          {trackingData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="grid lg:grid-cols-3 gap-8"
            >
              {/* Left Column: Status & Timeline */}
              <div className="lg:col-span-1 space-y-6">
                
                {/* Status Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Status</span>
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase">
                      {trackingData.status}
                    </span>
                  </div>
                  <h2 className="text-3xl font-extrabold text-slate-800 mb-1">{trackingData.eta}</h2>
                  <p className="text-slate-500 text-sm">Estimated Arrival Time</p>
                </div>

                {/* Timeline Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="font-bold text-lg mb-6">Shipment Progress</h3>
                  <div className="space-y-8 relative pl-2">
                    {/* Vertical Line */}
                    <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-100"></div>

                    {trackingData.timeline.map((step, index) => (
                      <div key={index} className="relative flex gap-4">
                        <div className={`relative z-10 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          step.completed 
                            ? "bg-green-500 border-green-500 text-white" 
                            : step.current 
                            ? "bg-blue-600 border-blue-600 text-white animate-pulse" 
                            : "bg-white border-slate-300"
                        }`}>
                          {step.completed && <FiCheckCircle size={12} />}
                          {step.current && <div className="w-2 h-2 bg-white rounded-full"></div>}
                        </div>
                        <div>
                          <p className={`font-bold text-sm ${step.current ? "text-blue-600" : "text-slate-800"}`}>
                            {step.status}
                          </p>
                          <p className="text-xs text-slate-400">{step.date || "Pending"}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Driver Details (Dynamic) */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="font-bold text-lg mb-4">Driver Details</h3>
                  
                  {trackingData.driver && trackingData.driver.name !== "Pending Assignment" ? (
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                          <FiTruck size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{trackingData.driver.name}</p>
                          <p className="text-xs text-slate-500">{trackingData.driver.vehicle}</p>
                        </div>
                        <button className="ml-auto bg-green-100 text-green-700 p-2 rounded-full hover:bg-green-200 transition">
                          <FiPhone size={18} />
                        </button>
                      </div>
                  ) : (
                      <div className="flex items-center gap-4 opacity-50">
                        <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                          <FiUser size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-500">Pending Assignment</p>
                          <p className="text-xs text-slate-400">Driver details will appear here soon.</p>
                        </div>
                      </div>
                  )}
                </div>
              </div>

              {/* Right Column: Map Visualization */}
              <div className="lg:col-span-2">
                <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 h-full min-h-[500px] flex flex-col">
                  {/* Map Header */}
                  <div className="px-4 py-3 flex justify-between items-center border-b border-slate-50">
                    <div className="flex items-center gap-2">
                      <FiMapPin className="text-red-500" />
                      <span className="font-bold text-sm">Live GPS View</span>
                    </div>
                    <span className="text-xs text-slate-400">Updated just now</span>
                  </div>
                  
                  {/* Actual Map Placeholder */}
                  <div className="flex-1 bg-slate-100 relative rounded-xl overflow-hidden group">
                    <iframe
                      title="Tracking Map"
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126743.58585973686!2d79.82118596645312!3d6.921838637728476!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae253d10f7a7003%3A0x320b2e4d32d3838d!2sColombo%2C%20Sri%20Lanka!5e0!3m2!1sen!2slk!4v1701234567890!5m2!1sen!2slk" // Placeholder
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      className="grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
                    ></iframe>
                    
                    {/* Simulated "Truck" Marker Overlay */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <div className="relative">
                        <div className="w-16 h-16 bg-blue-500/20 rounded-full animate-ping absolute inset-0"></div>
                        <div className="relative bg-blue-600 text-white p-3 rounded-full shadow-xl border-2 border-white">
                          <FiTruck size={24} />
                        </div>
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-slate-800 text-white text-xs py-1 px-3 rounded shadow-lg whitespace-nowrap">
                          {trackingData.status}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Empty State / Prompt */}
          {!trackingData && !loading && !error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-center py-20"
            >
              <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <FiPackage className="text-slate-300 text-5xl" />
              </div>
              <h3 className="text-xl font-bold text-slate-700 mb-2">Ready to Track</h3>
              <p className="text-slate-400 max-w-sm mx-auto">
                Please enter your unique Order ID found on your invoice or confirmation email.
              </p>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}