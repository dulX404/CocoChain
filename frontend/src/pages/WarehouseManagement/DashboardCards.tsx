import { useEffect, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css"; 
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { getAllStorage } from "../../api/storageApi";
import { getAllStockBatches } from "../../api/stockBatchApi";
import { getAllStaff } from "../../api/staffApi"; // Make sure this API exists

interface StorageData {
  availability: string;
  count: number;
  [key: string]: string | number;
}
interface StockStatusData {
  status: string;
  count: number;
  [key: string]: string | number;
}

export default function DashboardCards() {
  const [date, setDate] = useState<any>(new Date());
  const [pieData, setPieData] = useState<StorageData[]>([
    { availability: "Available", count: 0 },
    { availability: "Occupied", count: 0 },
  ]);
  const [barData, setBarData] = useState<StockStatusData[]>([
    { status: "pending", count: 0 },
    { status: "delivered", count: 0 },
  ]);
  const [stats, setStats] = useState([
    { title: "Total Staff", value: "0", icon: "👨‍💼" },
    { title: "Stock Batches", value: "0", icon: "📦" },
    { title: "Available Storage", value: "0", icon: "🏢" },
  ]);

  const PIE_COLORS = ["#4CAF50", "#F44336"];
  const BAR_COLORS: Record<string, string> = {
    pending: "#1B5E20",
    delivered: "#66BB6A",
  };

  useEffect(() => {
    const fetchStorageData = async () => {
      try {
        const res = await getAllStorage();
        const storageRows = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
        const availableCount = storageRows.filter((r: any) => r.availability === "Available").length;
        const occupiedCount = storageRows.filter((r: any) => r.availability === "Occupied").length;
        setPieData([
          { availability: "Available", count: availableCount },
          { availability: "Occupied", count: occupiedCount },
        ]);
        setStats((prev) => prev.map((s) =>
          s.title === "Available Storage" ? { ...s, value: availableCount.toString() } : s
        ));
      } catch (err) {
        console.error("Failed to fetch storage data", err);
      }
    };
    fetchStorageData();
  }, []);

  useEffect(() => {
    const fetchStockData = async () => {
      try {
        const batches = await getAllStockBatches();
        const rows = Array.isArray(batches) ? batches : batches?.data ?? [];
        const pendingCount = rows.filter((b: any) => b.status === "pending").length;
        const deliveredCount = rows.filter((b: any) => b.status === "delivered").length;
        setBarData([
          { status: "pending", count: pendingCount },
          { status: "delivered", count: deliveredCount },
        ]);
        setStats((prev) => prev.map((s) =>
          s.title === "Stock Batches" ? { ...s, value: rows.length.toString() } : s
        ));
      } catch (err) {
        console.error("Failed to fetch stock batches", err);
      }
    };
    fetchStockData();
  }, []);

  useEffect(() => {
    const fetchStaffData = async () => {
      try {
        const res = await getAllStaff();
        const staffRows = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
        setStats((prev) => prev.map((s) =>
          s.title === "Total Staff" ? { ...s, value: staffRows.length.toString() } : s
        ));
      } catch (err) {
        console.error("Failed to fetch staff data", err);
      }
    };
    fetchStaffData();
  }, []);

  const handleCalendarChange = (value: any) => setDate(value);

  return (
    <div className="ml-[280px] p-7">
      {/* Stats Grid */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-6 mb-8">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="bg-gradient-to-br from-slate-900 via-slate-800 to-green-900 rounded-xl p-6 shadow-lg text-gray-100 transform transition duration-300 hover:-translate-y-1 hover:scale-105 hover:shadow-2xl"
          >
            <div className="flex items-center mb-3">
              <span className="text-2xl mr-3">{stat.icon}</span>
              <p className="text-sm text-green-100 m-0">{stat.title}</p>
            </div>
            <p className="text-2xl font-bold m-0">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Charts + Calendar */}
      <div className="flex flex-wrap gap-8 justify-center">
        {/* Calendar */}
        <div className="w-[350px] h-[350px] bg-gradient-to-br from-slate-900 via-slate-800 to-green-900 rounded-xl p-5 text-gray-100 shadow-lg transition duration-300 hover:shadow-2xl">
          <h3 className="text-gray-300 mb-3">Calendar</h3>
          <Calendar
            onChange={handleCalendarChange}
            value={date}
            className="rounded-lg overflow-hidden text-gray-800" // Darker text for dates
            tileClassName={() => "text-gray-800"} // Ensure dates use dark text
          />
        </div>

        {/* Pie Chart */}
        <div className="w-[350px] h-[350px] bg-gradient-to-br from-slate-900 via-slate-800 to-green-900 rounded-xl p-5 text-gray-100 shadow-lg transition duration-300 hover:shadow-2xl">
          <h3 className="text-gray-300 mb-2">Storage Availability</h3>
          <PieChart width={300} height={300}>
            <Pie
              data={pieData as any}
              dataKey="count"
              nameKey="availability"
              cx="50%"
              cy="50%"
              outerRadius={110}
              label
            >
              {pieData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        </div>

        {/* Bar Chart */}
        <div className="w-[350px] h-[350px] bg-gradient-to-br from-slate-900 via-slate-800 to-green-900 rounded-xl p-5 text-gray-100 shadow-lg transition duration-300 hover:shadow-2xl">
          <h3 className="text-gray-300 mb-2">Stock Status</h3>
          <BarChart width={300} height={300} data={barData as any}>
            <CartesianGrid stroke="#0b3b21" strokeDasharray="4 2" />
            <XAxis dataKey="status" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend verticalAlign="bottom" height={36} />
            <Bar dataKey="count">
              {barData.map((entry, idx) => (
                <Cell key={`bar-cell-${idx}`} fill={BAR_COLORS[entry.status] ?? "#94a3b8"} />
              ))}
            </Bar>
          </BarChart>
        </div>
      </div>
    </div>
  );
}
