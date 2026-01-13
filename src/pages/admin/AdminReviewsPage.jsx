/* eslint-disable no-unused-vars */
import axios from "axios";
import { useEffect, useState } from "react";
import { FiEye, FiTrash2, FiRefreshCw, FiChevronDown, FiX } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "react-modal";
import toast from "react-hot-toast";
import Loading from "../../components/loading";

// Ensure this matches your root element ID in index.html (usually 'root')
Modal.setAppElement('#root');

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeReview, setActiveReview] = useState(null);
  const [filterProduct, setFilterProduct] = useState("all");
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchReviews();
    fetchProducts();
  }, []);

  const fetchReviews = () => {
    setIsLoading(true);
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login first");
      setIsLoading(false);
      return;
    }
    
    axios.get(import.meta.env.VITE_BACKEND_URL + "reviews", {
      headers: { Authorization: "Bearer " + token },
    })
    .then((res) => {
      setReviews(res.data.reviews);
      setIsLoading(false);
    })
    .catch((e) => {
      toast.error(e.response?.data?.message || "Error fetching reviews");
      setIsLoading(false);
    });
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(import.meta.env.VITE_BACKEND_URL + "products", {
        headers: { Authorization: "Bearer " + token }
      });
      setProducts(response.data);
    } catch (e) {
      toast.error("Failed to fetch products");
      console.error(e);
    }
  };

  const deleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${import.meta.env.VITE_BACKEND_URL}reviews/${reviewId}`,
        { headers: { Authorization: "Bearer " + token } }
      );
      
      setReviews(reviews.filter(review => review._id !== reviewId));
      toast.success("Review deleted successfully");
      setIsModalOpen(false); // Close modal if deleting from there
    } catch (e) {
      toast.error("Failed to delete review");
      console.error(e);
    }
  };

  const filteredReviews = reviews.filter(review => 
    filterProduct === "all" || review.productId === filterProduct
  );

  const getProductName = (productId) => {
    const product = products.find(p => p._id === productId);
    return product ? product.name : "Unknown Product";
  };

  const openReviewDetails = (review) => {
    setActiveReview(review);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header and Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Review Management</h1>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <div className="relative">
              <select
                value={filterProduct}
                onChange={(e) => setFilterProduct(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white"
              >
                <option value="all">All Products</option>
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <FiChevronDown className="text-gray-400" />
              </div>
            </div>
            <button
              onClick={fetchReviews}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              title="Refresh reviews"
            >
              <FiRefreshCw className={`text-gray-600 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Reviews Table */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loading />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-3 px-4 text-left font-medium text-gray-500">Product</th>
                    <th className="py-3 px-4 text-left font-medium text-gray-500">User</th>
                    <th className="py-3 px-4 text-left font-medium text-gray-500">Rating</th>
                    <th className="py-3 px-4 text-left font-medium text-gray-500">Comment</th>
                    <th className="py-3 px-4 text-left font-medium text-gray-500">Date</th>
                    <th className="py-3 px-4 text-left font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredReviews.length > 0 ? (
                    filteredReviews.map((review) => (
                      <motion.tr 
                        key={review._id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="py-4 px-4 font-medium text-gray-900">
                          {getProductName(review.productId)}
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-gray-800">{review.userName}</div>
                          <div className="text-xs text-gray-500">{review.userEmail}</div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center bg-yellow-50 w-fit px-2 py-1 rounded-md border border-yellow-100">
                            <span className="font-bold text-yellow-700 mr-1">{review.rating}</span>
                            <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="max-w-xs truncate text-gray-600" title={review.comment}>
                            {review.comment}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500">
                          {new Date(review.date).toLocaleDateString("en-GB")}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openReviewDetails(review)}
                              className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                              title="View details"
                            >
                              <FiEye size={18} />
                            </button>
                            <button
                              onClick={() => deleteReview(review._id)}
                              className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition"
                              title="Delete review"
                            >
                              <FiTrash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-gray-500">
                        No reviews found match filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Review Details Modal */}
        <Modal
          isOpen={isModalOpen}
          onRequestClose={() => setIsModalOpen(false)}
          className="bg-transparent outline-none flex items-center justify-center h-full pointer-events-none"
          overlayClassName="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          {activeReview && (
            <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden pointer-events-auto"
            >
                {/* Modal Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        Review Details
                    </h2>
                    <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition">
                        <FiX size={24} />
                    </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 space-y-6">
                    {/* User & Product Info Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Product</p>
                            <p className="font-semibold text-gray-800 text-lg">
                                {getProductName(activeReview.productId)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Reviewed By</p>
                            <div className="flex flex-col">
                                <span className="font-semibold text-gray-800">{activeReview.userName}</span>
                                <span className="text-sm text-gray-500">{activeReview.userEmail}</span>
                            </div>
                        </div>
                    </div>

                    {/* Rating & Date */}
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                                <svg key={i} className={`w-6 h-6 ${i < activeReview.rating ? 'text-yellow-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            ))}
                            <span className="ml-2 font-bold text-gray-700 text-lg">{activeReview.rating}.0</span>
                        </div>
                        <div className="text-sm text-gray-500 font-medium">
                            {new Date(activeReview.date).toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                    </div>

                    {/* Comment Box */}
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase mb-2">Customer Feedback</p>
                        <div className="bg-white p-4 rounded-lg border border-gray-200 text-gray-700 leading-relaxed shadow-inner">
                            {activeReview.comment || "No written comment provided."}
                        </div>
                    </div>
                </div>

                {/* Modal Actions */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
                    <button
                        onClick={() => setIsModalOpen(false)}
                        className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition shadow-sm"
                    >
                        Close
                    </button>
                    <button
                        onClick={() => deleteReview(activeReview._id)}
                        className="px-5 py-2.5 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition shadow-sm flex items-center gap-2"
                    >
                        <FiTrash2 /> Delete Review
                    </button>
                </div>
            </motion.div>
          )}
        </Modal>
      </div>
    </div>
  );
}