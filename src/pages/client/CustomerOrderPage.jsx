/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  FiPackage, 
  FiClock, 
  FiXCircle, 
  FiCheckCircle, 
  FiTruck,
  FiMapPin,
  FiInfo
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Loading from "../../components/loading";
import Header from "../../components/header"; 

export default function CustomerOrderPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
        // Assuming route protection handles redirect, but good to have a check
        return; 
    }

    try {
      const response = await axios.get(import.meta.env.VITE_BACKEND_URL + "orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Sort by date (newest first)
      const sortedOrders = response.data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setOrders(sortedOrders);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load your order history");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    
    setCancellingId(orderId);
    const token = localStorage.getItem("token");

    try {
      // Call the endpoint to update status to 'canceled'
      await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}orders/${orderId}/canceled`, 
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success("Order cancelled successfully");
      
      // Update local state immediately to reflect change
      setOrders(orders.map(order => 
        order.orderId === orderId ? { ...order, status: "canceled" } : order
      ));
    } catch (error) {
      console.error(error);
      // Backend should return 400 or 403 if order is already processed
      toast.error(error.response?.data?.message || "Failed to cancel order. It may already be processed.");
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status.toLowerCase()) {
      case "pending": 
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700 border border-yellow-200"><FiClock /> Pending</span>;
      case "processing": 
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200"><FiPackage /> Processing</span>;
      case "dispatched":
      case "in transit":
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700 border border-purple-200"><FiTruck /> On the Way</span>;
      case "delivered": 
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200"><FiCheckCircle /> Delivered</span>;
      case "canceled": 
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200"><FiXCircle /> Cancelled</span>;
      default: 
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Header />
      
      <div className="pt-28 pb-12 px-4 max-w-5xl mx-auto">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">My Orders</h1>
        <p className="text-slate-500 mb-8">Track current shipments and view past invoices.</p>

        {loading ? (
          <div className="flex justify-center py-20"><Loading /></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl shadow-sm border border-slate-200">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiPackage className="text-slate-300 text-4xl" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Orders Yet</h3>
            <p className="text-slate-500 mb-6">You haven't placed any wholesale orders yet.</p>
            <a href="/products" className="text-blue-600 font-bold hover:underline">Browse Catalog</a>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={order.orderId} 
                className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
              >
                {/* Order Header */}
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                        <h2 className="text-lg font-bold text-slate-800">Order #{order.orderId}</h2>
                        {getStatusBadge(order.status)}
                    </div>
                    <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                        <FiClock size={14}/> {new Date(order.date).toLocaleString()}
                    </p>
                  </div>
                  
                  {/* Cancel Button - Only visible if Pending */}
                  {order.status === "pending" && (
                    <button 
                      onClick={() => handleCancelOrder(order.orderId)}
                      disabled={cancellingId === order.orderId}
                      className="px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-sm font-bold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                      {cancellingId === order.orderId ? "Cancelling..." : <><FiXCircle /> Cancel Order</>}
                    </button>
                  )}
                </div>

                {/* Order Details Body */}
                <div className="p-6">
                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Items List */}
                        <div className="md:col-span-2 space-y-4">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Items</h3>
                            {order.products.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-4 py-2 border-b border-slate-50 last:border-0">
                                    <div className="w-12 h-12 bg-slate-100 rounded-lg p-1 border border-slate-200 shrink-0">
                                        <img 
                                            src={item.productInfo.image[0] || "/placeholder-product.jpg"} 
                                            alt={item.productInfo.name}
                                            className="w-full h-full object-contain mix-blend-multiply"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-bold text-slate-800">{item.productInfo.name}</p>
                                        <p className="text-xs text-slate-500">Qty: {item.quantity} × Rs. {item.productInfo.price}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-slate-900">
                                            Rs. {(item.quantity * item.productInfo.price).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Summary & Shipping */}
                        <div className="bg-slate-50 p-4 rounded-xl h-fit">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Delivery Details</h3>
                            <div className="space-y-3 text-sm">
                                <div>
                                    <p className="text-slate-500 flex items-center gap-1 mb-1"><FiMapPin size={14}/> Destination:</p>
                                    <p className="font-medium text-slate-800 leading-snug">{order.address}</p>
                                </div>
                                
                                {order.driver?.name && order.driver.name !== "Pending" && (
                                    <div className="pt-2 border-t border-slate-200 mt-2">
                                        <p className="text-slate-500 flex items-center gap-1 mb-1"><FiTruck size={14}/> Assigned Driver:</p>
                                        <p className="font-medium text-slate-800">{order.driver.name}</p>
                                        <p className="text-xs text-slate-500">{order.driver.vehicleNo}</p>
                                    </div>
                                )}

                                <div className="pt-3 border-t border-slate-200 mt-2">
                                    <div className="flex justify-between items-end">
                                        <span className="font-bold text-slate-700">Total Amount</span>
                                        <span className="font-extrabold text-xl text-blue-600">
                                            Rs. {order.total.toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}