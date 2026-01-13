/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { 
  FiPackage, 
  FiClipboard, 
  FiTruck, 
  FiLogOut, 
  FiCheckCircle, 
  FiAlertTriangle,
  FiSearch,
  FiRefreshCw,
  FiArrowRight, 
  FiX,
  FiBox,
  FiUser,
  FiMapPin,
  FiBell // ✅ Added Bell Icon
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Loading from "../../components/loading";

const RDC_LOCATIONS = ["Central", "North", "South", "East", "West"];

export default function RDCStaffPage() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ pendingOrders: 0, lowStock: 0, totalStock: 0 });
  
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]); 
  const [inventory, setInventory] = useState([]); 
  const [currentRDC, setCurrentRDC] = useState("Central"); 
  const [searchQuery, setSearchQuery] = useState("");

  // ✅ Notification State
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferData, setTransferData] = useState({ productId: "", quantity: "", targetRDC: "North" });

  const navigate = useNavigate();

  // 1. INIT & AUTH
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }

    axios.get(import.meta.env.VITE_BACKEND_URL + "users/", {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
      if (!["rdc_staff", "admin"].includes(res.data.role)) {
        toast.error("Access Restricted");
        navigate("/");
      } else {
        setUser(res.data);
        fetchData(token);
      }
    })
    .catch(() => {
      localStorage.removeItem("token");
      navigate("/login");
    });
  }, [navigate]);

  useEffect(() => {
    if (user) {
        fetchInventory(currentRDC);
    }
  }, [currentRDC, user]);

  // 2. DATA FETCHING
  const fetchData = async (token) => {
    try {
      const [ordersRes, productsRes, notificationsRes] = await Promise.all([
        axios.get(import.meta.env.VITE_BACKEND_URL + "orders", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(import.meta.env.VITE_BACKEND_URL + "products"),
        // ✅ Fetch Notifications
        axios.get(import.meta.env.VITE_BACKEND_URL + "notifications", { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: [] })) 
      ]);

      const allOrders = ordersRes.data || [];
      const pending = allOrders.filter(o => ["pending", "processing"].includes(o.status));
      
      setOrders(pending);
      setProducts(productsRes.data || []);
      setNotifications(notificationsRes.data || []); // ✅ Set notifications
      
      await fetchInventory("Central", token); 

      setLoading(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load initial data");
      setLoading(false);
    }
  };

  const fetchInventory = async (rdcName, overrideToken = null) => {
    const token = overrideToken || localStorage.getItem("token");
    try {
        const res = await axios.get(
            `${import.meta.env.VITE_BACKEND_URL}inventory/${rdcName}`, 
            { headers: { Authorization: `Bearer ${token}` } }
        );
        
        const inventoryData = res.data || [];
        setInventory(inventoryData);

        const totalItems = inventoryData.reduce((acc, curr) => acc + curr.quantity, 0);
        const lowStockCount = inventoryData.filter(i => i.quantity < 50).length;
        
        setStats(prev => ({ ...prev, totalStock: totalItems, lowStock: lowStockCount }));

    } catch (error) {
        setInventory([]);
        setStats(prev => ({ ...prev, totalStock: 0, lowStock: 0 }));
    }
  };

  // ✅ Dismiss Notification
  const dismissNotification = async (id) => {
    // Optimistic Update
    setNotifications(prev => prev.filter(n => n._id !== id));
    
    // Optional: Call backend to delete
    // await axios.delete(import.meta.env.VITE_BACKEND_URL + `notifications/${id}`);
  };

  const getMergedInventory = () => {
    return products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.productId.toLowerCase().includes(searchQuery.toLowerCase())
    ).map(product => {
        const invItem = inventory.find(i => i.productId === product.productId);
        return {
            ...product,
            currentStock: invItem ? invItem.quantity : 0 
        };
    });
  };

  // ACTIONS (Unchanged)
  const handleUpdateStock = async (productId, adjustment) => {
    const token = localStorage.getItem("token");
    try {
        await axios.post(
            `${import.meta.env.VITE_BACKEND_URL}inventory/add`,
            { rdc: currentRDC, productId, quantity: parseInt(adjustment) },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success(`Stock updated`);
        fetchInventory(currentRDC);
    } catch (error) {
        toast.error("Failed to update stock");
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
        await axios.post(
            `${import.meta.env.VITE_BACKEND_URL}inventory/transfer`,
            {
                sourceRDC: currentRDC,
                targetRDC: transferData.targetRDC,
                productId: transferData.productId,
                quantity: parseInt(transferData.quantity)
            },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Transfer Successful!");
        setTransferModalOpen(false);
        fetchInventory(currentRDC);
    } catch (error) {
        toast.error(error.response?.data?.message || "Transfer failed");
    }
  };

  const processOrder = async (orderId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}orders/${orderId}/dispatched`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Order ${orderId} dispatched`);
      setOrders(orders.filter(o => o.orderId !== orderId));
      setStats(prev => ({ ...prev, pendingOrders: prev.pendingOrders - 1 }));
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const openTransferModal = (product) => {
    setTransferData({
        productId: product.productId,
        quantity: "",
        targetRDC: RDC_LOCATIONS.find(r => r !== currentRDC) || "North"
    });
    setTransferModalOpen(true);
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
          <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center text-white shadow-lg">
            <FiTruck size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">RDC Portal</h1>
            <p className="text-xs text-orange-400 font-mono">Central Hub</p>
          </div>
        </div>

        <div className="p-6 flex-1">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold">
              {user?.firstName?.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-semibold">{user?.firstName}</p>
              <p className="text-xs text-slate-400">Warehouse Staff</p>
            </div>
          </div>

          <nav className="space-y-2">
            <button onClick={() => setActiveTab("dashboard")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === "dashboard" ? "bg-orange-600 text-white" : "text-slate-400 hover:bg-slate-800"}`}>
              <FiClipboard /> Dashboard
            </button>
            <button onClick={() => setActiveTab("inventory")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === "inventory" ? "bg-orange-600 text-white" : "text-slate-400 hover:bg-slate-800"}`}>
              <FiPackage /> Stock Control
            </button>
            <button onClick={() => setActiveTab("orders")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === "orders" ? "bg-orange-600 text-white" : "text-slate-400 hover:bg-slate-800"}`}>
              <FiCheckCircle /> Fulfillment
              {stats.pendingOrders > 0 && <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{stats.pendingOrders}</span>}
            </button>
          </nav>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto p-8 relative">
        
        {/* HEADER */}
        <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
                {activeTab === "dashboard" && "Warehouse Overview"}
                {activeTab === "inventory" && "RDC Stock Management"}
                {activeTab === "orders" && "Dispatch Queue"}
            </h2>
            <p className="text-sm text-slate-500 mt-1">Viewing Data for: <span className="font-bold text-orange-600">{currentRDC} RDC</span></p>
          </div>
          
          <div className="flex items-center gap-4">
            
            {/* ✅ NOTIFICATIONS DROPDOWN */}
            <div className="relative">
                <button 
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-2.5 bg-slate-50 text-slate-600 rounded-lg hover:bg-orange-50 hover:text-orange-600 transition-colors border border-slate-200 relative"
                >
                    <FiBell size={20} />
                    {notifications.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                            {notifications.length}
                        </span>
                    )}
                </button>

                <AnimatePresence>
                    {showNotifications && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden"
                        >
                            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                                <h3 className="font-bold text-slate-700">Notifications</h3>
                                <span className="text-xs text-slate-400">{notifications.length} New</span>
                            </div>
                            <div className="max-h-64 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-6 text-center text-slate-400 text-sm">
                                        No new alerts
                                    </div>
                                ) : (
                                    notifications.map((note, index) => (
                                        <div key={index} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition relative group">
                                            <div className="flex gap-3">
                                                <div className="mt-1">
                                                    <FiAlertTriangle className="text-orange-500" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800">{note.productName || "System Alert"}</p>
                                                    <p className="text-xs text-slate-500 mt-1">{note.message}</p>
                                                    <p className="text-[10px] text-slate-400 mt-2">{new Date(note.createdAt || Date.now()).toLocaleTimeString()}</p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => dismissNotification(note._id)}
                                                className="absolute top-2 right-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                                            >
                                                <FiX size={14} />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Location Selector */}
            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
              <FiMapPin className="text-slate-400" />
              <select 
                  value={currentRDC} 
                  onChange={(e) => setCurrentRDC(e.target.value)}
                  className="bg-transparent border-none text-sm font-semibold text-slate-700 focus:ring-0 cursor-pointer"
              >
                  {RDC_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc} RDC</option>)}
              </select>
            </div>

            {/* Logout Button */}
            <button 
                onClick={handleLogout} 
                className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm border border-red-100"
            >
                <FiLogOut /> Sign Out
            </button>
          </div>
        </header>

        {/* --- DASHBOARD TAB (Unchanged) --- */}
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 text-blue-600 rounded-lg"><FiPackage size={24} /></div>
                  <div><p className="text-sm text-slate-500">Stock at {currentRDC}</p><h3 className="text-2xl font-bold text-slate-800">{stats.totalStock}</h3></div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-orange-100 text-orange-600 rounded-lg"><FiClipboard size={24} /></div>
                  <div><p className="text-sm text-slate-500">Orders Pending</p><h3 className="text-2xl font-bold text-slate-800">{stats.pendingOrders}</h3></div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-red-100 text-red-600 rounded-lg"><FiAlertTriangle size={24} /></div>
                  <div><p className="text-sm text-slate-500">Low Stock Items</p><h3 className="text-2xl font-bold text-slate-800">{stats.lowStock}</h3></div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800">Current Stock Levels</h3>
                    <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">{getMergedInventory().length} Items Listed</span>
                </div>
                
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {getMergedInventory().map(item => (
                        <div key={item.productId} className="flex justify-between items-center p-4 rounded-lg border border-slate-100 hover:shadow-md transition bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-slate-400">
                                    <FiBox size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm truncate max-w-[120px]" title={item.name}>{item.name}</h4>
                                    <p className="text-xs text-slate-500 font-mono">{item.productId}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className={`block text-xl font-bold ${item.currentStock < 50 ? "text-red-500" : "text-blue-600"}`}>
                                    {item.currentStock}
                                </span>
                                <span className="text-[10px] uppercase font-bold text-slate-400">Available</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          </div>
        )}

        {/* --- INVENTORY TAB (Unchanged) --- */}
        {activeTab === "inventory" && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex gap-4 bg-slate-50">
              <div className="relative flex-1 max-w-md">
                <FiSearch className="absolute left-3 top-3 text-slate-400" />
                <input 
                  type="text" 
                  placeholder={`Search ${currentRDC} inventory...`}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button onClick={() => fetchInventory(currentRDC)} className="p-2 bg-white border rounded hover:bg-gray-50"><FiRefreshCw /></button>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-500 font-bold uppercase border-b border-slate-200">
                <tr>
                  <th className="p-4 w-32">SKU</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4 w-32">Stock @ {currentRDC}</th>
                  <th className="p-4 w-32">Status</th>
                  <th className="p-4 text-right w-64">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {getMergedInventory().map(product => (
                  <tr key={product.productId} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-mono text-slate-500">{product.productId}</td>
                    <td className="p-4 font-medium text-slate-900">{product.name}</td>
                    <td className="p-4">
                      <span className={`font-bold text-lg ${product.currentStock < 50 ? "text-red-600" : "text-slate-700"}`}>
                        {product.currentStock}
                      </span>
                    </td>
                    <td className="p-4">
                      {product.currentStock < 50 
                        ? <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-bold">Low Stock</span>
                        : <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-bold">In Stock</span>
                      }
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end items-center gap-2">
                        <div className="flex items-center border rounded overflow-hidden">
                            <button onClick={() => handleUpdateStock(product.productId, -10)} className="px-2 bg-slate-100 hover:bg-slate-200 border-r">-</button>
                            <input className="w-12 text-center text-sm outline-none" value={product.currentStock} readOnly />
                            <button onClick={() => handleUpdateStock(product.productId, 10)} className="px-2 bg-slate-100 hover:bg-slate-200 border-l">+</button>
                        </div>
                        <button onClick={() => openTransferModal(product)} className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 shadow-sm"><FiArrowRight /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* --- ORDERS TAB (Unchanged) --- */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
                <FiCheckCircle className="mx-auto text-4xl text-green-500 mb-4" />
                <h3 className="text-lg font-bold text-slate-700">No Pending Orders</h3>
              </div>
            ) : (
                orders.map(order => (
                    <div key={order.orderId} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-slate-800">Order #{order.orderId}</h3>
                            <p className="text-sm text-slate-500">{order.address}</p>
                        </div>
                        <div className="flex gap-4">
                            <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold uppercase self-center">{order.status}</span>
                            <button onClick={() => processOrder(order.orderId)} className="bg-orange-600 text-white px-4 py-2 rounded font-bold hover:bg-orange-700 transition">Dispatch</button>
                        </div>
                    </div>
                ))
            )}
          </div>
        )}

        {/* --- TRANSFER MODAL (Unchanged) --- */}
        <AnimatePresence>
            {transferModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-800">Transfer Stock</h3>
                            <button onClick={() => setTransferModalOpen(false)}><FiX size={20}/></button>
                        </div>
                        <form onSubmit={handleTransfer} className="p-6 space-y-4">
                            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-sm text-blue-800">Moving <span className="font-bold">{transferData.productId}</span> from <span className="font-bold">{currentRDC} RDC</span></div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Location</label>
                                <select className="w-full border border-slate-300 rounded-lg p-2.5" value={transferData.targetRDC} onChange={(e) => setTransferData({...transferData, targetRDC: e.target.value})}>
                                    {RDC_LOCATIONS.filter(l => l !== currentRDC).map(loc => <option key={loc} value={loc}>{loc} RDC</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Quantity</label>
                                <input type="number" className="w-full border border-slate-300 rounded-lg p-2.5" placeholder="e.g. 50" min="1" required value={transferData.quantity} onChange={(e) => setTransferData({...transferData, quantity: e.target.value})} />
                            </div>
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg"><FiArrowRight /> Confirm Transfer</button>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>

      </main>
    </div>
  );
}