// src/components/EditStockBatch.tsx
import { useEffect, useState } from "react";
import { getStockBatchById, updateStockBatch } from "../../api/stockBatchApi";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

export default function EditStockBatch() {
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState<any>(null);
  const [availableStorages, setAvailableStorages] = useState<any[]>([]);
  const [deliveryDateError, setDeliveryDateError] = useState(false);
  const navigate = useNavigate();

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        const data = await getStockBatchById(id);

        setForm({
          ...data,
          purchaseDate: data.purchaseDate ? data.purchaseDate.slice(0, 10) : "",
          deliveryDate: data.deliveryDate ? data.deliveryDate.slice(0, 10) : ""
        });

        if (data.quantity) {
          const res = await axios.get(
            `http://localhost:4000/api/stock-batches/available-storages?quantity=${data.quantity}`
          );
          setAvailableStorages(res.data.storages);
        }
      } catch (err) {
        console.error("Failed to load stock batch", err);
      }
    };
    load();
  }, [id]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;

    if (name === "deliveryDate" && value) {
      const selectedDate = new Date(value);
      const todayDate = new Date();
      todayDate.setHours(0, 0, 0, 0);

      if (selectedDate < todayDate) {
        setDeliveryDateError(true);
        alert("Delivery date cannot be in the past! Please select today or a future date.");
        setForm({ ...form, [name]: today });
        return;
      } else {
        setDeliveryDateError(false);
      }
    }

    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (deliveryDateError) {
      alert("Please correct the delivery date before submitting.");
      return;
    }
    try {
      await updateStockBatch(id!, form);
      navigate("/stock-batches/list");
    } catch (err: any) {
      alert("Update failed: " + (err.response?.data?.message || err.message));
    }
  };

  const handleCancel = () => {
    navigate("/stock-batches/list");
  };

  if (!form) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="min-h-screen flex justify-center items-start bg-gray-50 pt-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-green-100 p-8 rounded-xl shadow-md flex flex-col gap-4"
      >
        <h2 className="text-2xl font-bold mb-4 text-green-800">Edit Stock Batch</h2>

        {/* Supplier */}
        <input
          name="supplier"
          value={form.supplier || ""}
          onChange={handleChange}
          placeholder="Supplier"
          required
          className="w-full p-3 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-green-200 focus:border-green-700 transition"
        />

        {/* Buyer */}
        <input
          name="buyer"
          value={form.buyer || ""}
          onChange={handleChange}
          placeholder="Buyer"
          required
          className="w-full p-3 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-green-200 focus:border-green-700 transition"
        />

        {/* Purchase Date */}
        <input
          type="date"
          name="purchaseDate"
          value={form.purchaseDate || ""}
          onChange={handleChange}
          required
          className="w-full p-3 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-green-200 focus:border-green-700 transition"
        />

        {/* Delivery Date */}
        <input
          type="date"
          name="deliveryDate"
          value={form.deliveryDate || ""}
          onChange={handleChange}
          min={today}
          className={`w-full p-3 rounded-lg outline-none focus:ring-2 focus:ring-green-200 focus:border-green-700 transition ${
            deliveryDateError ? "border-2 border-red-600" : "border border-gray-300"
          }`}
        />

        {/* Delivery Address */}
        <input
          name="deliveryAddress"
          value={form.deliveryAddress || ""}
          onChange={handleChange}
          placeholder="Delivery Address"
          required
          className="w-full p-3 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-green-200 focus:border-green-700 transition"
        />

        {/* Quantity */}
        <input
          type="number"
          name="quantity"
          value={form.quantity || ""}
          onChange={handleChange}
          placeholder="Quantity"
          required
          className="w-full p-3 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-green-200 focus:border-green-700 transition"
        />

        {/* Storage dropdown */}
        <select
          name="storageLocation"
          value={form.storageLocation?._id || form.storageLocation || ""}
          onChange={(e) =>
            setForm({ ...form, storageLocation: e.target.value })
          }
          className="w-full p-3 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-green-200 focus:border-green-700 transition"
        >
          <option value="">-- Select Storage --</option>
          {availableStorages.map((s) => (
            <option key={s._id} value={s._id}>
              {s.storageLocation} ({s.space})
            </option>
          ))}
        </select>

        {/* Other Info */}
        <textarea
          name="otherInfo"
          value={form.otherInfo || ""}
          onChange={handleChange}
          placeholder="Other Info"
          className="w-full p-3 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-green-200 focus:border-green-700 transition min-h-[80px]"
        />

        {/* Buttons */}
        <div className="flex justify-between mt-4">
          <button
            type="submit"
            className="w-[48%] bg-green-800 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 hover:opacity-90"
          >
            Submit
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="w-[48%] bg-gray-500 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 hover:opacity-90"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
