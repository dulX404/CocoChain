// frontend/src/components/Warehouse.tsx
import React, { useEffect, useState } from "react";
import {
  getAllStorage,
  createStorage,
  updateAvailability,
  deleteStorage,
} from "../../api/storageApi";

// ✅ PDF libraries
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type StorageRow = {
  _id?: string;
  storageLocId: string;
  storageLocation: string;
  space: number;
  availability: "Available" | "Occupied";
  createdAt?: string;
  updatedAt?: string;
};

export default function Warehouse() {
  const [rows, setRows] = useState<StorageRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingAvailability, setEditingAvailability] =
    useState<"Available" | "Occupied">("Available");

  const [showAdd, setShowAdd] = useState(false);
  const [newRow, setNewRow] = useState<Partial<StorageRow>>({
    storageLocId: "SP-",
    storageLocation: "Shelf ",
    space: 0,
    availability: "Available",
  });

  // fetch rows
  const fetchRows = async (q?: string) => {
    setLoading(true);
    try {
      const res = await getAllStorage(q ? { search: q } : undefined);
      const data = res.data?.data ?? res.data;
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch storage", err);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRows();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchRows(search.trim() || undefined), 300);
    return () => clearTimeout(t);
  }, [search]);

  const onStartEdit = (
    rowId: string,
    currentAvailability: "Available" | "Occupied"
  ) => {
    setEditingId(rowId);
    setEditingAvailability(currentAvailability);
  };

  const onCancelEdit = () => setEditingId(null);

  const onSaveAvailability = async (id: string) => {
    try {
      await updateAvailability(id, editingAvailability);
      setEditingId(null);
      await fetchRows(search.trim() || undefined);
    } catch (err) {
      console.error("Failed to update availability", err);
      alert("Failed to update availability.");
    }
  };

  const onDelete = async (id?: string) => {
    if (!id) return;
    if (!confirm("Delete this storage row?")) return;
    try {
      await deleteStorage(id);
      await fetchRows(search.trim() || undefined);
    } catch (err) {
      console.error("Failed to delete", err);
      alert("Failed to delete record.");
    }
  };

  const onAddToggle = () => {
    setShowAdd((s) => !s);
    setNewRow({
      storageLocId: "SP-",
      storageLocation: "Shelf ",
      space: 0,
      availability: "Available",
    });
  };

  const onAddChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    if (name === "space") {
      setNewRow((n) => ({ ...n, space: Number(value) }));
    } else if (name === "availability") {
      setNewRow((n) => ({
        ...n,
        availability: value as "Available" | "Occupied",
      }));
    } else if (name === "storageLocId") {
      let numericPart = value.replace(/^SP-/, "").replace(/\D/g, "");
      setNewRow((n) => ({ ...n, storageLocId: "SP-" + numericPart }));
    } else if (name === "storageLocation") {
      let textPart = value.replace(/^Shelf /, "");
      setNewRow((n) => ({ ...n, storageLocation: "Shelf " + textPart }));
    } else {
      setNewRow((n) => ({ ...n, [name]: value }));
    }
  };

  const onAddSave = async () => {
    const { storageLocId, storageLocation, space } = newRow as StorageRow;
    if (!storageLocId || !storageLocation || !space) {
      alert("Please fill storageLocId, storageLocation and space.");
      return;
    }
    try {
      await createStorage({
        storageLocId,
        storageLocation,
        space: Number(space),
        availability: newRow.availability ?? "Available",
      });
      setShowAdd(false);
      setNewRow({
        storageLocId: "SP-",
        storageLocation: "Shelf ",
        space: 0,
        availability: "Available",
      });
      await fetchRows(search.trim() || undefined);
    } catch (err: any) {
      console.error("Failed to create", err);
      alert(err?.response?.data?.message || "Failed to add storage");
    }
  };

  // ✅ Report Generator (unchanged)
  const onGenerateReport = async () => {
    try {
      const doc = new jsPDF();
      const logoUrl = "/logo.jpeg";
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

      const availableRows = rows.filter((r) => r.availability === "Available");
      const occupiedRows = rows.filter((r) => r.availability === "Occupied");

      let currentY = rightY + 60;

      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Available Spaces", 105, currentY, { align: "center" });
      currentY += 10;

      autoTable(doc, {
        startY: currentY,
        head: [["Storage ID", "Location", "Space"]],
        body: availableRows.map((r) => [
          r.storageLocId,
          r.storageLocation,
          r.space.toString(),
        ]),
        theme: "grid",
        headStyles: { fillColor: [46, 125, 50], textColor: 255 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 20;

      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Occupied Spaces", 105, currentY, { align: "center" });
      currentY += 10;

      autoTable(doc, {
        startY: currentY,
        head: [["Storage ID", "Location", "Space"]],
        body: occupiedRows.map((r) => [
          r.storageLocId,
          r.storageLocation,
          r.space.toString(),
        ]),
        theme: "grid",
        headStyles: { fillColor: [46, 125, 50], textColor: 255 },
      });

      const pageHeight = doc.internal.pageSize.height;
      doc.addImage(signatureData, "PNG", 150, pageHeight - 50, 40, 20);
      doc.setFontSize(12);
      doc.text("Manager Signature", 170, pageHeight - 25, { align: "center" });

      doc.setFontSize(10);
      doc.text(
        "This is a computer-generated storage report.",
        105,
        pageHeight - 10,
        {
          align: "center",
        }
      );

      doc.save(`Warehouse_Report_${dateStr}.pdf`);
    } catch (err) {
      console.error("Failed to generate report", err);
      alert("Failed to generate report.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 ml-[280px] font-sans">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-emerald-800">
          Warehouse — Storage Locations
        </h2>

        {/* Search */}
        <div className="flex gap-3 flex-wrap mb-6">
          <input
            placeholder="🔍 Search by ID, location, space, availability..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-3 rounded-lg border border-gray-300 bg-white shadow focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg shadow max-h-[700px]">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-emerald-800 text-white sticky top-0 z-10">
              <tr>
                <th className="text-left p-3">Storage ID</th>
                <th className="text-left p-3">Location</th>
                <th className="text-left p-3">Space</th>
                <th className="text-left p-3">Availability</th>
                <th className="text-left p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="text-center py-4">
                    Loading...
                  </td>
                </tr>
              )}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-4">
                    No storage records found.
                  </td>
                </tr>
              )}
              {!loading &&
                rows.map((r, idx) => (
                  <tr
                    key={r._id ?? r.storageLocId}
                    className={`transition ${
                      idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                    } hover:bg-teal-50`}
                  >
                    <td className="p-3">{r.storageLocId}</td>
                    <td className="p-3">{r.storageLocation}</td>
                    <td className="p-3">{r.space}</td>
                    <td className="p-3">
                      {editingId === r._id ? (
                        <select
                          value={editingAvailability}
                          onChange={(e) =>
                            setEditingAvailability(
                              e.target.value as "Available" | "Occupied"
                            )
                          }
                          className="px-3 py-2 rounded-lg border border-gray-300 shadow focus:ring-2 focus:ring-emerald-500 outline-none"
                        >
                          <option value="Available">Available</option>
                          <option value="Occupied">Occupied</option>
                        </select>
                      ) : (
                        r.availability
                      )}
                    </td>
                    <td className="p-3">
                      {editingId === r._id ? (
                        <>
                          <button
                            onClick={() => onSaveAvailability(r._id!)}
                            className="bg-emerald-500 text-white px-4 py-2 rounded-lg shadow hover:scale-105 transition mr-2"
                          >
                            Save
                          </button>
                          <button
                            onClick={onCancelEdit}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg shadow hover:scale-105 transition"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() =>
                              onStartEdit(r._id!, r.availability)
                            }
                            className="bg-emerald-500 text-white px-4 py-2 rounded-lg shadow hover:scale-105 transition mr-2"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => onDelete(r._id)}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg shadow hover:scale-105 transition"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Add Form */}
        {showAdd && (
          <div className="mt-6 p-4 rounded-lg shadow bg-white">
            <h3 className="font-semibold mb-3">Add Storage Location</h3>
            <div className="flex gap-3 flex-wrap">
              <input
                name="storageLocId"
                placeholder="SP-001"
                value={newRow.storageLocId || "SP-"}
                onChange={onAddChange}
                className="px-4 py-2 rounded-lg border border-gray-300 shadow w-full sm:w-auto"
              />
              <input
                name="storageLocation"
                placeholder="Shelf A1"
                value={newRow.storageLocation || "Shelf "}
                onChange={onAddChange}
                className="px-4 py-2 rounded-lg border border-gray-300 shadow w-full sm:w-auto"
              />
              <input
                name="space"
                placeholder="Space (number)"
                type="number"
                value={newRow.space ?? 0}
                onChange={onAddChange}
                className="px-4 py-2 rounded-lg border border-gray-300 shadow w-40"
              />
              <select
                name="availability"
                value={newRow.availability}
                onChange={onAddChange}
                className="px-4 py-2 rounded-lg border border-gray-300 shadow w-40"
              >
                <option value="Available">Available</option>
                <option value="Occupied">Occupied</option>
              </select>
            </div>
            <div className="mt-4">
              <button
                onClick={onAddSave}
                className="bg-emerald-500 text-white px-4 py-2 rounded-lg shadow hover:scale-105 transition mr-2"
              >
                Save
              </button>
              <button
                onClick={onAddToggle}
                className="bg-red-500 text-white px-4 py-2 rounded-lg shadow hover:scale-105 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Bottom Buttons */}
        <div className="flex justify-between mt-6">
          {!showAdd && (
            <button
              onClick={onAddToggle}
              className="bg-emerald-500 text-white px-4 py-2 rounded-lg shadow hover:scale-105 transition"
            >
              Add
            </button>
          )}
          <button
            onClick={onGenerateReport}
            className="bg-emerald-500 text-white px-4 py-2 rounded-lg shadow hover:scale-105 transition"
          >
            Generate Report
          </button>
        </div>
      </div>
    </div>
  );
}
