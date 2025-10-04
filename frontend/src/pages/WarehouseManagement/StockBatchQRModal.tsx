// frontend/src/components/StockBatchQRModal.tsx
import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import jsPDF from "jspdf";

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

interface Props {
  batch: Batch | null;
  onClose: () => void;
}

export default function StockBatchQRModal({ batch, onClose }: Props) {
  const qrRef = useRef<HTMLDivElement>(null);

  if (!batch) return null;

  const formattedBatch = `
Stock ID: ${batch.stockID}
Supplier: ${batch.supplier}
Buyer: ${batch.buyer}
Purchase Date: ${batch.purchaseDate ? new Date(batch.purchaseDate).toLocaleDateString() : "-"}
Delivery Date: ${batch.deliveryDate ? new Date(batch.deliveryDate).toLocaleDateString() : "-"}
Delivery Address: ${batch.deliveryAddress || "-"}
Quantity: ${batch.quantity}
Storage: ${batch.storageLocation?.storageLocation || "-"}
Status: ${batch.status || "-"}
Other Info: ${batch.otherInfo || "-"}
`.trim();

  const handleDownloadPDF = async () => {
    if (!qrRef.current) return;
    const canvas = qrRef.current.querySelector("canvas") as HTMLCanvasElement;
    if (!canvas) return;

    const imgData = canvas.toDataURL("image/png");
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

    const logoData = await loadImage(logoUrl).catch(() => null);
    const signatureData = await loadImage(signatureUrl).catch(() => null);

    const now = new Date();
    const dateStr = now.toLocaleDateString();
    const timeStr = now.toLocaleTimeString();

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

    const rightX = 200 - 20;
    const rightY = 45;
    doc.text(`Date   : ${dateStr}`, rightX, rightY + 10, { align: "right" });
    doc.text(`Time   : ${timeStr}`, rightX, rightY + 20, { align: "right" });

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(`Stock ID: ${batch.stockID}`, 105, rightY + 50, { align: "center" });

    doc.addImage(imgData, "PNG", 55, rightY + 60, 100, 100);

    const pageHeight = doc.internal.pageSize.height;
    if (signatureData) {
      doc.addImage(signatureData, "PNG", 150, pageHeight - 50, 40, 20);
      doc.setFontSize(12);
      doc.text("Manager Signature", 170, pageHeight - 25, { align: "center" });
    }

    doc.setFontSize(10);
    doc.text("This is a computer-generated stock batch report.", 105, pageHeight - 10, { align: "center" });

    doc.save(`${batch.stockID}_Report.pdf`);
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      {/* Transparent overlay covering main content excluding sidebar (assume sidebar ~15rem = 240px) */}
      <div
        className="absolute top-0 bottom-0 left-[15rem] right-0 bg-white/30 backdrop-blur-sm rounded-lg"
      ></div>

      {/* Modal */}
      <div className="relative bg-white/95 w-[550px] h-[550px] rounded-lg shadow-lg flex flex-col items-center justify-center p-6 z-10">
        <h2 className="text-2xl font-bold mb-6 text-emerald-700">QR for {batch.stockID}</h2>
        <div ref={qrRef} className="flex justify-center mb-6">
          <QRCodeCanvas value={formattedBatch} size={300} level="H" includeMargin />
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={handleDownloadPDF}
            className="bg-green-600 hover:bg-green-500 text-white px-6 py-3 rounded font-bold transition-colors"
          >
            Download PDF
          </button>

          <button
            onClick={onClose}
            className="bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded font-bold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
