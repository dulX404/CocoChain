// backend/src/controllers/reportController.ts
import type { Request, Response } from "express";
import PDFDocument from "pdfkit";
import Storage from "../models/Storage.js";

/**
 * Generates a clean, well-aligned PDF table for Available and Occupied storage.
 */
export const generateStorageReport = async (_req: Request, res: Response) => {
  try {
    const allStorages = await Storage.find().sort({ storageLocId: 1 });

    const available = allStorages.filter((s) => s.availability === "Available");
    const occupied = allStorages.filter((s) => s.availability === "Occupied");

    const totalAvailableSpace = available.reduce((sum, s) => sum + (s.space ?? 0), 0);
    const totalOccupiedSpace = occupied.reduce((sum, s) => sum + (s.space ?? 0), 0);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=storage_report.pdf");

    const doc = new PDFDocument({ size: "A4", margin: 40 });
    doc.pipe(res);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const marginLeft = doc.page.margins.left;
    const marginRight = doc.page.margins.right;
    const usableWidth = pageWidth - marginLeft - marginRight;

    type ColDef = { header: string; width: number; align?: "left" | "center" | "right" };

    const drawTable = (
      title: string,
      cols: ColDef[],
      rows: (string | number)[][],
      totalsText?: string
    ) => {
      doc.moveDown(0.3);
      doc.fontSize(16).fillColor("#000000").font("Helvetica-Bold").text(title, { align: "left" });
      doc.moveDown(0.2);

      const requestedSum = cols.reduce((s, c) => s + c.width, 0);
      const scale = requestedSum > 0 ? usableWidth / requestedSum : 1;
      const scaledWidths = cols.map((c) => c.width * scale);

      const colX: number[] = [];
      let curX = marginLeft;
      scaledWidths.forEach((w) => {
        colX.push(curX);
        curX += w;
      });

      const tableLeft = marginLeft;
      const headerHeight = 24;
      const rowHeight = 20;

      let headerStartY = doc.y;

      const drawHeader = (headerY: number) => {
        doc.rect(tableLeft, headerY, usableWidth, headerHeight).fill("#2E7D32");
        doc.fillColor("#FFFFFF").fontSize(12).font("Helvetica-Bold");

        cols.forEach((col, i) => {
          const x = colX[i] ?? tableLeft; // fallback if undefined
          const w = scaledWidths[i] ?? 50; // fallback width
          doc.text(col.header ?? "", x + 6, headerY + (headerHeight - 12) / 2, {
            width: w - 12,
            align: col.align ?? "left",
          });
        });

        return headerY + headerHeight;
      };

      let y = drawHeader(headerStartY);

      doc.fillColor("#000000").font("Helvetica").fontSize(11);

      const drawHeaderOnNewPage = () => {
        doc.addPage();
        y = drawHeader(doc.y);
        doc.fillColor("#000000").font("Helvetica").fontSize(11);
      };

      rows.forEach((row, idx) => {
        if (y + rowHeight > pageHeight - doc.page.margins.bottom) {
          drawHeaderOnNewPage();
        }

        const bg = idx % 2 === 0 ? "#f9f9f9" : "#ffffff";
        doc.rect(tableLeft, y, usableWidth, rowHeight).fill(bg);

        row.forEach((cell, i) => {
          const text = cell === undefined || cell === null ? "" : String(cell);
          const x = colX[i] ?? tableLeft;
          const w = scaledWidths[i] ?? 50;
          doc.fillColor("#000000").fontSize(11).font("Helvetica");
          doc.text(text, x + 6, y + (rowHeight - 11) / 2, {
            width: w - 12,
            align: cols[i]?.align ?? "left",
          });
        });

        y += rowHeight;
      });

      if (totalsText) {
        if (y + rowHeight > pageHeight - doc.page.margins.bottom) {
          drawHeaderOnNewPage();
        }
        doc.rect(tableLeft, y, usableWidth, rowHeight).fill("#eeeeee");
        doc.fillColor("#000000").font("Helvetica-Bold").fontSize(12).text(
          totalsText,
          tableLeft + 6,
          y + 5
        );
        y += rowHeight;
      }

      // Draw borders
      doc.strokeColor("#cccccc").lineWidth(0.5);
      for (let i = 0; i <= cols.length; i++) {
        const x = colX[i] ?? tableLeft + usableWidth;
        doc.moveTo(x, headerStartY).lineTo(x, y).stroke();
      }

      doc.moveTo(tableLeft, headerStartY).lineTo(tableLeft + usableWidth, headerStartY).stroke();
      doc.moveTo(tableLeft, headerStartY + headerHeight).lineTo(tableLeft + usableWidth, headerStartY + headerHeight).stroke();

      let sepY = headerStartY + headerHeight;
      const totalRowsCount = rows.length + (totalsText ? 1 : 0);
      for (let i = 0; i < totalRowsCount; i++) {
        sepY += rowHeight;
        doc.moveTo(tableLeft, sepY).lineTo(tableLeft + usableWidth, sepY).stroke();
      }

      doc.y = y + 10;
    };

    const columns: ColDef[] = [
      { header: "ID", width: 100, align: "left" },
      { header: "Location", width: 300, align: "left" },
      { header: "Space", width: 80, align: "right" },
      { header: "Availability", width: 120, align: "center" },
    ];

    const availableRows = available.map((s) => [
      s.storageLocId ?? "",
      s.storageLocation ?? "",
      s.space ?? 0,
      s.availability ?? "",
    ]);
    const occupiedRows = occupied.map((s) => [
      s.storageLocId ?? "",
      s.storageLocation ?? "",
      s.space ?? 0,
      s.availability ?? "",
    ]);

    drawTable("Available Spaces", columns, availableRows, `Total Available Space: ${totalAvailableSpace}`);
    drawTable("Occupied Spaces", columns, occupiedRows, `Total Occupied Space: ${totalOccupiedSpace}`);

    doc.end();
  } catch (err) {
    console.error("Report generation failed:", err);
    try {
      if (!res.headersSent) {
        res.status(500).json({ message: "Failed to generate report" });
      } else {
        res.end();
      }
    } catch {}
  }
};
