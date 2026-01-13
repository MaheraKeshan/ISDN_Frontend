/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { addToCart, getCart, getTotal, removeFromCart } from "../../utils/cart";
import { BiMinus, BiPlus, BiTrash } from "react-icons/bi";
import { FiShoppingCart, FiArrowRight, FiPackage } from "react-icons/fi";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function CartPage() {
  const [cart, setCart] = useState(getCart());
  const [orderTotal, setOrderTotal] = useState(getTotal());

  useEffect(() => {
    setOrderTotal(getTotal());
  }, [cart]);

  const updateQuantity = (item, change) => {
    addToCart(item, change);
    setCart(getCart());
  };

  const removeItem = (productId) => {
    removeFromCart(productId);
    setCart(getCart());
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] bg-slate-50 font-sans">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-full shadow-lg mb-6"
        >
            <FiShoppingCart className="text-slate-300 text-6xl" />
        </motion.div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Order List Empty</h2>
        <p className="text-slate-500 mb-8 max-w-sm text-center">Your wholesale order list is currently empty. Browse the catalog to add stock items.</p>
        <Link
          to="/products"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:shadow-blue-500/30 transition duration-300 flex items-center gap-2"
        >
          <FiPackage />
          Browse Inventory
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900">Review Wholesale Order</h1>
            <p className="text-slate-500 mt-1">Verify your stock quantities before processing.</p>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items Table */}
          <div className="lg:w-2/3">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              {/* Table Header */}
              <div className="hidden md:grid grid-cols-12 bg-slate-100 p-4 border-b border-slate-200 text-sm font-bold text-slate-600 uppercase tracking-wide">
                <div className="col-span-6">Item Details</div>
                <div className="col-span-2 text-center">Unit Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Subtotal</div>
              </div>

              {/* Cart Items List */}
              <AnimatePresence>
                {cart.map((item) => (
                  <motion.div 
                    key={item.productId}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-12 p-4 border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors items-center"
                  >
                    {/* Product Info */}
                    <div className="col-span-12 md:col-span-6 flex items-center gap-4">
                      <div className="w-20 h-20 bg-slate-100 rounded-lg flex-shrink-0 p-2 border border-slate-200">
                        <img 
                          src={item.image || "/placeholder-product.jpg"} 
                          alt={item.name}
                          className="w-full h-full object-contain mix-blend-multiply"
                          onError={(e) => { e.target.src = "/placeholder-product.jpg" }}
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm md:text-base">{item.name}</h3>
                        <p className="text-xs text-slate-500 font-mono mt-1">ID: {item.productId}</p>
                        <button 
                          onClick={() => removeItem(item.productId)}
                          className="md:hidden text-red-500 hover:text-red-700 text-xs mt-2 flex items-center font-medium"
                        >
                          <BiTrash className="mr-1" /> Remove
                        </button>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="col-span-4 md:col-span-2 flex flex-col items-center justify-center mt-4 md:mt-0">
                        <span className="text-slate-900 font-medium">Rs. {item.price.toFixed(2)}</span>
                        {item.labelledPrice > item.price && (
                            <span className="text-xs text-slate-400 line-through">Rs. {item.labelledPrice.toFixed(2)}</span>
                        )}
                    </div>

                    {/* Quantity Control */}
                    <div className="col-span-4 md:col-span-2 flex items-center justify-center mt-4 md:mt-0">
                      <div className="flex items-center bg-white border border-slate-300 rounded-lg overflow-hidden shadow-sm">
                        <button
                          onClick={() => updateQuantity(item, -1)}
                          className="px-2 py-1 text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
                          disabled={item.qty <= 1}
                        >
                          <BiMinus size={14} />
                        </button>
                        <span className="px-3 py-1 text-slate-900 font-bold text-sm min-w-[2rem] text-center border-x border-slate-200 bg-slate-50">
                            {item.qty}
                        </span>
                        <button
                          onClick={() => updateQuantity(item, 1)}
                          className="px-2 py-1 text-slate-600 hover:bg-slate-100 transition-colors"
                        >
                          <BiPlus size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Total & Remove */}
                    <div className="col-span-4 md:col-span-2 flex items-center justify-end gap-4 mt-4 md:mt-0">
                      <span className="font-bold text-slate-900">
                        Rs. {(item.price * item.qty).toFixed(2)}
                      </span>
                      <button 
                        onClick={() => removeItem(item.productId)}
                        className="hidden md:flex text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-full"
                        title="Remove Item"
                      >
                        <BiTrash size={18} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            
            <div className="mt-6 flex justify-between items-center">
                <Link to="/products" className="text-blue-600 font-semibold hover:text-blue-800 flex items-center gap-2 text-sm">
                    ← Continue Adding Stock
                </Link>
            </div>
          </div>

          {/* Order Summary Side Panel */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold text-slate-900 mb-6 pb-4 border-b border-slate-100">
                Order Summary
              </h2>
              
              <div className="space-y-4 mb-8 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({cart.length} items)</span>
                  <span>Rs. {orderTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Logistics Fee</span>
                  <span className="text-green-600 font-medium">Free Delivery</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Tax (VAT)</span>
                  <span>Calculated at checkout</span>
                </div>
                
                <div className="border-t border-slate-200 pt-4 mt-4">
                  <div className="flex justify-between items-end">
                    <span className="font-bold text-slate-800 text-base">Total Payable</span>
                    <span className="font-extrabold text-2xl text-blue-600">Rs. {orderTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <Link
                to="/checkout"
                state={{ cart }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg shadow-lg hover:shadow-blue-500/30 transition-all duration-300 flex justify-center items-center gap-2"
              >
                Proceed to Checkout <FiArrowRight />
              </Link>

              <div className="mt-6 bg-blue-50 p-4 rounded-lg border border-blue-100">
                <div className="flex items-start gap-3">
                    <FiPackage className="text-blue-600 mt-1 shrink-0" />
                    <p className="text-xs text-blue-800 leading-relaxed">
                        <strong>Bulk Order Note:</strong> Orders exceeding 500 units may require 48 hours for dispatch from the Central RDC.
                    </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}