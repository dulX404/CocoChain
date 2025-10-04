import { useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Payroll {
  _id: string;
  staffId: string;
  name: string;
  role: string;
  month: string;
  basicSalary: number;
  otHours: number;
  otRate: number;
  penalties: number;
  bonus: number;
  taxRate: number;
  absentDays: number;
  perDaySalary: number;
  netSalary: number;
}

const EmployeeLatestPayroll = () => {
  const [staffId, setStaffId] = useState("");
  const [payroll, setPayroll] = useState<Payroll | null>(null);
  const [error, setError] = useState("");

  const handleStaffIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length > 10) {
      setError("❌ Employee ID cannot exceed 10 characters.");
      return;
    } else {
      setError("");
      setStaffId(value);
    }
  };

  const fetchPayroll = async () => {
    if (!staffId) {
      setError("Please enter Employee ID");
      return;
    }
    try {
      const res = await axios.get(
        `http://localhost:5000/api/payroll/employee/latest/${staffId}`
      );
      setPayroll(res.data);
      setError("");
    } catch (err) {
      console.error(err);
      setPayroll(null);
      setError("Payroll not found");
    }
  };

  const downloadPDF = async (payroll: Payroll) => {
    const doc = new jsPDF();
    const logoUrl = "/logo.png";
    const signatureUrl = "/signature.jpeg";

    const loadImage = async (url: string) => {
      const blob = await fetch(url).then((r) => r.blob());
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    };

    const logoData = await loadImage(logoUrl);
    const signatureData = await loadImage(signatureUrl);

    const now = new Date();
    const dateStr = now.toLocaleDateString();
    const timeStr = now.toLocaleTimeString();
    const monthName = new Date(payroll.month + "-01").toLocaleDateString(
      "en-US",
      { year: "numeric", month: "long" }
    );

    // Header
    doc.addImage(logoData, "PNG", 15, 10, 30, 30);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("COCOCHAIN", 105, 20, { align: "center" });

    doc.setFontSize(12);
    let leftY = 45;
    doc.text("COCOCHAIN Pvt Ltd", 20, leftY);
    doc.text("Email: support@cocochain.com", 20, leftY + 10);
    doc.text("Phone: +94 77 123 4567", 20, leftY + 20);
    doc.text("www.cocochain.com", 20, leftY + 30);

    let rightX = 200 - 20;
    let rightY = 45;
    doc.text(`Date   : ${dateStr}`, rightX, rightY + 10, { align: "right" });
    doc.text(`Time   : ${timeStr}`, rightX, rightY + 20, { align: "right" });

    // Employee Info Table
    autoTable(doc, {
      startY: rightY + 40,
      head: [["Staff ID", "Name", "Role", "Month"]],
      body: [[payroll.staffId, payroll.name, payroll.role, monthName]],
      headStyles: { fillColor: [0, 128, 0], textColor: 255 },
    });

    let afterTableY = (doc as any).lastAutoTable.finalY + 5;
    doc.setLineWidth(0.5);
    doc.line(20, afterTableY, 190, afterTableY);

    // Payroll Details Table
    autoTable(doc, {
      startY: afterTableY + 10,
      head: [["Component", "Amount"]],
      body: [
        ["Basic Salary", payroll.basicSalary.toFixed(2)],
        ["Per Day Salary", payroll.perDaySalary.toFixed(2)],
        ["Absent Days", payroll.absentDays],
        ["Absent Deduction", (payroll.perDaySalary * payroll.absentDays).toFixed(2)],
        ["Overtime Hours", payroll.otHours],
        ["Overtime Rate", payroll.otRate.toFixed(2)],
        ["OT Payment", (payroll.otHours * payroll.otRate).toFixed(2)],
        ["Bonus", payroll.bonus.toFixed(2)],
        ["Penalties", payroll.penalties.toFixed(2)],
        ["Tax Rate", (payroll.taxRate * 100).toFixed(0) + "%"],
        ["Net Salary", payroll.netSalary.toFixed(2)],
      ],
      theme: "grid",
      headStyles: { fillColor: [0, 128, 0], textColor: 255 },
      bodyStyles: { textColor: 0 },
    });

    // Signature
    const pageHeight = doc.internal.pageSize.height;
    doc.addImage(signatureData, "PNG", 150, pageHeight - 50, 40, 20);
    doc.setFontSize(12);
    doc.text("Manager Signature", 170, pageHeight - 25, { align: "center" });

    // Footer
    doc.setFontSize(10);
    doc.text("This is a computer-generated payslip.", 105, pageHeight - 10, {
      align: "center",
    });

    doc.save(`Payslip_${payroll.staffId}_${monthName}.pdf`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-6">
      <div className="bg-white shadow-2xl rounded-3xl w-full max-w-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-800 text-white text-center py-6 relative">
          <h2 className="text-2xl font-bold relative z-10">🥥 Coconut Supply Payroll</h2>
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle,rgba(255,255,255,0.1)1px,transparent 1px)] bg-[length:20px_20px] opacity-40"></div>
        </div>

        {/* Form */}
        <div className="p-8">
          <div className="mb-6">
            <input
              type="text"
              value={staffId}
              onChange={handleStaffIdChange}
              placeholder="Enter your Employee ID"
              className={`w-full p-3 border-2 rounded-2xl focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-300 transition ${
                error ? "border-red-500 bg-red-50" : "border-green-200 bg-green-50"
              }`}
            />
          </div>
          <button
            onClick={fetchPayroll}
            className="w-full bg-gradient-to-r from-green-500 to-green-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all"
          >
            Fetch Payroll
          </button>

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg border-l-4 border-red-600">
              {error}
            </div>
          )}

          {payroll && (
            <div className="mt-8 animate-fadeIn space-y-6">
              <div className="bg-green-700 text-white text-center py-3 rounded-xl font-semibold shadow-md">
                Payroll Details for{" "}
                {new Date(payroll.month + "-01").toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                })}
              </div>

              {/* Payroll Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  ["Basic Salary", payroll.basicSalary.toFixed(2)],
                  ["Per Day Salary", payroll.perDaySalary.toFixed(2)],
                  ["Absent Days", payroll.absentDays],
                  ["Absent Deduction", (payroll.perDaySalary * payroll.absentDays).toFixed(2)],
                  ["OT Hours", payroll.otHours],
                  ["OT Rate", payroll.otRate.toFixed(2)],
                  ["OT Payment", (payroll.otHours * payroll.otRate).toFixed(2)],
                  ["Bonus", payroll.bonus.toFixed(2)],
                  ["Penalties", payroll.penalties.toFixed(2)],
                  ["Tax Rate", (payroll.taxRate * 100).toFixed(0) + "%"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="bg-white p-4 rounded-xl border-l-4 border-green-500 shadow hover:shadow-lg transition"
                  >
                    <div className="text-green-700 font-semibold text-sm">{label}</div>
                    <div className="text-gray-800 font-medium">{value}</div>
                  </div>
                ))}
              </div>

              {/* Net Salary */}
              <div className="bg-gradient-to-r from-green-500 to-green-700 text-white text-center py-4 rounded-xl shadow-lg">
                <div className="text-sm opacity-90">Net Salary</div>
                <div className="text-2xl font-bold">{payroll.netSalary.toFixed(2)}</div>
              </div>

              {/* Download PDF Button */}
              <button
                onClick={() => downloadPDF(payroll)}
                className="w-full bg-gradient-to-r from-green-400 to-green-600 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all"
              >
                Download PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeLatestPayroll;
