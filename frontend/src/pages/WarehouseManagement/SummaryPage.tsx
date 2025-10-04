// frontend/src/components/SummaryPage.tsx
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

type StockSummary = {
  stockID: string;
  supplier: string;
  buyer: string;
  purchaseDate: string;
  deliveryDate?: string;
  deliveryAddress?: string;
  quantity: number;
  storageLocation?: { storageLocation: string; space: number };
  status?: "pending" | "delivered";
  otherInfo?: string;
};

type StorageSummaryRow = {
  label: string;
  count?: number;
  totalSpace?: number;
};

export default function SummaryPage() {
  const [stocks, setStocks] = useState<StockSummary[]>([]);
  const [storage, setStorage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const stockTableRef = useRef<HTMLDivElement | null>(null);
  const availableStorageRef = useRef<HTMLDivElement | null>(null);
  const occupiedStorageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/summary");
        setStocks([...res.data.stocks.delivered, ...res.data.stocks.pending]);
        setStorage(res.data.storage);
      } catch (err) {
        console.error("Failed to fetch summary", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const filteredStocks = stocks.filter((s) => {
    const searchLower = search.toLowerCase();
    return (
      s.stockID.toLowerCase().includes(searchLower) ||
      s.supplier.toLowerCase().includes(searchLower) ||
      s.buyer.toLowerCase().includes(searchLower) ||
      s.deliveryAddress?.toLowerCase().includes(searchLower) ||
      s.quantity.toString().includes(searchLower) ||
      s.status?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) return <p style={{ padding: 20 }}>Loading summary...</p>;
  if (!storage) return <p style={{ padding: 20 }}>No storage data available.</p>;

  const storageSpaceBuckets = [100, 1000, 10000, 100000];

  const availableShelves: StorageSummaryRow[] = storageSpaceBuckets.map((space) => ({
    label: `No. of available shelves with storage capacity ${space}`,
    count: storage.available.shelves.find((s: any) => s.space === space)?.count || 0,
  }));
  availableShelves.push({ label: "Total available space", totalSpace: storage.available.totalSpace });

  const occupiedShelves: StorageSummaryRow[] = storageSpaceBuckets.map((space) => ({
    label: `No. of occupied shelves with storage capacity ${space}`,
    count: storage.occupied.shelves.find((s: any) => s.space === space)?.count || 0,
  }));
  occupiedShelves.push({ label: "Total occupied space", totalSpace: storage.occupied.totalSpace });

  // PDF Generation
  const generatePDF = async () => {
    const doc: any = new jsPDF("p", "mm", "a4");
    let yOffset = 90;

    const logoUrl = "/logo.jpeg";
    const signatureUrl = "/signature.jpeg"; // New signature image

    const loadImage = async (url: string) => {
      const blob = await fetch(url).then((r) => r.blob());
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    };

    const logoData = await loadImage(logoUrl).catch(() => null);
    const signatureData = await loadImage(signatureUrl).catch(() => null);

    const now = new Date();
    const dateStr = now.toLocaleDateString();
    const timeStr = now.toLocaleTimeString();

    const addHeader = () => {
      if (logoData) doc.addImage(logoData, "PNG", 15, 10, 30, 30);
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      doc.text("COCOCHAIN", 105, 20, { align: "center" });

      doc.setFontSize(12);
      let leftY = 45;
      doc.text("COCOCHAIN Pvt Ltd", 20, leftY);
      doc.text("Email: support@cocochain.com", 20, leftY + 10);
      doc.text("Phone: +94 77 123 4567", 20, leftY + 20);
      doc.text("www.cocochain.com", 20, leftY + 30);

      const rightX = 190 - 20;
      const rightY = 45;
      doc.text(`Date: ${dateStr}`, rightX, rightY + 10, { align: "right" });
      doc.text(`Time: ${timeStr}`, rightX, rightY + 20, { align: "right" });
    };

    const addFooter = () => {
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        const pageHeight = doc.internal.pageSize.height;
        const pageWidth = doc.internal.pageSize.width;
        doc.setFontSize(10);
        doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: "center" });
        doc.text("This is a computer-generated report.", pageWidth / 2, pageHeight - 5, { align: "center" });

        // Add signature image at bottom-right corner
        if (signatureData) {
          const sigWidth = 40;
          const sigHeight = 20;
          doc.addImage(signatureData, "JPEG", pageWidth - sigWidth - 10, pageHeight - sigHeight - 15, sigWidth, sigHeight);
        }
      }
    };

    const captureTable = async (ref: React.RefObject<HTMLDivElement | null>) => {
      if (!ref.current) return;
      const canvas = await html2canvas(ref.current, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdfWidth = doc.internal.pageSize.getWidth() - 20;
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      if (yOffset + pdfHeight > doc.internal.pageSize.getHeight() - 30) {
        doc.addPage();
        addHeader();
        yOffset = 90;
      }
      doc.addImage(imgData, "PNG", 10, yOffset, pdfWidth, pdfHeight);
      yOffset += pdfHeight + 10;
    };

    addHeader();
    await captureTable(stockTableRef);
    await captureTable(availableStorageRef);
    await captureTable(occupiedStorageRef);
    addFooter();

    doc.save("StorageSummaryReport.pdf");
  };

  // ---------------- Styles ----------------
  const wrapperStyle: React.CSSProperties = {
    minHeight: "100vh",
    backgroundColor: "#f9fafb",
    padding: "32px",
    marginLeft: "280px", // space for sidebar
    fontFamily: "'Inter', sans-serif",
  };

  const cardStyle: React.CSSProperties = {
    background: "#ffffff",
    padding: "32px",
    borderRadius: "12px",
    width: "100%",
    maxWidth: "1350px",
    margin: "0 auto",
    boxShadow: "0 10px 30px rgba(6,95,70,0.4)",
    display: "flex",
    flexDirection: "column",
  };

  const inputStyle: React.CSSProperties = {
    padding: "12px 16px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    backgroundColor: "#ffffff",
    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
    fontSize: "0.95rem",
    transition: "all 0.2s ease-in-out",
    outline: "none",
    flexGrow: 1,
  };

  const tableContainerStyle: React.CSSProperties = {
    overflowX: "auto",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
    maxHeight: "700px",
    marginBottom: "20px",
  };

  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "0.95rem",
  };

  const thStyle: React.CSSProperties = {
    backgroundColor: "#065f46",
    color: "#fff",
    textAlign: "left",
    padding: "12px 16px",
    position: "sticky",
    top: 0,
    zIndex: 2,
  };

  const tdStyle: React.CSSProperties = {
    padding: "12px 16px",
    borderBottom: "1px solid #e5e7eb",
  };

  const lightGreen = "#e6f4ea";

  const generateButtonStyle: React.CSSProperties = {
    border: "none",
    padding: "12px 20px",
    borderRadius: "8px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    backgroundColor: "#10b981",
    color: "#fff",
    alignSelf: "flex-end",
    boxShadow: "0 3px 8px rgba(0,0,0,0.3)",
    marginTop: "20px",
  };

  return (
    <div style={wrapperStyle}>
      <div style={cardStyle}>
        <h2 style={{ fontSize: "1.75rem", fontWeight: "bold", marginBottom: "20px", color: "#065f46" }}>
          Stock Summary
        </h2>

        {/* Search */}
        <div style={{ display: "flex", marginBottom: "20px" }}>
          <input
            type="text"
            placeholder="🔍 Search by StockID, Supplier, Buyer, Quantity, Address, Status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={inputStyle}
          />
        </div>

        {/* Stock Table */}
        <div ref={stockTableRef} style={tableContainerStyle}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Stock ID</th>
                <th style={thStyle}>Supplier</th>
                <th style={thStyle}>Buyer</th>
                <th style={thStyle}>Purchase Date</th>
                <th style={thStyle}>Delivery Date</th>
                <th style={thStyle}>Delivery Address</th>
                <th style={thStyle}>Quantity</th>
                <th style={thStyle}>Storage</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Other Info</th>
              </tr>
            </thead>
            <tbody>
              {filteredStocks.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: "center", padding: "16px" }}>
                    No records found.
                  </td>
                </tr>
              ) : (
                filteredStocks.map((s, idx) => (
                  <tr
                    key={s.stockID}
                    style={{
                      backgroundColor: idx % 2 === 0 ? "#f9fafb" : "#ffffff",
                      transition: "background 0.2s",
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#e6fffa")}
                    onMouseOut={(e) =>
                      (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? "#f9fafb" : "#ffffff")
                    }
                  >
                    <td style={tdStyle}>{s.stockID}</td>
                    <td style={tdStyle}>{s.supplier}</td>
                    <td style={tdStyle}>{s.buyer}</td>
                    <td style={tdStyle}>{new Date(s.purchaseDate).toLocaleDateString()}</td>
                    <td style={tdStyle}>{s.deliveryDate ? new Date(s.deliveryDate).toLocaleDateString() : "-"}</td>
                    <td style={tdStyle}>{s.deliveryAddress || "-"}</td>
                    <td style={tdStyle}>{s.quantity}</td>
                    <td style={tdStyle}>{s.storageLocation ? `${s.storageLocation.storageLocation} (${s.storageLocation.space})` : "-"}</td>
                    <td style={tdStyle}>{s.status || "pending"}</td>
                    <td style={tdStyle}>{s.otherInfo || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Available Storage */}
        <div ref={availableStorageRef}>
          <h3 style={{ fontWeight: "bold", marginBottom: "12px", color: "#065f46" }}>Available Storage Summary</h3>
          <div style={tableContainerStyle}>
            <table style={tableStyle}>
              <tbody>
                {availableShelves.map((row, idx) => (
                  <tr
                    key={idx}
                    style={{ backgroundColor: idx % 2 === 0 ? lightGreen : "#fff", transition: "background 0.2s" }}
                    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#d0efd6")}
                    onMouseOut={(e) =>
                      (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? lightGreen : "#fff")
                    }
                  >
                    <td style={tdStyle}>{row.label}</td>
                    <td style={tdStyle}>{row.count ?? row.totalSpace}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Occupied Storage */}
        <div ref={occupiedStorageRef}>
          <h3 style={{ fontWeight: "bold", marginBottom: "12px", color: "#065f46" }}>Occupied Storage Summary</h3>
          <div style={tableContainerStyle}>
            <table style={tableStyle}>
              <tbody>
                {occupiedShelves.map((row, idx) => (
                  <tr
                    key={idx}
                    style={{ backgroundColor: idx % 2 === 0 ? lightGreen : "#fff", transition: "background 0.2s" }}
                    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#d0efd6")}
                    onMouseOut={(e) =>
                      (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? lightGreen : "#fff")
                    }
                  >
                    <td style={tdStyle}>{row.label}</td>
                    <td style={tdStyle}>{row.count ?? row.totalSpace}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Generate Report Button */}
        <button style={generateButtonStyle} onClick={generatePDF}>
          Generate Report
        </button>
      </div>
    </div>
  );
}
