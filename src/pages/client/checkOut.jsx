/* eslint-disable no-unused-vars */
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { BiArrowBack, BiCheckCircle, BiUpload, BiCreditCard, BiEnvelope, BiInfoCircle } from "react-icons/bi";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [cart] = useState(location.state?.cart || []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    outletName: "", 
    phoneNumber: "",
    address: "",
    paymentMethod: "card", // Default
    deliveryDate: "", 
  });

  // Payment Specific State
  const [cardDetails, setCardDetails] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [bankReceipt, setBankReceipt] = useState(null); // Base64 string

  const getTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.qty, 0);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCardChange = (e) => {
    setCardDetails({ ...cardDetails, [e.target.name]: e.target.value });
  };

  // Convert File to Base64 for Bank Receipt
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBankReceipt(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // ✅ 1. Handle "Standard Invoice" (Email Only)
  const handleEmailInvoice = async () => {
    if (!validateCommonFields()) return;

    setIsSubmitting(true);
    const token = localStorage.getItem("token");

    try {
        await axios.post(
            `${import.meta.env.VITE_BACKEND_URL}orders/quote`,
            {
                products: cart, 
                total: getTotal(),
                address: formData.address
            },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Proforma Invoice sent to your email!");
    } catch (error) {
        toast.error("Failed to send invoice.");
    } finally {
        setIsSubmitting(false);
    }
  };

  // ✅ 2. Handle "Place Order" (DB Save)
  const placeOrder = async () => {
    if (!validateCommonFields()) return;

    // Specific Validation
    if (formData.paymentMethod === "card") {
        if (!cardDetails.number || !cardDetails.cvc || !cardDetails.expiry) {
            toast.error("Please enter valid credit card details");
            return;
        }
    }
    if (formData.paymentMethod === "bank") {
        if (!bankReceipt) {
            toast.error("Please upload the bank transfer receipt");
            return;
        }
    }

    setIsSubmitting(true);
    const token = localStorage.getItem("token");

    try {
      const orderItems = cart.map(item => ({
        productId: item.productId || item._id, 
        qty: item.qty
      }));

      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}orders`,
        {
          products: orderItems,
          name: formData.outletName, 
          phone: formData.phoneNumber,
          address: formData.address,
          paymentMethod: formData.paymentMethod,
          bankReceipt: bankReceipt, // Send image if exists
          requestedDeliveryDate: formData.deliveryDate
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // ✅ UX UPDATE: Different messages based on payment flow
      if (formData.paymentMethod === 'bank') {
          toast.success(
            <div>
                <span className="font-bold">Receipt Uploaded!</span><br />
                Order submitted for payment verification.
            </div>,
            { duration: 5000, icon: '⏳' }
          );
      } else {
          toast.success(
            <div><span className="font-bold">Order Placed!</span><br />Order has been confirmed.</div>,
            { duration: 5000 }
          );
      }
      
      localStorage.removeItem("cart");
      navigate("/order-confirmation", { state: { order: res.data } });
      
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to submit order");
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateCommonFields = () => {
      if (!formData.phoneNumber || !formData.address || !formData.outletName) {
        toast.error("Please fill all shipping details");
        return false;
      }
      return true;
  };

  if (cart.length === 0) return <div>Cart Empty</div>; 

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate(-1)} className="flex items-center text-slate-500 hover:text-blue-600 mb-8 font-medium">
          <BiArrowBack className="mr-2" /> Back to Cart
        </button>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* LEFT COLUMN: FORMS */}
          <div className="lg:w-2/3 space-y-6">
            
            {/* Shipping Details */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <h3 className="md:col-span-2 text-lg font-bold text-slate-800 border-b pb-2 mb-2">1. Shipping Details</h3>
                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Retail Outlet Name</label>
                    <input type="text" name="outletName" className="w-full px-4 py-3 border border-slate-300 rounded-lg" value={formData.outletName} onChange={handleInputChange} />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Phone</label>
                    <input type="tel" name="phoneNumber" className="w-full px-4 py-3 border border-slate-300 rounded-lg" value={formData.phoneNumber} onChange={handleInputChange} />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Delivery Date</label>
                    <input type="date" name="deliveryDate" className="w-full px-4 py-3 border border-slate-300 rounded-lg" value={formData.deliveryDate} onChange={handleInputChange} />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Address</label>
                    <textarea name="address" rows={2} className="w-full px-4 py-3 border border-slate-300 rounded-lg" value={formData.address} onChange={handleInputChange} />
                </div>
            </div>

            {/* Payment Method Selection */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">2. Payment Method</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {['card', 'bank', 'cod', 'invoice'].map((method) => (
                        <button
                            key={method}
                            onClick={() => setFormData({...formData, paymentMethod: method})}
                            className={`p-4 rounded-xl border-2 text-left transition-all ${
                                formData.paymentMethod === method 
                                ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600" 
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                        >
                            <span className="font-bold text-slate-800 block uppercase text-sm mb-1">
                                {method === 'card' && 'Corporate Card'}
                                {method === 'bank' && 'Bank Transfer'}
                                {method === 'cod' && 'Cash on Delivery'}
                                {method === 'invoice' && 'Standard Invoice'}
                            </span>
                            <span className="text-xs text-slate-500">
                                {method === 'card' && 'Visa / Mastercard'}
                                {method === 'bank' && 'Direct Deposit'}
                                {method === 'cod' && 'Pay driver upon arrival'}
                                {method === 'invoice' && 'Net 30 Terms (Email Only)'}
                            </span>
                        </button>
                    ))}
                </div>

                {/* --- CONDITIONAL UI: CREDIT CARD --- */}
                {formData.paymentMethod === 'card' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                        <div className="flex items-center gap-2 mb-4 text-blue-800"><BiCreditCard /> Secure Card Payment</div>
                        <div className="grid grid-cols-2 gap-4">
                            <input type="text" name="number" placeholder="Card Number" className="col-span-2 w-full p-3 border rounded-lg" onChange={handleCardChange} maxLength={16} />
                            <input type="text" name="name" placeholder="Cardholder Name" className="col-span-2 w-full p-3 border rounded-lg" onChange={handleCardChange} />
                            <input type="text" name="expiry" placeholder="MM/YY" className="w-full p-3 border rounded-lg" onChange={handleCardChange} maxLength={5} />
                            <input type="text" name="cvc" placeholder="CVC" className="w-full p-3 border rounded-lg" onChange={handleCardChange} maxLength={3} />
                        </div>
                    </motion.div>
                )}

                {/* --- CONDITIONAL UI: BANK TRANSFER --- */}
                {formData.paymentMethod === 'bank' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                        {/* UX: Added info box explaining the process */}
                        <div className="bg-blue-50 border border-blue-100 text-blue-800 px-4 py-3 rounded-md flex items-start gap-2 mb-4">
                             <BiInfoCircle className="mt-1 flex-shrink-0" />
                             <p className="text-xs">Your order will be placed in a <strong>"Payment Review"</strong> state. Our admin team will verify your receipt before dispatching the items.</p>
                        </div>

                        <div className="mb-4">
                            <p className="font-bold text-slate-800">ISDN Bank Details:</p>
                            <p className="text-sm text-slate-600 font-mono bg-white p-2 rounded border mt-1">
                                Bank: Commercial Bank<br/>Acc No: 123-456-7890<br/>Branch: Colombo 03
                            </p>
                        </div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Upload Receipt (Required)</label>
                        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center bg-white cursor-pointer hover:bg-slate-50 transition relative">
                            <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                            <BiUpload className="mx-auto text-3xl text-slate-400 mb-2" />
                            <p className="text-sm text-slate-500">{bankReceipt ? "Receipt Uploaded ✅" : "Click to upload image"}</p>
                        </div>
                    </motion.div>
                )}
            </div>
          </div>

          {/* RIGHT COLUMN: SUMMARY & ACTION BUTTON */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 sticky top-24">
              <h2 className="text-lg font-bold text-slate-900 mb-6">Order Summary</h2>
              
              <div className="space-y-3 mb-8 border-b pb-6">
                <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>Rs. {getTotal().toFixed(2)}</span></div>
                <div className="flex justify-between font-bold text-xl text-slate-900 mt-2"><span>Total</span><span>Rs. {getTotal().toFixed(2)}</span></div>
              </div>

              {/* ✅ DYNAMIC BUTTON LOGIC */}
              {formData.paymentMethod === 'invoice' ? (
                  <button
                    onClick={handleEmailInvoice}
                    disabled={isSubmitting}
                    className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition-all flex justify-center items-center gap-2"
                  >
                    {isSubmitting ? "Sending..." : <><BiEnvelope size={20} /> Email Proforma Invoice</>}
                  </button>
              ) : (
                  <button
                    onClick={placeOrder}
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition-all flex justify-center items-center gap-2"
                  >
                    {isSubmitting ? "Processing..." : (
                        <>
                           <BiCheckCircle size={20} /> 
                           {/* Change Text for Bank Transfer to manage expectations */}
                           {formData.paymentMethod === 'bank' ? "Submit for Payment Verification" : "Confirm Wholesale Order"}
                        </>
                    )}
                  </button>
              )}

              <p className="mt-4 text-center text-xs text-slate-400">
                {formData.paymentMethod === 'invoice' 
                    ? "This will NOT place an order. It sends a quote for approval." 
                    : "By confirming, you agree to the ISDN Distribution Agreement."}
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}