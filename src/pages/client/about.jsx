/* eslint-disable no-unused-vars */
import { motion } from "framer-motion";
import { 
  Truck, 
  Globe, 
  Users, 
  ShieldCheck,
  Target,
  Award,
  Building2,
  ChevronRight
} from "lucide-react";
import { Link } from "react-router-dom";

export default function AboutPage() {
  return (
    <div className="w-full min-h-screen bg-white text-slate-800 overflow-hidden pt-20 font-sans">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-50 to-blue-50 py-24 px-4 border-b border-slate-200">
        <div className="max-w-screen-xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="inline-block px-4 py-1.5 mb-6 text-xs font-bold tracking-wider text-blue-700 uppercase bg-blue-100 rounded-full">
              Since 1998
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-6 leading-tight">
              Powering the Island's <br/>
              <span className="text-blue-600">Supply Chain</span>
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-3xl mx-auto"
            >
              At <span className="font-bold text-slate-800">ISDN</span>, we connect manufacturers to over 5,000 retail outlets through a robust network of Regional Distribution Centres (RDCs), ensuring goods reach every corner of the island within 48 hours.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Our Story / Company Overview Section */}
      <section className="py-20 px-4">
        <div className="max-w-screen-xl mx-auto">
          <motion.div 
            className="grid md:grid-cols-2 gap-12 items-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ x: -50 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-100"
            >
              <img
                src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=2070&auto=format&fit=crop"
                alt="ISDN Warehouse Operations"
                className="w-full h-[400px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent">
                <div className="absolute bottom-6 left-6 text-white">
                  <p className="font-bold text-lg">Central RDC</p>
                  <p className="text-sm text-slate-300">Hub of Operations</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ x: 50 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-slate-900">Our Story</h2>
              <p className="text-slate-600 leading-relaxed mb-4 text-lg">
                Established to solve the logistical challenges of island-wide distribution, ISDN has grown from a single warehouse to a massive network operating five strategic Regional Distribution Centres (North, South, East, West, and Central).
              </p>
              <p className="text-slate-600 leading-relaxed mb-8 text-lg">
                Today, we are undergoing a massive digital transformation. By moving away from manual spreadsheets to a <span className="text-blue-600 font-semibold">Centralised Cloud Management System</span>, we are setting new standards for efficiency, real-time inventory tracking, and automated logistics.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
                    <Building2 className="text-blue-600" size={20}/>
                    <span className="font-semibold text-slate-700">5 Regional Centers</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
                    <Users className="text-blue-600" size={20}/>
                    <span className="font-semibold text-slate-700">5,000+ Partners</span>
                </div>
              </div>

              <div className="mt-8">
                <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 text-blue-700 font-bold hover:text-blue-800 transition-colors group"
                >
                    View Our Network Map
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Mission / Values Section */}
      <section className="py-20 bg-slate-900 text-white px-4">
        <div className="max-w-screen-xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-bold mb-4">Why Retailers Trust ISDN</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">
              We don't just move boxes; we ensure business continuity for thousands of shops.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="bg-slate-800 p-8 rounded-2xl border border-slate-700 hover:border-blue-500 transition-colors duration-300"
            >
              <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-blue-900/50 text-blue-400 mx-auto mb-6">
                <Globe size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-center">Island-Wide Reach</h3>
              <p className="text-slate-400 text-center leading-relaxed">
                No district is out of reach. Our fleet covers the entire island, ensuring equal access to FMCG products for urban supermarkets and rural resellers alike.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="bg-slate-800 p-8 rounded-2xl border border-slate-700 hover:border-blue-500 transition-colors duration-300"
            >
              <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-blue-900/50 text-blue-400 mx-auto mb-6">
                <ShieldCheck size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-center">Reliability Guaranteed</h3>
              <p className="text-slate-400 text-center leading-relaxed">
                We operate with a strict 24-48 hour delivery window. Our new real-time tracking system eliminates uncertainty and stock-outs.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="bg-slate-800 p-8 rounded-2xl border border-slate-700 hover:border-blue-500 transition-colors duration-300"
            >
              <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-blue-900/50 text-blue-400 mx-auto mb-6">
                <Target size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-center">Data-Driven Supply</h3>
              <p className="text-slate-400 text-center leading-relaxed">
                Our centralized inventory management uses predictive analytics to balance stock levels across RDCs, minimizing waste and maximizing availability.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Leadership Team Section */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-screen-xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Corporate Leadership</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Decades of experience in logistics, supply chain management, and retail strategy.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                name: "James Sterling",
                role: "Chief Executive Officer",
                bio: "20+ years in international logistics and FMCG strategy.",
                img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1587&auto=format&fit=crop"
              },
              {
                name: "Sarah Dias",
                role: "Head of Operations (Central)",
                bio: "Expert in warehouse optimization and fleet management.",
                img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1588&auto=format&fit=crop"
              },
              {
                name: "Michael Chen",
                role: "Chief Technology Officer",
                bio: "Leading the ISDN digital transformation initiative.",
                img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=1470&auto=format&fit=crop"
              },
              {
                name: "Priya Patel",
                role: "Director of Sales",
                bio: "Managing relationships with our 5,000+ retail partners.",
                img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=1661&auto=format&fit=crop"
              }
            ].map((person, index) => (
              <motion.div
                key={person.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 text-center hover:shadow-md transition-shadow"
              >
                <div className="relative rounded-full overflow-hidden w-40 h-40 mx-auto mb-6 border-4 border-slate-50">
                  <img 
                    src={person.img} 
                    alt={person.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{person.name}</h3>
                <p className="text-blue-600 font-semibold text-sm mb-3 uppercase tracking-wide">{person.role}</p>
                <p className="text-slate-500 text-sm leading-relaxed">{person.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-blue-700 to-slate-800 text-white px-4">
        <div className="max-w-screen-xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-block p-3 rounded-full bg-white/10 mb-6">
                <Truck size={32} className="text-blue-200" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to Streamline Your Supply?</h2>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-10">
              Join the IslandLink network today. Register as a retail partner and get access to our real-time ordering portal.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-3 bg-white hover:bg-blue-50 text-blue-900 font-bold py-4 px-10 rounded-lg shadow-lg transform hover:-translate-y-1 transition-all duration-300 ease-in-out"
            >
              Become a Partner
              <ChevronRight size={20} className="ml-1" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}