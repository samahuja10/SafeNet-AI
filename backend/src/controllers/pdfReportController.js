const PDFDocument = require("pdfkit");
const mongoose = require("mongoose");
const Report = require("../models/Report");
const {
  getSecureImageBufferFromCloudinaryUrl,
} = require("../utils/cloudinaryImageUtils");

const pad2 = (n) => String(n).padStart(2, "0");

const formatDateTime = (d = new Date()) => {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const drawHeader = (doc, reportId, generatedAt) => {
  const left = doc.page.margins.left;
  const top = doc.page.margins.top;
  const pageWidth = doc.page.width;

  // Accent bar
  doc
    .save()
    .fillColor("#0B5ED7")
    .rect(left, top, pageWidth - left * 2, 6)
    .fill();
  doc.restore();

  // Title
  doc
    .fillColor("#0B3D91")
    .font("Helvetica-Bold")
    .fontSize(20)
    .text("SafeNet AI", left, top + 18);

  doc
    .fillColor("#334155")
    .font("Helvetica-Bold")
    .fontSize(14)
    .text("Cyber Crime Investigation Report", left, top + 44);

  // Meta
  doc
    .fillColor("#64748B")
    .font("Helvetica")
    .fontSize(10)
    .text(`Report ID: ${reportId}`, left, top + 64);

  doc
    .fillColor("#64748B")
    .font("Helvetica")
    .fontSize(10)
    .text(`Generated: ${formatDateTime(generatedAt)}`, left, top + 78);

  // Divider
  doc
    .strokeColor("#D0D7E2")
    .lineWidth(1)
    .moveTo(left, top + 96)
    .lineTo(pageWidth - left, top + 96)
    .stroke();

  return top + 110;
};

const drawSectionTitle = (doc, y, title) => {
  const left = doc.page.margins.left;
  doc
    .fillColor("#0F172A")
    .font("Helvetica-Bold")
    .fontSize(12)
    .text(title, left, y);
  return y + 18;
};

const drawTwoColRow = (doc, y, leftLabel, leftValue, rightLabel, rightValue) => {
  const left = doc.page.margins.left;
  const pageWidth = doc.page.width;
  const gap = 18;
  const colW = (pageWidth - left * 2 - gap) / 2;

  doc
    .fillColor("#475569")
    .font("Helvetica-Bold")
    .fontSize(10)
    .text(leftLabel, left, y);
  doc
    .fillColor("#111827")
    .font("Helvetica")
    .fontSize(10)
    .text(leftValue, left, y + 14, { width: colW });

  doc
    .fillColor("#475569")
    .font("Helvetica-Bold")
    .fontSize(10)
    .text(rightLabel, left + colW + gap, y);
  doc
    .fillColor("#111827")
    .font("Helvetica")
    .fontSize(10)
    .text(rightValue, left + colW + gap, y + 14, { width: colW });
};

const statusStyles = {
  Pending: { bg: "#F59E0B", fg: "#111827" },
  "Under Review": { bg: "#0B5ED7", fg: "#FFFFFF" },
  Resolved: { bg: "#22C55E", fg: "#FFFFFF" },
  Rejected: { bg: "#EF4444", fg: "#FFFFFF" },
};

const drawStatus = (doc, y, statusText) => {
  const left = doc.page.margins.left;
  const pageWidth = doc.page.width;
  const paddingX = 10;
  const paddingY = 6;

  const s = statusText || "Pending";
  const st = statusStyles[s] || statusStyles.Pending;

  doc.font("Helvetica-Bold");
  const textW = doc.widthOfString(s);
  const boxW = textW + paddingX * 2;
  const boxH = 18;

  // Badge
  doc
    .save()
    .rect(left + (pageWidth - left * 2) - boxW, y, boxW, boxH)
    .fillColor(st.bg)
    .fill();
  doc
    .fillColor(st.fg)
    .font("Helvetica-Bold")
    .fontSize(10)
    .text(s, left + (pageWidth - left * 2) - boxW + paddingX, y + 5, {
      width: boxW - paddingX * 2,
      align: "center",
    });
  doc.restore();
};

const drawRoundedBox = (doc, x, y, w, h, radius = 12) => {
  doc
    .save()
    .roundedRect(x, y, w, h, radius)
    .strokeColor("#CBD5E1")
    .lineWidth(1)
    .stroke();
  doc.restore();
};

// GET /api/reports/:id/pdf
const downloadPdfForReport = async (req, res) => {
  try {
    console.log("========== PDF REQUEST ==========");
    console.log("Report ID:", req.params.id);
    console.log("User ID:", req.user?._id);

    const { id } = req.params;


    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid Report ID" });
    }

    const report = await Report.findById(id);
    console.log("============== REPORT ==============");
    console.log(report);
    console.log("Screenshot URL:", report?.screenshot);
    console.log("====================================");
    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    if (report.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. You can only download your own report PDFs.",
      });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="SafeNet_Report_${report._id}.pdf"`
    );

    const doc = new PDFDocument({
      size: "A4",
      margin: 50,
      autoFirstPage: true,
    });

    doc.pipe(res);

    const generatedAt = new Date();
    let y = drawHeader(doc, report._id.toString(), generatedAt);

    // Details section
    y = drawSectionTitle(doc, y, "Report Details");

    const left = doc.page.margins.left;
    const pageWidth = doc.page.width;
    const contentW = pageWidth - left * 2;

    // Row 1
    drawTwoColRow(
      doc,
      y,
      "Title",
      report.title || "Untitled",
      "Scam Type",
      report.scamType || "Other"
    );
    y += 46;

    // Row 2
    drawTwoColRow(
      doc,
      y,
      "Status",
      report.status || "Pending",
      "Location",
      report.location || ""
    );

    drawStatus(doc, y + 2, report.status || "Pending");
    y += 46;

    // Row 3
    drawTwoColRow(
      doc,
      y,
      "Phone Number",
      report.phoneNumber || "",
      "Amount Lost",
      report.amountLost != null ? `₹${report.amountLost}` : "₹0"
    );
    y += 46;

    // Created date
    doc
      .fillColor("#475569")
      .font("Helvetica-Bold")
      .fontSize(10)
      .text("Created Date", left, y);
    doc
      .fillColor("#111827")
      .font("Helvetica")
      .fontSize(10)
      .text(
        report.createdAt ? formatDateTime(report.createdAt) : formatDateTime(generatedAt),
        left,
        y + 14,
        { width: contentW }
      );
    y += 46;

    // Description box
    y = drawSectionTitle(doc, y, "Description");

    const boxX = left;
    const boxW = contentW;
    const boxH = 110;
    drawRoundedBox(doc, boxX, y + 4, boxW, boxH, 12);

    doc
      .font("Helvetica")
      .fontSize(11)
      .fillColor("#374151")
      .text(report.description || "", boxX + 12, y + 20, {
        width: boxW - 24,
        height: boxH - 24,
        ellipsis: true,
      });

    y += 4 + boxH + 14;

    // Evidence
    y = drawSectionTitle(doc, y, "Evidence Screenshot");

    const evidenceBoxW = 450;
    const evidenceBoxH = 300;
    const evidenceX = left + (contentW - evidenceBoxW) / 2;

    console.log("Evidence URL:", report.screenshot);

    const imageBuffer = await getSecureImageBufferFromCloudinaryUrl(report.screenshot);

    console.log({
      screenshot: report.screenshot,
      bufferExists: !!imageBuffer,
      isBuffer: Buffer.isBuffer(imageBuffer),
      bufferLength: imageBuffer ? imageBuffer.length : undefined,
      currentY: doc.y,
      pageHeight: doc.page?.height,
    });

    // If the image might overflow the printable area, force a new page.
    if (doc.y + 300 > (doc.page?.height || 842)) {
      doc.addPage();
    }

    // Visible border around the image area
    if (imageBuffer && Buffer.isBuffer(imageBuffer)) {
      const containerW = 420;
      const containerH = 260;
      const containerX = evidenceX + (evidenceBoxW - containerW) / 2;
      const containerY = y + 6;

      doc
        .save()
        .rect(containerX, containerY, containerW, containerH)
        .strokeColor("#CBD5E1")
        .lineWidth(1)
        .stroke();
      doc.restore();

      try {
        // Draw at the same coordinates as the visible container
        doc.image(imageBuffer, containerX, containerY, {
          fit: [420, 260],
          align: "center",
          valign: "center",
        });
        console.log("Evidence image embedded successfully");
        y = y + evidenceBoxH + 20;
      } catch (error) {
        console.error(error);
        console.error(error.stack);
        throw error;
      }
    } else {
      doc
        .fillColor("#6B7280")
        .font("Helvetica")
        .fontSize(11)
        .text("No evidence image available.", left, y + 20);
      y += 60;
    }



    // Footer
    const footerY = doc.page.height - 80;
    doc
      .strokeColor("#D0D7E2")
      .lineWidth(1)
      .moveTo(left, footerY)
      .lineTo(pageWidth - left, footerY)
      .stroke();

    doc
      .fillColor("#374151")
      .font("Helvetica")
      .fontSize(9)
      .text("Generated by SafeNet AI", left, footerY + 12);

    doc
      .fillColor("#64748B")
      .font("Helvetica")
      .fontSize(9)
      .text(`Current Timestamp: ${formatDateTime(new Date())}`, left, footerY + 28);

    doc.end();
  } catch (error) {
    try {
      if (!res.headersSent) {
        return res.status(500).json({
          success: false,
          message: error?.message || "Failed to generate PDF",
        });
      }
    } catch (_) {
      // ignore
    }
  }
};

module.exports = {
  downloadPdfForReport,
};

