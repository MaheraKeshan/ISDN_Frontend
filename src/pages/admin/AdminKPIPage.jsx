/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import axios from "axios";
import { 
  FiTrendingUp, 
  FiUsers, 
  FiBox, 
  FiDollarSign, 
  FiActivity,
  FiTruck 
} from "react-icons/fi";
import Loading from "../../components/loading";

export default function AdminKPIPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKPIs = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await axios.get(import.meta.env.VITE_BACKEND_URL + "analytics/kpi", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
      } catch (error) {
        console.error("KPI Load Failed", error);
      } finally {
        setLoading(false);
      }
    };
    fetchKPIs();
  }, []);

  if (loading) return <div className="h-full flex items-center justify-center"><Loading /></div>;
  if (!stats) return <div className="p-8 text-center text-slate-500">No Analytics Data Available</div>;

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Performance Analytics</h1>
        <p className="text-slate-500">Real-time financials and staff performance metrics.</p>
      </div>

      {/* 1. Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Revenue" 
          value={stats.totalRevenue.toLocaleString("en-LK", { style: "currency", currency: "LKR" })} 
          icon={<FiDollarSign />} 
          color="bg-emerald-500" 
        />
        <StatCard 
          title="Total Orders" 
          value={stats.totalOrders} 
          icon={<FiBox />} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Busiest Hub" 
          value={stats.rdcPerformance[0]?.name || "N/A"} 
          sub={stats.rdcPerformance[0] ? `${stats.rdcPerformance[0].value} orders processed` : ""}
          icon={<FiActivity />} 
          color="bg-orange-500" 
        />
        <StatCard 
          title="Top Driver" 
          value={stats.driverPerformance[0]?.name || "N/A"} 
          sub={stats.driverPerformance[0] ? `${stats.driverPerformance[0].value} deliveries` : ""}
          icon={<FiTruck />} 
          color="bg-purple-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* 2. RDC Performance (Bar Chart) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <FiActivity className="text-orange-500" /> RDC Workload Distribution
          </h3>
          <div className="space-y-5">
            {stats.rdcPerformance.length > 0 ? stats.rdcPerformance.map((rdc, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-slate-700">{rdc.name} RDC</span>
                  <span className="font-bold text-slate-900">{rdc.value} Orders</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div 
                    className="bg-orange-500 h-2.5 rounded-full transition-all duration-1000" 
                    style={{ width: `${(rdc.value / stats.totalOrders) * 100}%` }}
                  ></div>
                </div>
              </div>
            )) : <p className="text-sm text-slate-400">No processing data yet.</p>}
          </div>
        </div>

        {/* 3. Driver Leaderboard (Table) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <FiUsers className="text-purple-500" /> Top Logistics Officers
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="p-3 w-16">Rank</th>
                  <th className="p-3">Driver Name</th>
                  <th className="p-3 text-right">Deliveries Completed</th>
                </tr>
              </thead>
              <tbody>
                {stats.driverPerformance.length > 0 ? stats.driverPerformance.map((driver, index) => (
                  <tr key={index} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition">
                    <td className="p-3">
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${index < 3 ? "bg-yellow-100 text-yellow-700" : "bg-slate-100 text-slate-500"}`}>
                            {index + 1}
                        </span>
                    </td>
                    <td className="p-3 font-medium text-slate-700">{driver.name}</td>
                    <td className="p-3 text-right font-bold text-green-600">{driver.value}</td>
                  </tr>
                )) : (
                    <tr><td colSpan="3" className="p-4 text-center text-slate-400">No delivery data yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. Order Status Overview */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-2">
          <h3 className="font-bold text-slate-800 mb-6">Order Lifecycle Breakdown</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {stats.orderStatus.map((status) => (
              <div key={status.name} className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition">
                <span className={`text-xs font-bold uppercase mb-1 px-2 py-0.5 rounded-full ${getStatusColor(status.name)}`}>
                    {status.name}
                </span>
                <span className="text-2xl font-extrabold text-slate-800">{status.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

// Helpers
function StatCard({ title, value, sub, icon, color }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition">
      <div className={`p-4 rounded-lg text-white shadow-lg ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="text-xl font-extrabold text-slate-800">{value}</h3>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

function getStatusColor(status) {
    switch(status) {
        case 'pending': return 'bg-yellow-100 text-yellow-700';
        case 'processing': return 'bg-blue-100 text-blue-700';
        case 'dispatched': return 'bg-purple-100 text-purple-700';
        case 'delivered': return 'bg-green-100 text-green-700';
        case 'canceled': return 'bg-red-100 text-red-700';
        default: return 'bg-gray-100 text-gray-700';
    }
}