/* eslint-disable no-unused-vars */
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FiSearch, FiX, FiStar, FiSend, FiArrowLeft, FiEdit, FiPackage, FiMessageSquare } from "react-icons/fi";
import { AnimatePresence, motion } from "framer-motion";
import Loading from "../../components/loading";
import Header from "../../components/header";

export default function ReviewsPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [typingTimeout, setTypingTimeout] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [review, setReview] = useState({
    rating: 5,
    comment: "",
  });
  const [hasSearched, setHasSearched] = useState(false);
  const [userReviews, setUserReviews] = useState([]);
  const [productReviews, setProductReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeout) clearTimeout(typingTimeout);
    };
  }, [typingTimeout]);

  // Product search handler
  const handleSearch = useCallback(async (searchQuery) => {
    if (searchQuery.length === 0) {
      setProducts([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}products/search/${encodeURIComponent(searchQuery)}`
      );
      
      // Fetch reviews for each product in parallel
      const productsWithReviews = await Promise.all(
        response.data.map(async (product) => {
          try {
            const reviewsResponse = await axios.get(
              `${import.meta.env.VITE_BACKEND_URL}reviews/product/${product._id}`
            );
            const reviews = reviewsResponse.data || [];
            
            // Calculate average rating and count
            const averageRating = reviews.length > 0 
              ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
              : 0;
            
            return {
              ...product,
              reviews,
              averageRating: parseFloat(averageRating),
              reviewCount: reviews.length
            };
          } catch (error) {
            console.error(`Error fetching reviews for product ${product._id}:`, error);
            return {
              ...product,
              reviews: [],
              averageRating: 0,
              reviewCount: 0
            };
          }
        })
      );
      
      setProducts(productsWithReviews);
      setHasSearched(true);
    } catch (error) {
      toast.error("Error fetching inventory data");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Debounced search input
  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);

    if (typingTimeout) clearTimeout(typingTimeout);
    setTypingTimeout(
      setTimeout(() => {
        handleSearch(value);
      }, 500)
    );
  };

  const clearSearch = () => {
    setQuery("");
    setProducts([]);
    setHasSearched(false);
    if (typingTimeout) clearTimeout(typingTimeout);
  };

  // Load user reviews and product reviews for selected product
  useEffect(() => {
    if (selectedProduct) {
      loadUserReviews();
      loadProductReviews();
    }
  }, [selectedProduct]);

  const loadUserReviews = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}reviews/user/${selectedProduct._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      setUserReviews(response.data || []);
    } catch (error) {
      console.error("Error loading partner reviews:", error);
    }
  };

  const loadProductReviews = async () => {
    try {
      setReviewsLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}reviews/product/${selectedProduct._id}`
      );
      
      setProductReviews(response.data || []);
    } catch (error) {
      console.error("Error loading product reviews:", error);
      toast.error("Failed to load feedback history");
      setProductReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  // Submit review handler
  const submitReview = async (e) => {
    e.preventDefault();
    
    if (!selectedProduct) {
      toast.error("Please select an item first");
      return;
    }

    if (review.comment.trim().length < 10) {
      toast.error("Please provide detailed feedback (min 10 characters)");
      return;
    }

    try {
      setIsLoading(true);
      
      const reviewData = {
        productId: selectedProduct._id,
        rating: review.rating,
        comment: review.comment,
      };

      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}reviews`,
        reviewData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success("Feedback submitted to Quality Control!");
      setReview({ rating: 5, comment: "" });
      loadUserReviews();
      loadProductReviews();
    } catch (error) {
      console.error("Submission error:", error);
      
      if (error.response?.status === 401) {
        toast.error("Please log in to submit feedback");
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to submit feedback");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate average rating for product
  const calculateAverageRating = () => {
    if (productReviews.length === 0) return 0;
    const total = productReviews.reduce((sum, review) => sum + review.rating, 0);
    return (total / productReviews.length).toFixed(1);
  };

  // Star rating component
  const StarRating = ({ rating, setRating, disabled = false, size = "md" }) => {
    const starSize = size === "sm" ? "h-4 w-4" : "h-6 w-6";
    
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => !disabled && setRating(star)}
            className={`focus:outline-none ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
            disabled={disabled}
          >
            <FiStar
              className={`${starSize} transition-colors duration-200 ${
                star <= rating ? "text-yellow-400 fill-yellow-400" : "text-slate-300"
              }`}
            />
          </button>
        ))}
        <span className={`ml-2 text-slate-600 font-mono ${size === "sm" ? "text-xs" : "text-sm"}`}>
          {Number(rating).toFixed(1)}
        </span>
      </div>
    );
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-slate-900 to-blue-900 pt-32 pb-16 px-4 text-white">
        <div className="max-w-4xl mx-auto text-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <div className="inline-flex items-center gap-2 bg-blue-800/50 border border-blue-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
                  <FiMessageSquare /> Quality Assurance
                </div>
                <h1 className="text-3xl md:text-5xl font-extrabold mb-4">
                    {selectedProduct ? "Submit Item Feedback" : "Retail Partner Feedback Portal"}
                </h1>
                <p className="text-blue-100 max-w-2xl mx-auto text-lg">
                    {selectedProduct
                    ? `Reporting quality or delivery issues for: ${selectedProduct.name}`
                    : "Search for wholesale items to report quality issues, packaging feedback, or delivery satisfaction."}
                </p>
            </motion.div>
        </div>
      </section>

      <div className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto -mt-8 relative z-10 pb-20">
        
        {/* Product Search Section */}
        {!selectedProduct && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-xl border border-slate-200 p-6 md:p-8"
          >
            <div className="relative mb-8">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Search inventory by Name, SKU, or Category..."
                className="block w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-800 font-medium placeholder:text-slate-400 transition-all"
                value={query}
                onChange={handleInputChange}
              />
              {query && (
                <button
                  onClick={clearSearch}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center"
                >
                  <FiX className="h-5 w-5 text-slate-400 hover:text-slate-600 transition-colors" />
                </button>
              )}
            </div>

            {/* Search Results */}
            <AnimatePresence>
              {query.length === 0 && !hasSearched ? (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-12"
                >
                  <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FiPackage className="h-10 w-10 text-slate-300" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">
                    Search Inventory
                  </h3>
                  <p className="text-slate-500 max-w-sm mx-auto">
                    Enter a product name to see feedback from other regional centers and retail partners.
                  </p>
                </motion.div>
              ) : isLoading ? (
                <motion.div
                  key="loading-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-center items-center h-48"
                >
                  <Loading />
                </motion.div>
              ) : products.length === 0 && hasSearched ? (
                <motion.div
                  key="no-results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-12"
                >
                   <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FiSearch className="h-10 w-10 text-slate-300" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">
                    Item Not Found
                  </h3>
                  <p className="text-slate-500">
                    We couldn't locate any inventory items matching "<span className="font-semibold text-slate-900">{query}</span>"
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  {products.map((product) => (
                    <motion.div
                      key={product._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ scale: 1.01, borderColor: '#3b82f6' }}
                      whileTap={{ scale: 0.99 }}
                      className="bg-white p-4 rounded-lg border border-slate-200 cursor-pointer transition-all duration-200 hover:shadow-lg group"
                      onClick={() => setSelectedProduct(product)}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0 bg-slate-100 rounded-lg p-2">
                          <img
                            src={product.image || "/placeholder-product.jpg"}
                            alt={product.name}
                            className="h-16 w-16 object-contain mix-blend-multiply"
                            onError={(e) => {
                              e.target.src = "/placeholder-product.jpg";
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                            {product.name}
                          </h3>
                          <p className="text-xs text-slate-500 font-mono mb-2 truncate">
                            ID: {product._id.substring(0, 8).toUpperCase()}
                          </p>
                          
                          <div className="flex flex-wrap gap-2 items-center">
                            {product.category && (
                                <span className="inline-block bg-slate-100 text-slate-600 text-[10px] font-bold uppercase px-2 py-1 rounded">
                                {product.category}
                                </span>
                            )}
                            {product.averageRating > 0 && (
                                <div className="flex items-center bg-yellow-50 px-2 py-1 rounded border border-yellow-100">
                                <FiStar className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                                <span className="text-xs font-bold text-yellow-700 ml-1">
                                    {product.averageRating.toFixed(1)}
                                </span>
                                <span className="text-[10px] text-yellow-600 ml-1">
                                    ({product.reviewCount})
                                </span>
                                </div>
                            )}
                          </div>
                        </div>
                        <FiArrowLeft className="rotate-180 text-slate-300 group-hover:text-blue-500 transition-colors" />
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Selected Product & Review Form */}
        {selectedProduct && (
          <div className="space-y-6">
            
            {/* Header / Navigation Back */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-200"
            >
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => {
                        setSelectedProduct(null);
                        setUserReviews([]);
                        setProductReviews([]);
                        setReview({ rating: 5, comment: "" });
                        }}
                        className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                    >
                        <FiArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">{selectedProduct.name}</h2>
                        <p className="text-xs text-slate-500 font-mono">SKU: {selectedProduct._id.substring(0, 8).toUpperCase()}</p>
                    </div>
                </div>
                {selectedProduct.category && (
                    <span className="hidden sm:inline-block bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
                    {selectedProduct.category}
                    </span>
                )}
            </motion.div>

            <div className="grid lg:grid-cols-3 gap-8">
                
                {/* Left Column: Review Form */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-1"
                >
                    <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 sticky top-24">
                        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <FiEdit className="text-blue-600" />
                            Submit Feedback
                        </h3>
                        
                        <form onSubmit={submitReview} className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">
                                    Quality Rating
                                </label>
                                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex justify-center">
                                    <StarRating
                                        rating={review.rating}
                                        setRating={(rating) => setReview({ ...review, rating })}
                                        size="lg"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                htmlFor="comment"
                                className="block text-sm font-bold text-slate-700 mb-2"
                                >
                                Detailed Comments
                                </label>
                                <textarea
                                id="comment"
                                name="comment"
                                rows={6}
                                className="block w-full text-sm border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50 focus:bg-white transition-all resize-none"
                                placeholder="Please describe packaging condition, product quality, or delivery handling issues..."
                                value={review.comment}
                                onChange={(e) =>
                                    setReview({ ...review, comment: e.target.value })
                                }
                                required
                                minLength={10}
                                maxLength={500}
                                />
                                <div className="flex justify-between mt-1">
                                    <p className="text-xs text-slate-400">Min. 10 characters</p>
                                    <p className={`text-xs ${review.comment.length >= 500 ? 'text-red-500' : 'text-slate-400'}`}>
                                        {review.comment.length}/500
                                    </p>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading || review.comment.trim().length < 10}
                                className="w-full inline-flex items-center justify-center px-4 py-3 border border-transparent text-sm font-bold rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {isLoading ? (
                                    <>
                                        <Loading className="w-4 h-4 mr-2" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <FiSend className="mr-2 h-4 w-4" />
                                        Submit Report
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </motion.div>

                {/* Right Column: Reviews List */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2 space-y-6"
                >
                    {/* User's Past Reviews */}
                    {userReviews.length > 0 && (
                        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                            <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide mb-4">Your Past Reports</h3>
                            <div className="space-y-4">
                                {userReviews.map((userReview) => (
                                <div key={userReview._id} className="bg-white p-4 rounded-lg shadow-sm border border-blue-100">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded">You</span>
                                            <span className="text-xs text-slate-400">{formatDate(userReview.date)}</span>
                                        </div>
                                        <StarRating rating={userReview.rating} disabled={true} size="sm" />
                                    </div>
                                    <p className="text-slate-700 text-sm leading-relaxed">{userReview.comment}</p>
                                </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* All Reviews */}
                    <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 min-h-[400px]">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Partner Feedback History</h3>
                                <p className="text-xs text-slate-500">Feedback from verified retail partners</p>
                            </div>
                            {productReviews.length > 0 && (
                                <div className="text-right">
                                    <div className="text-2xl font-black text-slate-900">{calculateAverageRating()}</div>
                                    <div className="flex justify-end">
                                        <StarRating rating={parseFloat(calculateAverageRating())} disabled={true} size="sm" />
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1">{productReviews.length} Reports</p>
                                </div>
                            )}
                        </div>

                        {reviewsLoading ? (
                            <div className="flex justify-center items-center py-12">
                                <Loading />
                            </div>
                        ) : productReviews.length === 0 ? (
                            <div className="text-center py-12 bg-slate-50 rounded-lg border border-slate-100 border-dashed">
                                <FiMessageSquare className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                                <h4 className="text-base font-bold text-slate-700 mb-1">No Feedback Records</h4>
                                <p className="text-sm text-slate-500">
                                    No quality reports have been filed for this item yet.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {productReviews.map((productReview) => (
                                <div key={productReview._id} className="border-b border-slate-100 pb-6 last:border-0 last:pb-0">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                                {productReview.userName ? productReview.userName.charAt(0) : 'R'}
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-900">
                                                    {productReview.userName || 'Retail Partner'}
                                                </h4>
                                                <p className="text-xs text-slate-400">{formatDate(productReview.date)}</p>
                                            </div>
                                        </div>
                                        {productReview.verifiedPurchase && (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 border border-green-200">
                                                Verified Stock
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div className="ml-11">
                                        <div className="mb-2">
                                            <StarRating rating={productReview.rating} disabled={true} size="sm" />
                                        </div>
                                        <p className="text-slate-700 text-sm leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                                            {productReview.comment}
                                        </p>
                                    </div>
                                </div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}