import React, { useEffect, useState } from "react";
import axios from "axios";

interface Payment {
  _id: string;
  orderId: string;
  amount: number;
  method: "card" | "slip";
  status: string;
  date: string;
  slipUrl?: string;
}

const PaymentsList: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState<number>(0);
  const [editSlipUrl, setEditSlipUrl] = useState<string>("");

  const fetchPayments = async () => {
    const res = await axios.get("http://localhost:5001/api/payments");
    setPayments(res.data);
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const startEdit = (p: Payment) => {
    if (p.method === "card") return;
    setEditingId(p._id);
    setEditAmount(p.amount);
    setEditSlipUrl(p.slipUrl || "");
  };

  const saveEdit = async () => {
    if (!editingId) return;
    await axios.put(`http://localhost:5001/api/payments/${editingId}`, {
      amount: editAmount,
      slipUrl: editSlipUrl,
    });
    setEditingId(null);
    fetchPayments();
  };

  const handleStatusChange = async (id: string, newStatus: string, method: string) => {
    if (method === "card") return;
    await axios.put(`http://localhost:5001/api/payments/${id}`, { status: newStatus });
    fetchPayments();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this payment?")) {
      await axios.delete(`http://localhost:5001/api/payments/${id}`);
      fetchPayments();
    }
  };

  return (
    <div className="min-h-screen bg-green-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-green-900 mb-6">All Payments</h2>
        <div className="overflow-x-auto bg-white shadow-lg rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-green-200">
              <tr>
                {["Order ID", "Amount (LKR)", "Method", "Status", "Date", "Slip", "Actions"].map(
                  (header) => (
                    <th
                      key={header}
                      className="px-6 py-3 text-left text-sm font-semibold text-green-900 uppercase tracking-wider"
                    >
                      {header}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {payments.length > 0 ? (
                payments.map((p) => (
                  <tr key={p._id} className="hover:bg-green-50 transition">
                    <td className="px-6 py-4 text-sm">{p.orderId || "—"}</td>
                    <td className="px-6 py-4 text-sm">
                      {editingId === p._id ? (
                        <input
                          type="number"
                          value={editAmount}
                          onChange={(e) => setEditAmount(Number(e.target.value))}
                          className="w-full px-2 py-1 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
                        />
                      ) : (
                        p.amount.toLocaleString()
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm capitalize">{p.method}</td>
                    <td className="px-6 py-4 text-sm">
                      {p.method === "slip" ? (
                        <select
                          value={p.status}
                          onChange={(e) =>
                            handleStatusChange(p._id, e.target.value, p.method)
                          }
                          className="px-2 py-1 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Succeeded">Succeeded</option>
                          <option value="Failed">Failed</option>
                        </select>
                      ) : (
                        <span className="capitalize">{p.status}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {new Date(p.date).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {editingId === p._id ? (
                        <input
                          type="text"
                          value={editSlipUrl}
                          onChange={(e) => setEditSlipUrl(e.target.value)}
                          className="w-full px-2 py-1 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
                        />
                      ) : p.slipUrl ? (
                        <a
                          href={p.slipUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-green-600 hover:underline"
                        >
                          View Slip
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-6 py-4 flex gap-2 text-sm">
                      {p.method === "slip" &&
                        (editingId === p._id ? (
                          <button
                            onClick={saveEdit}
                            className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-md transition"
                          >
                            Save
                          </button>
                        ) : (
                          <button
                            onClick={() => startEdit(p)}
                            className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded-md transition"
                          >
                            Edit
                          </button>
                        ))}
                      <button
                        onClick={() => handleDelete(p._id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center px-6 py-6 text-gray-500 text-sm"
                  >
                    No payments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PaymentsList;
