import PDFDocument from "pdfkit";

function formatInr(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function formatDate(date) {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export function generateInvoicePdf(order, res) {
  const shortId = String(order._id).slice(-8).toUpperCase();
  const invoiceNumber = `INV-${shortId}`;
  const filename = `StudentMart_Invoice_${shortId}.pdf`;

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

  const doc = new PDFDocument({ size: "A4", margin: 45 });
  doc.pipe(res);

  const primary = "#5935A8";
  const accent = "#8050DC";
  const lavenderBg = "#F4F0FC";
  const textDark = "#281F42";
  const textMuted = "#6F6689";
  const borderCol = "#E6DCF7";

  // Header Banner
  doc.roundedRect(45, 42, 42, 42, 10).fill(accent);
  doc
    .fillColor("#FFFFFF")
    .font("Helvetica-Bold")
    .fontSize(16)
    .text("SM", 45, 56, { width: 42, align: "center" });

  doc
    .fillColor(textDark)
    .font("Helvetica-Bold")
    .fontSize(20)
    .text("StudentMart", 98, 45);

  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(10)
    .text("Everything You Need for Campus Life.", 98, 69);

  // Invoice Title (Right)
  doc
    .fillColor(primary)
    .font("Helvetica-Bold")
    .fontSize(20)
    .text("INVOICE", 360, 45, { width: 190, align: "right" });

  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(9.5)
    .text(`Invoice No: ${invoiceNumber}`, 360, 70, { width: 190, align: "right" })
    .text(`Invoice Date: ${formatDate(new Date())}`, 360, 84, {
      width: 190,
      align: "right"
    });

  // Divider
  doc
    .moveTo(45, 106)
    .lineTo(550, 106)
    .strokeColor(borderCol)
    .lineWidth(1)
    .stroke();

  // Order & Customer Info Cards
  const cardY = 120;
  doc.roundedRect(45, cardY, 245, 112, 8).fillAndStroke(lavenderBg, borderCol);
  doc.roundedRect(305, cardY, 245, 112, 8).fillAndStroke("#FFFFFF", borderCol);

  // Left Card: Billed To & Delivery Address
  doc
    .fillColor(primary)
    .font("Helvetica-Bold")
    .fontSize(10)
    .text("BILLED TO & DELIVERY ADDRESS", 57, cardY + 12);

  const custName =
    order.shippingAddress?.fullName || order.user?.name || "StudentMart Customer";
  const custEmail = order.user?.email || "";
  const custPhone = order.shippingAddress?.phone || order.user?.phone || "";
  const addrLine = [
    order.shippingAddress?.addressLine,
    order.shippingAddress?.city,
    order.shippingAddress?.state
  ]
    .filter(Boolean)
    .join(", ");
  const pincode = order.shippingAddress?.pincode
    ? ` - ${order.shippingAddress.pincode}`
    : "";

  let leftY = cardY + 28;
  doc.fillColor(textDark).font("Helvetica-Bold").fontSize(10).text(custName, 57, leftY, {
    width: 220
  });
  leftY += 14;
  if (custEmail) {
    doc.fillColor(textMuted).font("Helvetica").fontSize(9).text(custEmail, 57, leftY, {
      width: 220
    });
    leftY += 13;
  }
  if (custPhone) {
    doc.fillColor(textMuted).font("Helvetica").fontSize(9).text(`Phone: ${custPhone}`, 57, leftY, {
      width: 220
    });
    leftY += 13;
  }
  doc
    .fillColor(textDark)
    .font("Helvetica")
    .fontSize(9)
    .text(`${addrLine}${pincode}`, 57, leftY, { width: 220 });

  // Right Card: Order & Payment Info
  doc
    .fillColor(primary)
    .font("Helvetica-Bold")
    .fontSize(10)
    .text("ORDER & PAYMENT DETAILS", 317, cardY + 12);

  const paymentMethodLabel =
    order.paymentMethod === "COD" || !order.paymentMethod
      ? "Cash on Delivery (COD)"
      : order.paymentMethod === "UPI_DEMO"
      ? "UPI Demo (Simulated)"
      : order.paymentMethod;
  const paymentStatusLabel =
    order.paymentStatus === "DEMO_PAID"
      ? "DEMO PAID (Simulated)"
      : order.paymentStatus || "PENDING";

  const metaRows = [
    ["Order ID:", `#${shortId}`],
    ["Order Date:", formatDate(order.createdAt)],
    ["Payment Method:", paymentMethodLabel],
    ["Payment Status:", paymentStatusLabel],
    ["Order Status:", order.orderStatus || "PLACED"]
  ];

  let rightY = cardY + 30;
  for (const [k, v] of metaRows) {
    doc.fillColor(textMuted).font("Helvetica").fontSize(9).text(k, 317, rightY);
    doc
      .fillColor(textDark)
      .font("Helvetica-Bold")
      .fontSize(9)
      .text(String(v), 415, rightY, { width: 122, align: "right" });
    rightY += 15;
  }

  // Items Table Header
  let tableY = 252;
  doc.roundedRect(45, tableY, 505, 26, 6).fill(primary);
  doc
    .fillColor("#FFFFFF")
    .font("Helvetica-Bold")
    .fontSize(9.5)
    .text("#", 55, tableY + 8, { width: 24 })
    .text("Product Name", 80, tableY + 8, { width: 230 })
    .text("Qty", 315, tableY + 8, { width: 45, align: "center" })
    .text("Unit Price", 370, tableY + 8, { width: 80, align: "right" })
    .text("Total", 460, tableY + 8, { width: 80, align: "right" });

  tableY += 32;

  const items = Array.isArray(order.items) ? order.items : [];
  let computedSubtotal = 0;

  items.forEach((item, index) => {
    if (tableY > 700) {
      doc.addPage();
      tableY = 50;
    }

    const lineTotal = Number(item.price || 0) * Number(item.quantity || 1);
    computedSubtotal += lineTotal;

    if (index % 2 === 1) {
      doc.rect(45, tableY - 4, 505, 24).fill("#FAF8FF");
    }

    doc
      .fillColor(textMuted)
      .font("Helvetica")
      .fontSize(9.5)
      .text(String(index + 1), 55, tableY + 2, { width: 24 });

    doc
      .fillColor(textDark)
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .text(String(item.name || "Product"), 80, tableY + 2, { width: 230 });

    doc
      .fillColor(textDark)
      .font("Helvetica")
      .fontSize(9.5)
      .text(String(item.quantity || 1), 315, tableY + 2, {
        width: 45,
        align: "center"
      })
      .text(formatInr(item.price), 370, tableY + 2, { width: 80, align: "right" })
      .font("Helvetica-Bold")
      .text(formatInr(lineTotal), 460, tableY + 2, { width: 80, align: "right" });

    tableY += 26;
  });

  // Summary Box
  if (tableY > 650) {
    doc.addPage();
    tableY = 50;
  }

  tableY += 12;
  const subtotal = Number(order.subtotal || computedSubtotal);
  const deliveryFee = Number(order.deliveryFee || 0);
  const totalAmount = Number(order.totalAmount || subtotal + deliveryFee);
  const discountAmount = Math.max(0, subtotal + deliveryFee - totalAmount);

  doc
    .moveTo(315, tableY)
    .lineTo(550, tableY)
    .strokeColor(borderCol)
    .lineWidth(1)
    .stroke();

  tableY += 12;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(10)
    .text("Subtotal:", 330, tableY)
    .fillColor(textDark)
    .font("Helvetica-Bold")
    .text(formatInr(subtotal), 430, tableY, { width: 110, align: "right" });

  tableY += 18;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(10)
    .text("Delivery Charges:", 330, tableY)
    .fillColor(textDark)
    .font("Helvetica-Bold")
    .text(deliveryFee === 0 ? "FREE" : formatInr(deliveryFee), 430, tableY, {
      width: 110,
      align: "right"
    });

  if (discountAmount > 0) {
    tableY += 18;
    doc
      .fillColor(textMuted)
      .font("Helvetica")
      .fontSize(10)
      .text("Discount:", 330, tableY)
      .fillColor("#157F4B")
      .font("Helvetica-Bold")
      .text(`-${formatInr(discountAmount)}`, 430, tableY, {
        width: 110,
        align: "right"
      });
  }

  tableY += 22;
  doc.roundedRect(320, tableY, 230, 34, 8).fill(lavenderBg);
  doc
    .fillColor(primary)
    .font("Helvetica-Bold")
    .fontSize(12)
    .text("Final Total:", 332, tableY + 10)
    .text(formatInr(totalAmount), 425, tableY + 10, {
      width: 113,
      align: "right"
    });

  // Footer Thank-You Note
  const footerY = 760;
  doc
    .moveTo(45, footerY)
    .lineTo(550, footerY)
    .strokeColor(borderCol)
    .lineWidth(1)
    .stroke();

  doc
    .fillColor(primary)
    .font("Helvetica-Bold")
    .fontSize(10.5)
    .text("Thank you for shopping with StudentMart!", 45, footerY + 12, {
      width: 505,
      align: "center"
    });
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(8.5)
    .text(
      `Order #${shortId} · Everything You Need for Campus Life.`,
      45,
      footerY + 28,
      { width: 505, align: "center" }
    );

  doc.end();
}
