/* eslint-disable no-unused-vars */
import { useState } from "react";
import { motion } from "framer-motion";
import { 
  FiMapPin, 
  FiPhone, 
  FiMail, 
  FiClock,
  FiSend,
  FiCheckCircle,
  FiHelpCircle
} from "react-icons/fi";
import { FaLinkedin, FaFacebook, FaTwitter } from "react-icons/fa"; // Swapped Instagram for LinkedIn

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "General Inquiry", // Added subject for B2B context
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    // TODO: Integrate with backend or email service
    setSubmitted(true);
  }

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-800 overflow-hidden pt-20 font-sans">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-slate-900 to-blue-900 py-20 px-4 text-white">
        <div className="max-w-screen-xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 bg-blue-800/50 border border-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
                <FiHelpCircle />
                <span>24/7 Retailer Support</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
              Contact IslandLink Support
            </h1>
            <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto">
              Need help with an order, delivery tracking, or becoming a partner? Our logistics team is here to assist.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 px-4">
        <div className="max-w-screen-xl mx-auto">
          {submitted ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white border border-green-200 p-12 rounded-2xl text-center max-w-2xl mx-auto shadow-xl"
            >
              <div className="bg-green-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <FiCheckCircle className="text-4xl text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Inquiry Received</h2>
              <p className="text-lg text-slate-500 mb-8">
                Your ticket has been created successfully. A support agent will contact you within 24 hours.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="inline-flex items-center gap-2 bg-slate-100 text-slate-700 hover:bg-slate-200 px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Submit New Ticket
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto"
            >
              {/* Contact Form */}
              <motion.div
                initial={{ x: -50 }}
                whileInView={{ x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="flex-[1.5] bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-slate-200"
              >
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Submit a Request</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block mb-2 text-sm font-bold text-slate-700">
                        Full Name / Company Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-slate-50 focus:bg-white"
                        placeholder="e.g. ABC Supermarket"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block mb-2 text-sm font-bold text-slate-700">
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-slate-50 focus:bg-white"
                        placeholder="contact@company.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="block mb-2 text-sm font-bold text-slate-700">
                        Subject
                    </label>
                    <select
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white"
                    >
                        <option>General Inquiry</option>
                        <option>Order Status & Tracking</option>
                        <option>Report Damaged Goods</option>
                        <option>Partnership Request</option>
                        <option>Billing Issue</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block mb-2 text-sm font-bold text-slate-700">
                      Message Details
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all bg-slate-50 focus:bg-white"
                      placeholder="Please include Order ID if applicable..."
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-lg shadow-lg shadow-blue-200 transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <FiSend size={18} />
                    Send Message
                  </motion.button>
                </form>
              </motion.div>

              {/* Contact Details Side Panel */}
              <motion.div
                initial={{ x: 50 }}
                whileInView={{ x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="flex-1 space-y-8"
              >
                {/* Info Card */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                  <h2 className="text-xl font-bold text-slate-900 mb-6">Head Office</h2>
                  
                  <ul className="space-y-6">
                    <li className="flex items-start gap-4">
                      <div className="bg-blue-50 p-3 rounded-lg text-blue-600 shrink-0">
                        <FiMapPin size={22} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Central Region Hub</h3>
                        <p className="text-slate-600 mt-1">
                            IslandLink HQ, Logistics Park<br/>
                            Central Province, Sri Lanka
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-4">
                      <div className="bg-blue-50 p-3 rounded-lg text-blue-600 shrink-0">
                        <FiPhone size={22} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Hotline</h3>
                        <p className="text-slate-600 mt-1 font-mono">+94 11 234 5678</p>
                        <p className="text-xs text-slate-400">Mon-Fri, 8am - 6pm</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-4">
                      <div className="bg-blue-50 p-3 rounded-lg text-blue-600 shrink-0">
                        <FiMail size={22} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Email</h3>
                        <a href="mailto:support@islandlink.lk" className="text-blue-600 hover:underline mt-1 block">
                            support@islandlink.lk
                        </a>
                      </div>
                    </li>
                  </ul>
                </div>

                {/* Social Card */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4">Connect With Us</h3>
                    <div className="flex gap-3">
                        <a href="#" className="bg-slate-100 hover:bg-[#0077b5] hover:text-white text-slate-600 p-3 rounded-lg transition-colors duration-300">
                            <FaLinkedin size={20} />
                        </a>
                        <a href="#" className="bg-slate-100 hover:bg-[#1877f2] hover:text-white text-slate-600 p-3 rounded-lg transition-colors duration-300">
                            <FaFacebook size={20} />
                        </a>
                        <a href="#" className="bg-slate-100 hover:bg-[#1da1f2] hover:text-white text-slate-600 p-3 rounded-lg transition-colors duration-300">
                            <FaTwitter size={20} />
                        </a>
                    </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Map Section */}
      <section className="px-4 pb-20">
        <div className="max-w-screen-xl mx-auto h-[400px] bg-slate-200 rounded-2xl overflow-hidden shadow-inner border border-slate-300 relative group">
          {/* Using a static placeholder image or valid embed is safer than the broken link */}
          <iframe
            title="IslandLink Location"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126743.56436561575!2d79.81368499256976!3d6.922001981881775!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae253d10f7a7003%3A0x320b2e4d32d3838d!2sColombo%2C%20Sri%20Lanka!5e0!3m2!1sen!2sus!4v1709462845341!5m2!1sen!2sus"
            width="100%"
            height="100%"
            style={{ border: 0, filter: "grayscale(20%)" }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="group-hover:filter-none transition-all duration-500"
          ></iframe>
        </div>
      </section>
    </div>
  );
}