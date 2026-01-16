/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { 
  FiMap, 
  FiTruck, 
  FiUser, 
  FiLogOut, 
  FiNavigation,
  FiCheckCircle,
  FiClock,
  FiX,
  FiPlusCircle,
  FiSave
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Loading from "../../components/loading";

export default function LogisticsPage() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("fleet"); // Default to fleet to see assignments
  const [loading, setLoading] = useState(true);
  
  // Data States
  const [activeDeliveries, setActiveDeliveries] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]); 
  const [drivers, setDrivers] = useState([]); 

  // Modal States
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [addDriverModalOpen, setAddDriverModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // New Driver Form State
  const [newDriver, setNewDriver] = useState({
    name: "",
    vehicleNo: "",
    licenseNo: "",
    phone: ""
  });

  const navigate = useNavigate();

  // 1. SECURITY & INIT
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }

    const init = async () => {
        try {
            const userRes = await axios.get(import.meta.env.VITE_BACKEND_URL + "users/", {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!["logistics", "admin"].includes(userRes.data.role)) {
                toast.error("Access Restricted");
                navigate("/");
                return;
            }
            setUser(userRes.data);
            await refreshData(token);

        } catch (error) {
            console.error(error);
            localStorage.removeItem("token");
            navigate("/login");
        } finally {
            setLoading(false);
        }
    };

    init();
  }, [navigate]);

  // 2. DATA REFRESH (Fixed Filter Logic)
  const refreshData = async (token) => {
    try {
        const [ordersRes, driversRes] = await Promise.all([
            axios.get(import.meta.env.VITE_BACKEND_URL + "orders", { headers: { Authorization: `Bearer ${token}` } }),
            axios.get(import.meta.env.VITE_BACKEND_URL + "drivers", { headers: { Authorization: `Bearer ${token}` } })
        ]);

        const allOrders = ordersRes.data || [];
        
        // 1. Active Deliveries
        setActiveDeliveries(allOrders.filter(o => ["dispatched", "in transit"].includes(o.status.toLowerCase())));

        // 2. Pending Assignment (FIXED)
        // ✅ Added "Pending Assignment" to the check list to match your backend default
        const unassignedOrders = allOrders.filter(o => {
            const isProcessing = o.status.toLowerCase() === "processing";
            const driverName = o.driver?.name || "";
            
            const isUnassigned = !o.driver || !driverName || 
                                 ["Pending", "Pending Assignment", "Assigning..."].includes(driverName);
            
            return isProcessing && isUnassigned;
        });
        
        setPendingOrders(unassignedOrders);
        setDrivers(driversRes.data || []);

    } catch (e) {
        console.error("Data refresh failed", e);
        toast.error("Failed to load data");
    }
  };

  // 3. ADD DRIVER ACTION
  const handleAddDriver = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
        await axios.post(
            import.meta.env.VITE_BACKEND_URL + "drivers/add",
            newDriver,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("New driver registered successfully");
        setAddDriverModalOpen(false);
        setNewDriver({ name: "", vehicleNo: "", licenseNo: "", phone: "" }); // Reset form
        refreshData(token);
    } catch (error) {
        toast.error(error.response?.data?.message || "Failed to add driver");
    }
  };

  const handleAssignDriver = async (driverId) => {
    const token = localStorage.getItem("token");
    try {
        await axios.post(
            import.meta.env.VITE_BACKEND_URL + "drivers/assign",
            { orderId: selectedOrder.orderId, driverId }, 
            { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Driver assigned successfully");
        setAssignModalOpen(false);
        refreshData(token); 
    } catch (error) {
        toast.error("Assignment failed");
    }
  };

  const markDelivered = async (orderId) => {
    const token = localStorage.getItem("token");
    try {
        await axios.put(
            `${import.meta.env.VITE_BACKEND_URL}orders/${orderId}/delivered`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success(`Delivery confirmed`);
        refreshData(token);
    } catch (error) {
        toast.error("Update failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-50"><Loading /></div>;

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-20">
        <div className="h-20 flex items-center px-6 border-b border-slate-800 bg-slate-950 gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg">
            <FiMap size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Logistics</h1>
            <p className="text-xs text-indigo-400 font-mono">Route Planner</p>
          </div>
        </div>

        <div className="p-6 flex-1">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold">
              {user?.firstName?.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-semibold">{user?.firstName}</p>
              <p className="text-xs text-slate-400">Fleet Manager</p>
            </div>
          </div>

          <nav className="space-y-2">
            <button onClick={() => setActiveTab("overview")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === "overview" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-800"}`}>
              <FiNavigation /> Active Deliveries
              {activeDeliveries.length > 0 && <span className="ml-auto bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{activeDeliveries.length}</span>}
            </button>
            <button onClick={() => setActiveTab("fleet")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === "fleet" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-800"}`}>
              <FiTruck /> Fleet & Assign
              {pendingOrders.length > 0 && <span className="ml-auto bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{pendingOrders.length}</span>}
            </button>
          </nav>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto p-8 relative">
        
        {/* HEADER */}
        <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-2xl font-bold text-slate-800">
            {activeTab === "overview" && "Live Delivery Board"}
            {activeTab === "fleet" && "Fleet Management"}
          </h2>
          <div className="flex gap-3 items-center">
             <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-600 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                System Online
             </span>

             <button 
                onClick={handleLogout} 
                className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm border border-red-100"
            >
                <FiLogOut /> Sign Out
            </button>
          </div>
        </header>

        {/* --- OVERVIEW TAB --- */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-64 overflow-hidden relative group">
                <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
                    <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126743.58585979663!2d79.78616431959775!3d6.92183863486377!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae253d10f7a7003%3A0x320b2e4d32d3838d!2sColombo!5e0!3m2!1sen!2slk!4v1709123456789!5m2!1sen!2slk" width="100%" height="100%" style={{ border: 0, filter: "grayscale(30%) opacity(0.8)" }} allowFullScreen="" loading="lazy"></iframe>
                    <div className="absolute top-4 right-4 bg-white/90 px-3 py-1 rounded text-xs font-bold shadow-sm z-10">Live Fleet View</div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-700">Orders In Transit</h3>
                    <FiTruck className="text-slate-400" />
                </div>
                {activeDeliveries.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">No vehicles currently on route.</div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {activeDeliveries.map(order => (
                            <div key={order.orderId} className="p-4 flex flex-col md:flex-row justify-between items-center gap-4 hover:bg-slate-50 transition">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold"><FiNavigation /></div>
                                    <div><h4 className="font-bold text-slate-800">{order.orderId}</h4><p className="text-sm text-slate-500">{order.address}</p></div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-right hidden sm:block"><p className="text-xs text-slate-400 uppercase">Driver</p><p className="text-sm font-semibold text-slate-700">{order.driver?.name}</p></div>
                                    <div className="text-right hidden sm:block"><p className="text-xs text-slate-400 uppercase">Vehicle</p><p className="text-sm font-semibold text-slate-700 font-mono">{order.driver?.vehicleNo || "--"}</p></div>
                                    <button onClick={() => markDelivered(order.orderId)} className="bg-green-100 text-green-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-200 transition flex items-center gap-2"><FiCheckCircle /> Confirm Delivery</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
          </div>
        )}

        {/* --- FLEET TAB --- */}
        {activeTab === "fleet" && (
          <div className="space-y-8">
            
            {/* 1. Pending Assignments */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <FiClock className="text-orange-500"/> Orders Waiting for Assignment
                </h3>
                {pendingOrders.length === 0 ? (
                    <div className="bg-slate-50 p-6 rounded-xl border border-dashed border-slate-300 text-center text-slate-500 text-sm">
                        No orders currently marked as "Processing". (Admin must update status first)
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {pendingOrders.map(order => (
                            <div key={order.orderId} className="bg-white p-4 rounded-xl border border-orange-200 shadow-sm flex justify-between items-center">
                                <div>
                                    <h4 className="font-bold text-slate-800">{order.orderId}</h4>
                                    <p className="text-xs text-slate-500">{order.outletName || "Retailer"}</p>
                                    <p className="text-xs text-slate-400 mt-1 max-w-[200px] truncate">{order.address}</p>
                                </div>
                                <button onClick={() => { setSelectedOrder(order); setAssignModalOpen(true); }} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-md transition">Assign Driver</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 2. Driver List */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <FiTruck className="text-indigo-500" /> Active Fleet
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Add Driver Card */}
                    <button 
                        onClick={() => setAddDriverModalOpen(true)}
                        className="border-2 border-dashed border-indigo-300 bg-indigo-50/50 rounded-xl p-6 flex flex-col items-center justify-center text-indigo-500 hover:bg-indigo-50 hover:border-indigo-500 transition h-full min-h-[180px]"
                    >
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-2 shadow-sm">
                            <FiPlusCircle size={24} />
                        </div>
                        <span className="font-bold text-sm">Register New Driver</span>
                    </button>

                    {drivers.map(driver => (
                        <div key={driver._id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 relative overflow-hidden">
                            <div className={`absolute top-0 left-0 w-1 h-full ${driver.status === "Available" ? "bg-green-500" : driver.status === "On Delivery" ? "bg-orange-500" : "bg-slate-300"}`}></div>
                            <div className="flex justify-between items-start mb-4">
                                <div><h3 className="font-bold text-slate-800">{driver.name}</h3><p className="text-xs text-slate-500 font-mono tracking-wide">{driver.licenseNo}</p></div>
                                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${driver.status === "Available" ? "bg-green-100 text-green-700" : driver.status === "On Delivery" ? "bg-orange-100 text-orange-700" : "bg-slate-100 text-slate-500"}`}>{driver.status}</span>
                            </div>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between border-b border-slate-50 pb-2"><span className="text-slate-500">Vehicle No:</span><span className="font-mono font-medium text-slate-700">{driver.vehicleNo}</span></div>
                                <div className="flex justify-between pt-1"><span className="text-slate-500">Phone:</span><span className="font-medium text-slate-700">{driver.phone}</span></div>
                                {driver.currentOrderId && <div className="mt-2 bg-orange-50 p-2 rounded text-xs text-orange-800 font-medium">Delivery: {driver.currentOrderId}</div>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          </div>
        )}

        {/* ✅ ASSIGN DRIVER MODAL */}
        <AnimatePresence>
            {assignModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-800">Assign Driver</h3>
                            <button onClick={() => setAssignModalOpen(false)}><FiX size={20}/></button>
                        </div>
                        <div className="p-4 bg-orange-50 border-b border-orange-100 text-sm text-orange-800 px-6">Assigning for Order <strong>#{selectedOrder?.orderId}</strong></div>
                        <div className="p-4 max-h-[60vh] overflow-y-auto">
                            {drivers.filter(d => d.status === "Available").length === 0 ? (
                                <div className="text-center py-8"><p className="text-red-500 font-bold mb-1">No Drivers Available</p><p className="text-xs text-slate-400">All drivers are currently on delivery or off duty.</p></div>
                            ) : (
                                <div className="space-y-3">
                                    {drivers.filter(d => d.status === "Available").map(driver => (
                                        <button key={driver._id} onClick={() => handleAssignDriver(driver._id)} className="w-full flex justify-between items-center p-4 rounded-lg border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 transition text-left group">
                                            <div><p className="font-bold text-slate-800 group-hover:text-indigo-700">{driver.name}</p><p className="text-xs text-slate-500 font-mono">{driver.vehicleNo}</p></div>
                                            <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-bold">Select</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>

        {/* ✅ ADD DRIVER MODAL */}
        <AnimatePresence>
            {addDriverModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-800">Register New Driver</h3>
                            <button onClick={() => setAddDriverModalOpen(false)} className="text-slate-400 hover:text-slate-600"><FiX size={20}/></button>
                        </div>
                        <form onSubmit={handleAddDriver} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                                <input type="text" required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="John Doe" value={newDriver.name} onChange={(e) => setNewDriver({...newDriver, name: e.target.value})} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Vehicle No</label>
                                    <input type="text" required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="WP-XX-0000" value={newDriver.vehicleNo} onChange={(e) => setNewDriver({...newDriver, vehicleNo: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone</label>
                                    <input type="text" required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="077xxxxxxx" value={newDriver.phone} onChange={(e) => setNewDriver({...newDriver, phone: e.target.value})} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">License No</label>
                                <input type="text" required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="B1234567" value={newDriver.licenseNo} onChange={(e) => setNewDriver({...newDriver, licenseNo: e.target.value})} />
                            </div>
                            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg shadow-sm transition flex items-center justify-center gap-2">
                                <FiSave /> Save Driver Details
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>

      </main>
    </div>
  );
}