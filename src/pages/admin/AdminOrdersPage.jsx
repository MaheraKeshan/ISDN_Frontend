/* eslint-disable no-unused-vars */
import axios from "axios";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FiEye, FiPrinter, FiRefreshCw, FiChevronDown, FiX, FiCheck, FiAlertCircle } from "react-icons/fi"; 
import { motion, AnimatePresence } from "framer-motion";
import Modal from "react-modal";
import toast from "react-hot-toast";
import Loading from "../../components/loading";

Modal.setAppElement('#root');

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeOrder, setActiveOrder] = useState(null);
    const [filterStatus, setFilterStatus] = useState("all");

    // ✅ MODIFIED: Enhanced Error Handling & Loading State
    const handlePaymentAction = async (orderId, status) => {
        const token = localStorage.getItem("token");
        
        // 1. Show loading toast
        const toastId = toast.loading(`Marking payment as ${status}...`);

        try {
            const res = await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}orders/${orderId}/payment`,
                { status }, // Payload: { status: "Paid" } or { status: "Rejected" }
                { headers: { Authorization: "Bearer " + token } }
            );
            
            // 2. Success Update
            toast.success(`Payment updated: ${status}`, { id: toastId });
            
            // 3. Update Local State with the FRESH order from backend
            // (The backend should return the updated order with status 'pending' if approved)
            const updatedOrder = res.data.order;
            
            setOrders(prevOrders => prevOrders.map(o => o.orderId === orderId ? updatedOrder : o));
            
            // If the modal is open, update the active view too
            if (activeOrder && activeOrder.orderId === orderId) {
                setActiveOrder(updatedOrder); 
            }

        } catch (error) {
            console.error("Payment Action Error:", error);
            
            // 4. Extract EXACT error from Backend
            const backendError = error.response?.data?.message || error.response?.data?.error || "Server Error";
            const detailedError = error.response?.data?.errorDetails || ""; // If you send detailed errors
            
            toast.error(`Failed: ${backendError} ${detailedError}`, { id: toastId, duration: 5000 });
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = () => {
        setIsLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Please login first");
            setIsLoading(false);
            return;
        }
        
        axios.get(import.meta.env.VITE_BACKEND_URL + "orders", {
            headers: { Authorization: "Bearer " + token },
        })
        .then((res) => {
            setOrders(res.data);
            setIsLoading(false);
        })
        .catch((e) => {
            toast.error(e.response?.data?.message || "Error fetching orders");
            setIsLoading(false);
        });
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        const token = localStorage.getItem("token");
        const toastId = toast.loading("Updating status...");
        
        try {
            await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}orders/${orderId}/${newStatus}`,
                {},
                { headers: { Authorization: "Bearer " + token } }
            );
            
            setOrders(orders.map(order => 
                order.orderId === orderId ? { ...order, status: newStatus } : order
            ));
            
            if (activeOrder?.orderId === orderId) {
                setActiveOrder({ ...activeOrder, status: newStatus });
            }
            
            toast.success(`Status updated to ${newStatus}`, { id: toastId });
        } catch (e) {
            const err = e.response?.data?.message || "Update failed";
            toast.error(err, { id: toastId });
            console.error(e);
        }
    };

    const filteredOrders = orders.filter(order => 
        filterStatus === "all" || order.status === filterStatus
    );

    const getStatusColor = (status) => {
        switch(status.toLowerCase()) {
            case 'payment_review': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'processing': return 'bg-blue-100 text-blue-800';
            case 'dispatched': return 'bg-indigo-100 text-indigo-800';
            case 'in transit': return 'bg-purple-100 text-purple-800';
            case 'delivered': return 'bg-green-100 text-green-800';
            case 'canceled': return 'bg-red-100 text-red-800';
            case 'returned': return 'bg-orange-100 text-orange-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6 relative">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Order Management</h1>
                    <div className="flex items-center space-x-4 mt-4 md:mt-0">
                        <div className="relative">
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
                            >
                                <option value="all">All Orders</option>
                                <option value="payment_review">⚠ Payment Review</option>
                                <option value="pending">Pending</option>
                                <option value="processing">Processing</option>
                                <option value="dispatched">Dispatched</option>
                                <option value="in transit">In Transit</option>
                                <option value="delivered">Delivered</option>
                                <option value="canceled">Cancelled</option>
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                                <FiChevronDown className="text-gray-400" />
                            </div>
                        </div>
                        <button onClick={fetchOrders} className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                            <FiRefreshCw className={`text-gray-600 ${isLoading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Orders Table */}
                {isLoading ? (
                    <div className="flex justify-center items-center h-64"><Loading /></div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="py-3 px-4 text-left font-medium text-gray-500">Order ID</th>
                                        <th className="py-3 px-4 text-left font-medium text-gray-500">Customer</th>
                                        <th className="py-3 px-4 text-left font-medium text-gray-500">Payment</th>
                                        <th className="py-3 px-4 text-left font-medium text-gray-500">Amount</th>
                                        <th className="py-3 px-4 text-left font-medium text-gray-500">Status</th>
                                        <th className="py-3 px-4 text-left font-medium text-gray-500">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredOrders.length > 0 ? (
                                        filteredOrders.map((order) => (
                                            <motion.tr key={order.orderId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-gray-50 transition-colors">
                                                <td className="py-4 px-4 font-medium text-gray-900">{order.orderId}</td>
                                                <td className="py-4 px-4">
                                                    <div className="font-medium">{order.name}</div>
                                                    <div className="text-sm text-gray-500">{order.email}</div>
                                                </td>
                                                <td className="py-4 px-4">
                                                    <div className="flex flex-col">
                                                        <span className="text-xs uppercase font-bold text-slate-500">{order.paymentMethod === 'bank' ? 'Bank Transfer' : order.paymentMethod}</span>
                                                        <span className={`text-xs font-bold ${
                                                            order.paymentStatus === "Paid" ? "text-green-600" : 
                                                            order.paymentStatus === "Rejected" ? "text-red-600" : "text-orange-500"
                                                        }`}>
                                                            {order.paymentStatus || "Pending"}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4 font-medium">
                                                    {order.total.toLocaleString("en-LK", { style: "currency", currency: "LKR" })}
                                                </td>
                                                <td className="py-4 px-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase border ${getStatusColor(order.status)}`}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-4">
                                                    <motion.button onClick={() => { setActiveOrder(order); setIsModalOpen(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                                                        <FiEye />
                                                    </motion.button>
                                                </td>
                                            </motion.tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="6" className="py-8 text-center text-gray-500">No orders found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* MODAL */}
                {isModalOpen && createPortal(
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setIsModalOpen(false)}>
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                            {activeOrder && (
                                <div className="p-6 md:p-8">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h2 className="text-2xl font-bold text-gray-800">Order #{activeOrder.orderId}</h2>
                                            <p className="text-sm text-gray-500 mt-1">Placed on {new Date(activeOrder.date).toLocaleString()}</p>
                                        </div>
                                        <button onClick={() => setIsModalOpen(false)}><FiX size={24} className="text-gray-500" /></button>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-8 mb-8">
                                        
                                        {/* Status Column */}
                                        <div className="space-y-3">
                                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Order Status</h3>
                                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex flex-col gap-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm text-gray-600">Current Status:</span>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${getStatusColor(activeOrder.status)}`}>{activeOrder.status}</span>
                                                </div>
                                                <select value={activeOrder.status} onChange={(e) => updateOrderStatus(activeOrder.orderId, e.target.value)} className="w-full mt-2 p-2 border border-gray-300 rounded-md text-sm outline-none bg-white">
                                                    <option value="payment_review" disabled>Payment Review (System)</option>
                                                    <option value="pending">Pending</option>
                                                    <option value="processing">Processing</option>
                                                    <option value="dispatched">Dispatched</option>
                                                    <option value="delivered">Delivered</option>
                                                    <option value="canceled">Cancelled</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* ✅ PAYMENT VERIFICATION SECTION */}
                                        <div className="space-y-3">
                                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Payment Verification</h3>
                                            <div className={`p-4 rounded-lg border ${activeOrder.paymentStatus === 'Paid' ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="font-bold text-slate-700">{activeOrder.paymentMethod === 'bank' ? "Bank Transfer" : activeOrder.paymentMethod}</span>
                                                    <span className={`text-xs font-bold px-2 py-1 rounded ${activeOrder.paymentStatus === 'Paid' ? 'bg-green-200 text-green-800' : 'bg-orange-200 text-orange-800'}`}>
                                                        {activeOrder.paymentStatus || "Pending"}
                                                    </span>
                                                </div>

                                                {/* Show Receipt Image if Bank Transfer */}
                                                {activeOrder.paymentMethod === 'bank' && activeOrder.bankReceipt && (
                                                    <div className="mt-2 mb-4">
                                                        <p className="text-xs text-slate-500 mb-1">Uploaded Receipt:</p>
                                                        <a href={activeOrder.bankReceipt} target="_blank" rel="noreferrer">
                                                            <img src={activeOrder.bankReceipt} alt="Receipt" className="w-full h-32 object-cover rounded border border-slate-300 hover:opacity-90 transition cursor-pointer" />
                                                        </a>
                                                    </div>
                                                )}

                                                {/* Approve/Reject Buttons */}
                                                {activeOrder.paymentMethod === 'bank' && activeOrder.paymentStatus !== 'Paid' && (
                                                    <div className="flex gap-2 mt-2">
                                                        <button 
                                                            onClick={() => handlePaymentAction(activeOrder.orderId, "Paid")}
                                                            className="flex-1 bg-green-600 text-white py-2 rounded text-xs font-bold hover:bg-green-700 flex justify-center items-center gap-1"
                                                        >
                                                            <FiCheck /> Approve
                                                        </button>
                                                        <button 
                                                            onClick={() => handlePaymentAction(activeOrder.orderId, "Rejected")}
                                                            className="flex-1 bg-red-600 text-white py-2 rounded text-xs font-bold hover:bg-red-700 flex justify-center items-center gap-1"
                                                        >
                                                            <FiX /> Reject
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Products Table (Unchanged) */}
                                    <div className="mb-8">
                                        <h3 className="text-lg font-bold text-gray-800 mb-4">Ordered Items</h3>
                                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-gray-50 text-gray-500 font-medium">
                                                    <tr>
                                                        <th className="p-3">Product</th>
                                                        <th className="p-3 text-center">Qty</th>
                                                        <th className="p-3 text-right">Unit Price</th>
                                                        <th className="p-3 text-right">Subtotal</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100">
                                                    {activeOrder.products.map((item, idx) => (
                                                        <tr key={idx}>
                                                            <td className="p-3">
                                                                <div className="flex items-center gap-3">
                                                                    <img src={item.productInfo.image[0] || "/placeholder.png"} alt={item.productInfo.name} className="w-10 h-10 object-cover rounded bg-white border border-gray-200"/>
                                                                    <div><p className="font-medium text-gray-900">{item.productInfo.name}</p></div>
                                                                </div>
                                                            </td>
                                                            <td className="p-3 text-center font-medium">{item.quantity}</td>
                                                            <td className="p-3 text-right">{item.productInfo.price.toLocaleString("en-LK", { style: "currency", currency: "LKR" })}</td>
                                                            <td className="p-3 text-right font-medium">{(item.productInfo.price * item.quantity).toLocaleString("en-LK", { style: "currency", currency: "LKR" })}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                                <tfoot className="bg-gray-50 border-t border-gray-200">
                                                    <tr>
                                                        <td colSpan="3" className="p-3 text-right font-bold text-gray-700">Total Amount</td>
                                                        <td className="p-3 text-right font-bold text-blue-600 text-lg">{activeOrder.total.toLocaleString("en-LK", { style: "currency", currency: "LKR" })}</td>
                                                    </tr>
                                                </tfoot>
                                            </table>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                                        <button onClick={() => window.print()} className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2 font-medium"><FiPrinter /> Print Invoice</button>
                                        <button onClick={() => setIsModalOpen(false)} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium shadow-sm">Close</button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>,
                    document.body
                )}
            </div>
        </div>
    );
}