// frontend/src/components/StockBatchList.tsx
import React, { useEffect, useState } from "react";
import {
  getAllStockBatches,
  deleteStockBatch,
  updateStockBatch,
} from "../../api/stockBatchApi";

import StockBatchQRModal from "./StockBatchQRModal";

type Batch = {
  _id: string;
  stockID: string;
  supplier: string;
  buyer: string;
  purchaseDate: string;
  deliveryDate?: string;
  deliveryAddress?: string;
  quantity: number;
  storageLocation?: any;
  status?: "pending" | "delivered";
  otherInfo?: string;
};

export default function StockBatchList() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Batch>>({});
  const [availableStorages, setAvailableStorages] = useState<any[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [qrBatch, setQrBatch] = useState<Batch | null>(null);

 

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const res = await getAllStockBatches();
      setBatches(res);
    } catch (err) {
      console.error("Failed to fetch stock batches", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const onEdit = async (batch: Batch) => {
    setEditingId(batch._id);
    setEditForm({
      ...batch,
      deliveryDate: batch.deliveryDate ? batch.deliveryDate.slice(0, 10) : "",
      storageLocation: batch.storageLocation?._id || batch.storageLocation || "",
    });

    if (batch.quantity) {
      try {
        const res = await fetch(
          `http://localhost:5001/api/stock-batches/available-storages?quantity=${batch.quantity}`
        ).then((r) => r.json());
        setAvailableStorages(res.storages || []);
      } catch (err) {
        console.error("Failed to fetch storages", err);
        setAvailableStorages([]);
      }
    }
  };

  const onCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    let updatedForm = { ...editForm, [name]: value };
    if (name === "deliveryDate") {
      updatedForm.status = value ? "delivered" : "pending";
    }
    setEditForm(updatedForm);
  };

  const onSave = async () => {
    try {
      await updateStockBatch(editingId!, editForm);
      setEditingId(null);
      setEditForm({});
      await fetchBatches();
    } catch (err) {
      console.error("Failed to update batch", err);
      alert("Failed to save changes");
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete this batch?")) return;
    try {
      await deleteStockBatch(id);
      await fetchBatches();
    } catch (err) {
      console.error("Failed to delete batch", err);
      alert("Failed to delete batch");
    }
  };

  // Filters
  const filteredBatches = batches.filter((b) => {
    const searchLower = search.toLowerCase();
    const matchesSearch =
      b.stockID.toLowerCase().includes(searchLower) ||
      b.supplier.toLowerCase().includes(searchLower) ||
      b.buyer.toLowerCase().includes(searchLower) ||
      b.deliveryAddress?.toLowerCase().includes(searchLower) ||
      b.status?.toLowerCase().includes(searchLower) ||
      b.quantity.toString().includes(searchLower);

    const matchesStatus = statusFilter ? b.status === statusFilter : true;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50 pl-60 pt-8 font-sans">
      <div className="bg-white p-8 rounded-xl max-w-[1300px] mx-auto shadow-lg">
        <h2 className="text-2xl font-bold text-emerald-700 mb-6">Stock Batches</h2>

        {/* Search & Filters */}
        <div className="flex gap-3 flex-wrap mb-6">
          <input
            type="text"
            placeholder="🔍 Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 w-40"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg shadow-md h-[700px]">
          <table className="min-w-full table-fixed text-sm">
            <thead className="bg-emerald-700 text-white sticky top-0 z-10">
              <tr>
                {[
                  "Stock ID",
                  "Supplier",
                  "Buyer",
                  "Purchase Date",
                  "Delivery Date",
                  "Address",
                  "Quantity",
                  "Storage",
                  "Status",
                  "Other Info",
                  "Actions",
                ].map((th) => (
                  <th key={th} className="px-4 py-3 text-left">
                    {th}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={11} className="text-center p-4">
                    Loading...
                  </td>
                </tr>
              )}
              {!loading &&
                filteredBatches.map((b, index) => (
                  <tr
                    key={b._id}
                    className={`transition-colors ${
                      index % 2 === 0 ? "bg-gray-50" : "bg-white"
                    } hover:bg-emerald-50`} // <-- Lighter hover color
                  >
                    <td className="px-3 py-2 align-top">{b.stockID}</td>
                    <td className="px-3 py-2 align-top">{b.supplier}</td>
                    <td className="px-3 py-2 align-top">{b.buyer}</td>
                    <td className="px-3 py-2 align-top">
                      {new Date(b.purchaseDate).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {editingId === b._id ? (
                        <input
                          type="date"
                          name="deliveryDate"
                          value={editForm.deliveryDate || ""}
                          onChange={onChange}
                          className="px-2 py-1 border rounded-md w-full"
                        />
                      ) : b.deliveryDate ? (
                        new Date(b.deliveryDate).toLocaleDateString()
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {editingId === b._id ? (
                        <input
                          type="text"
                          name="deliveryAddress"
                          value={editForm.deliveryAddress || ""}
                          onChange={onChange}
                          className="px-2 py-1 border rounded-md w-full"
                        />
                      ) : (
                        b.deliveryAddress || "-"
                      )}
                    </td>
                    <td className="px-3 py-2 align-top">{b.quantity}</td>
                    <td className="px-3 py-2 align-top">
                      {editingId === b._id ? (
                        <select
                          name="storageLocation"
                          value={editForm.storageLocation || ""}
                          onChange={onChange}
                          className="px-2 py-1 border rounded-md w-full"
                        >
                          <option value="">-- Select --</option>
                          {availableStorages.map((s) => (
                            <option key={s._id} value={s._id}>
                              {s.storageLocation} ({s.space})
                            </option>
                          ))}
                        </select>
                      ) : b.storageLocation?.storageLocation ? (
                        `${b.storageLocation.storageLocation} (${b.storageLocation.space})`
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {editingId === b._id ? (
                        <select
                          name="status"
                          value={editForm.status || "pending"}
                          onChange={onChange}
                          className="px-2 py-1 border rounded-md w-full"
                        >
                          <option value="pending">Pending</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      ) : (
                        b.status || "pending"
                      )}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {editingId === b._id ? (
                        <textarea
                          name="otherInfo"
                          value={editForm.otherInfo || ""}
                          onChange={onChange}
                          className="px-2 py-1 border rounded-md w-full resize-y min-h-[60px]"
                        />
                      ) : (
                        b.otherInfo || "-"
                      )}
                    </td>
                    <td className="px-3 py-2 align-top flex flex-col gap-1">
                      {editingId === b._id ? (
                        <>
                          <button
                            onClick={onSave}
                            className="bg-emerald-500 text-white px-3 py-1 rounded-md font-semibold shadow hover:bg-emerald-600"
                          >
                            Save
                          </button>
                          <button
                            onClick={onCancel}
                            className="bg-red-500 text-white px-3 py-1 rounded-md font-semibold shadow hover:bg-red-600"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => onEdit(b)}
                            className="bg-emerald-500 text-white px-3 py-1 rounded-md font-semibold shadow hover:bg-emerald-600"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => onDelete(b._id)}
                            className="bg-red-500 text-white px-3 py-1 rounded-md font-semibold shadow hover:bg-red-600"
                          >
                            Delete
                          </button>
                          <button
                            onClick={() => setQrBatch(b)}
                            className="bg-yellow-500 text-white px-3 py-1 rounded-md font-semibold shadow hover:bg-yellow-600"
                          >
                            QR
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              {!loading && filteredBatches.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center p-4">
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* QR Modal */}
        {qrBatch && <StockBatchQRModal batch={qrBatch} onClose={() => setQrBatch(null)} />}
      </div>
    </div>
  );
}
