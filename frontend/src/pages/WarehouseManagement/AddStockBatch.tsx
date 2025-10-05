// src/components/AddStockBatch.tsx
import { useState } from "react";
import { createStockBatch } from "../../api/stockBatchApi";
import { useNavigate } from "react-router-dom";

export default function AddStockBatch() {
  const [form, setForm] = useState<any>({
    supplier: "",
    buyer: "",
    purchaseDate: "",
    deliveryDate: "",
    deliveryAddress: "",
    quantity: "",
    otherInfo: "",
  });

  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    if (name === "supplier" || name === "buyer") {
      const lettersOnly = value.replace(/[^A-Za-z\s]/g, "");
      setForm({ ...form, [name]: lettersOnly });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createStockBatch(form);
      navigate("/stock-batches/list");
    } catch (err: any) {
      alert("Failed to create: " + (err.response?.data?.message || err.message));
    }
  };

  const handleCancel = () => {
    navigate("/stock-batches/list");
  };

  const todayString = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen flex justify-center items-start bg-gray-50 pt-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[900px] bg-white p-8 rounded-2xl shadow-[0_12px_40px_rgba(2,50,35,0.75)] transition-transform duration-200 hover:scale-[1.02] ml-52"
      >
        <h2 className="text-2xl font-bold mb-5 text-green-800">Add Stock Batch</h2>

        {/* Supplier */}
        <label className="block mb-1 font-semibold text-green-700">Supplier Name</label>
        <input
          name="supplier"
          placeholder="Supplier"
          value={form.supplier}
          onChange={handleChange}
          required
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />

        {/* Buyer */}
        <label className="block mb-1 font-semibold text-green-700">Buyer Name</label>
        <input
          name="buyer"
          placeholder="Buyer"
          value={form.buyer}
          onChange={handleChange}
          required
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />

        {/* Purchase Date */}
        <label className="block mb-1 font-semibold text-green-700">Purchase Date</label>
        <input
          name="purchaseDate"
          type="date"
          value={form.purchaseDate}
          onChange={handleChange}
          max={todayString}
          required
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />

        {/* Delivery Date */}
        <label className="block mb-1 font-semibold text-green-700">Delivery Date</label>
        <input
          name="deliveryDate"
          type="date"
          value={form.deliveryDate}
          onChange={handleChange}
          min={todayString}
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />

        {/* Delivery Address */}
        <label className="block mb-1 font-semibold text-green-700">Delivery Address</label>
        <input
          name="deliveryAddress"
          placeholder="Delivery Address"
          value={form.deliveryAddress}
          onChange={handleChange}
          required
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />

        {/* Quantity */}
        <label className="block mb-1 font-semibold text-green-700">Quantity</label>
        <input
          name="quantity"
          type="number"
          placeholder="Quantity"
          value={form.quantity}
          onChange={handleChange}
          required
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />

        {/* Other Info */}
        <label className="block mb-1 font-semibold text-green-700">Other Info</label>
        <textarea
          name="otherInfo"
          placeholder="Other Info"
          value={form.otherInfo}
          onChange={handleChange}
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition min-h-[80px]"
        />

        {/* Buttons */}
        <div className="flex justify-between mt-5">
          <button
            type="submit"
            className="w-[48%] bg-green-800 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 hover:opacity-90"
          >
            Submit
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="w-[48%] bg-red-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 hover:opacity-90"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
