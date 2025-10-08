import React, { useEffect, useState } from "react";
import axios from "axios";
import type { Refund } from "./types";

interface UpdateRefundResponse {
  message: string;
  refund: Refund;
}

const AdminRefund: React.FC = () => {
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState<
    Record<string, { status: string; orderId: string; description: string; rejectReason?: string }>
  >({});

  const fetchRefunds = async () => {
    try {
      const res = await axios.get<Refund[]>("http://localhost:5001/admin/refunds");
      setRefunds(res.data);

      const initialFields: Record<string, { status: string; orderId: string; description: string; rejectReason?: string }> = {};
      res.data.forEach((r) => {
        initialFields[r._id] = {
          status: r.status,
          orderId: r.orderId,
          description: r.description,
          rejectReason: r.rejectReason || "",
        };
      });
      setEditFields(initialFields);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, []);

  const updateRefund = async (id: string) => {
    const fields = editFields[id];
    const original = refunds.find((r) => r._id === id);
    if (!fields || !original) return;

    const hasChanged =
      fields.status !== original.status ||
      fields.orderId !== original.orderId ||
      fields.description !== original.description ||
      (fields.status === "Rejected" && fields.rejectReason !== original.rejectReason);

    if (!hasChanged) return alert("No changes detected. Email not sent.");

    if (!fields.orderId || !/^ORD-\d{3}$/.test(fields.orderId)) return alert("Order ID must be in format ORD-001");
    if (!fields.description || fields.description.length < 10 || fields.description.length > 50)
      return alert("Description must be 10-50 characters");
    if (!["Pending", "Approved", "Rejected"].includes(fields.status)) return alert("Select a valid status");
    if (fields.status === "Rejected" && !fields.rejectReason) return alert("Please select a reject reason");

    try {
      setLoadingId(id);
      const res = await axios.patch<UpdateRefundResponse>(
        `http://localhost:5001/admin/refunds/${id}`,
        fields
      );
      setRefunds((prev) => prev.map((r) => (r._id === id ? { ...r, ...res.data.refund } : r)));
      alert(res.data.message + " (Email sent to user if Approved/Rejected)");
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update refund");
    } finally {
      setLoadingId(null);
    }
  };

  const deleteRefund = async (id: string) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      setLoadingId(id);
      await axios.delete(`http://localhost:5001/admin/refunds/${id}`);
      setRefunds((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-800 border border-yellow-300";
      case "Approved":
        return "bg-green-100 text-green-800 border border-green-300";
      case "Rejected":
        return "bg-red-100 text-red-800 border border-red-300";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-300";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-green-50 to-green-100 p-6 font-sans">
      {/* Header */}
      <div className="bg-gradient-to-tr from-green-800 to-green-900 text-white p-6 rounded-b-lg shadow-md mb-6 text-center">
        <h1 className="text-3xl font-light mb-1">Refund Management</h1>
        <p className="opacity-90 text-lg">Professional Admin Dashboard</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow border-t-4 border-green-700 text-center">
          <div className="text-2xl font-bold text-green-800">{refunds.length}</div>
          <div className="text-gray-500 uppercase text-sm">Total Refunds</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-t-4 border-yellow-500 text-center">
          <div className="text-2xl font-bold text-yellow-800">{refunds.filter((r) => r.status === "Pending").length}</div>
          <div className="text-gray-500 uppercase text-sm">Pending</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-t-4 border-green-600 text-center">
          <div className="text-2xl font-bold text-green-800">{refunds.filter((r) => r.status === "Approved").length}</div>
          <div className="text-gray-500 uppercase text-sm">Approved</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-t-4 border-red-600 text-center">
          <div className="text-2xl font-bold text-red-800">{refunds.filter((r) => r.status === "Rejected").length}</div>
          <div className="text-gray-500 uppercase text-sm">Rejected</div>
        </div>
      </div>

      {/* Refund Cards */}
      {refunds.length === 0 ? (
        <div className="text-center py-16 text-gray-500 text-lg">No refund requests found.</div>
      ) : (
        refunds.map((r) => (
          <div key={r._id} className="bg-white rounded-lg shadow-md p-6 mb-6 border-l-4 border-green-700 hover:shadow-lg transition">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <span className="font-semibold text-green-800">Customer Email:</span>
              <div className="bg-green-50 p-2 rounded">{r.userEmail}</div>

              <span className="font-semibold text-green-800">Current Status:</span>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusBadgeClass(r.status)}`}>
                {r.status}
              </span>

              <span className="font-semibold text-green-800">Order ID:</span>
              <input
                className="w-full p-2 border border-green-200 rounded focus:outline-none focus:ring-2 focus:ring-green-300"
                type="text"
                value={editFields[r._id]?.orderId ?? r.orderId}
                onChange={(e) =>
                  setEditFields((prev) => ({ ...prev, [r._id]: { ...prev[r._id], orderId: e.target.value.toUpperCase() } }))
                }
              />

              <span className="font-semibold text-green-800">Description:</span>
              <input
                className="w-full p-2 border border-green-200 rounded focus:outline-none focus:ring-2 focus:ring-green-300"
                type="text"
                value={editFields[r._id]?.description ?? r.description}
                onChange={(e) =>
                  setEditFields((prev) => ({ ...prev, [r._id]: { ...prev[r._id], description: e.target.value } }))
                }
              />

              <span className="font-semibold text-green-800">Status:</span>
              <select
                className="w-full p-2 border border-green-200 rounded focus:outline-none focus:ring-2 focus:ring-green-300"
                value={editFields[r._id]?.status ?? r.status}
                onChange={(e) =>
                  setEditFields((prev) => ({ ...prev, [r._id]: { ...prev[r._id], status: e.target.value } }))
                }
              >
                <option value="">Select Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>

              {editFields[r._id]?.status === "Rejected" && (
                <>
                  <span className="font-semibold text-green-800">Reject Reason:</span>
                  <select
                    className="w-full p-2 border border-red-200 rounded focus:outline-none focus:ring-2 focus:ring-red-300"
                    value={editFields[r._id]?.rejectReason ?? ""}
                    onChange={(e) =>
                      setEditFields((prev) => ({ ...prev, [r._id]: { ...prev[r._id], rejectReason: e.target.value } }))
                    }
                  >
                    <option value="">Select Reason</option>
                    <option value="Lack of Evidence">Lack of Evidence</option>
                    <option value="Time Exceeded">Time Exceeded</option>
                    <option value="Other">Other</option>
                  </select>
                </>
              )}
            </div>

            {/* Evidence */}
            {r.evidences && r.evidences.length > 0 && (
              <>
                <span className="font-semibold text-green-800 mb-2 block">Evidence Files:</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-4">
                  {r.evidences.map((file: { public_id: React.Key; url: string }) => (
                    <img key={file.public_id} src={file.url} alt="evidence" className="w-full h-28 object-cover rounded shadow" />
                  ))}
                </div>
              </>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-2 mt-4">
              <button
                className="bg-green-700 text-white px-4 py-2 rounded shadow hover:bg-green-800 disabled:opacity-70"
                onClick={() => updateRefund(r._id)}
                disabled={loadingId === r._id}
              >
                {loadingId === r._id ? "Processing..." : "Update Refund"}
              </button>
              <button
                className="bg-red-600 text-white px-4 py-2 rounded shadow hover:bg-red-700 disabled:opacity-70"
                onClick={() => deleteRefund(r._id)}
                disabled={loadingId === r._id}
              >
                {loadingId === r._id ? "Processing..." : "Delete Refund"}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default AdminRefund;
