// FASHIONVERSE PDF Export Engine (jsPDF + autoTable)

function getJsPDF() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    throw new Error('PDF library jsPDF failed to load.');
  }
  return window.jspdf.jsPDF;
}

function addAtelierHeader(doc, title, subtitle, designerName = 'Deepanshi') {
  doc.setFillColor(30, 29, 27);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(250, 247, 242);
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.text('THE FASHION DESK', 14, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(214, 185, 130);
  doc.text('DESIGN BEYOND IMAGINATION  ·  ATELIER: ' + designerName.toUpperCase(), 14, 20);

  doc.setTextColor(30, 29, 27);
  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  doc.text(title, 14, 40);
  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(95, 89, 81);
    doc.text(subtitle, 14, 46);
  }
  doc.setDrawColor(226, 215, 197);
  doc.line(14, 50, 196, 50);
}

export function exportIllustrationPDF({ title, category, notes, dataUrl, designerName = 'Deepanshi' }) {
  const jsPDF = getJsPDF();
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  addAtelierHeader(doc, title || 'Fashion Illustration', `Category: ${category || 'Studio'} · Exported ${new Date().toLocaleDateString()}`, designerName);

  if (dataUrl) {
    doc.addImage(dataUrl, 'PNG', 18, 56, 174, 195, undefined, 'FAST');
  }
  if (notes) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(60, 56, 51);
    doc.text('Studio Notes: ' + notes, 14, 260, { maxWidth: 182 });
  }
  doc.save((title || 'fashion-illustration').replace(/[^a-z0-9-_]+/gi, '_') + '.pdf');
}

export function exportTechPackPDF(tp, profile = {}) {
  const jsPDF = getJsPDF();
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  addAtelierHeader(
    doc,
    `TECHNICAL PACK · ${tp.style_number || 'STYLE'}`,
    `${tp.garment_name || ''}  |  Season: ${tp.season || ''}  |  Collection: ${tp.collection_title || 'Studio'}`,
    profile.full_name || 'Deepanshi'
  );

  let y = 56;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 29, 27);
  doc.text('Fabric & Colour Specifications', 14, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Fabric: ${tp.fabric_details || '—'}`, 14, y, { maxWidth: 182 });
  y += 7;
  doc.text(`Colourways: ${tp.color_details || '—'}`, 14, y, { maxWidth: 182 });
  y += 10;

  if (tp.front_image && tp.front_image.startsWith('data:image/')) {
    doc.setFont('helvetica', 'bold');
    doc.text('Front Technical View', 14, y);
    doc.addImage(tp.front_image, 'PNG', 14, y + 3, 84, 70);
  }
  if (tp.back_image && tp.back_image.startsWith('data:image/')) {
    doc.setFont('helvetica', 'bold');
    doc.text('Back Technical View', 108, y);
    doc.addImage(tp.back_image, 'PNG', 108, y + 3, 84, 70);
  }
  if ((tp.front_image && tp.front_image.startsWith('data:image/')) || (tp.back_image && tp.back_image.startsWith('data:image/'))) {
    y += 78;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Construction & Stitching Details', 14, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Construction: ${tp.construction_notes || '—'}`, 14, y, { maxWidth: 182 });
  y += 8;
  doc.text(`Stitching: ${tp.stitching_details || '—'}`, 14, y, { maxWidth: 182 });
  y += 10;

  const bom = Array.isArray(tp.bom) ? tp.bom : [];
  if (bom.length && doc.autoTable) {
    doc.autoTable({
      startY: y,
      head: [['Item / Component', 'Material / Trim', 'Placement', 'Qty', 'Unit Cost (INR)']],
      body: bom.map((b) => [b.item || '', b.material || '', b.placement || '', b.qty || '', b.cost || '']),
      theme: 'grid',
      headStyles: { fillColor: [30, 29, 27], textColor: [250, 247, 242] },
      styles: { fontSize: 8.5 },
    });
    y = doc.lastAutoTable.finalY + 8;
  }

  const specs = Array.isArray(tp.size_specs) ? tp.size_specs : [];
  if (specs.length && doc.autoTable) {
    doc.autoTable({
      startY: y,
      head: [['Point of Measure', 'XS', 'S', 'M', 'L', 'XL']],
      body: specs.map((s) => [s.pom || '', s.xs || '', s.s || '', s.m || '', s.l || '', s.xl || '']),
      theme: 'grid',
      headStyles: { fillColor: [158, 104, 109], textColor: [255, 253, 249] },
      styles: { fontSize: 8.5 },
    });
  }

  doc.save(`TechPack_${(tp.style_number || 'FV').replace(/[^a-z0-9-_]+/gi, '_')}.pdf`);
}

export function exportCostingPDF(c, profile = {}) {
  const jsPDF = getJsPDF();
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  addAtelierHeader(doc, `COSTING SHEET · ${c.title || ''}`, `Style Code: ${c.style_number || 'N/A'}`, profile.full_name || 'Deepanshi');

  doc.autoTable({
    startY: 58,
    head: [['Cost Component', 'Calculation / Details', 'Amount (INR)']],
    body: [
      ['Fabric Cost', `${c.fabric_meters} m × Rs ${c.fabric_rate}/m`, Number(c.fabric_cost).toFixed(2)],
      ['Stitching Cost', 'Pattern & tailoring', Number(c.stitching_cost).toFixed(2)],
      ['Embroidery / Surface Work', 'Hand / machine embellishment', Number(c.embroidery_cost).toFixed(2)],
      ['Labour & Finishing', 'Cutting, pressing, finishing', Number(c.labour_cost).toFixed(2)],
      ['Accessories & Trims', 'Zippers, buttons, interlining', Number(c.accessories_cost).toFixed(2)],
      ['Packaging', 'Tags, polybag, atelier box', Number(c.packaging_cost).toFixed(2)],
      ['Studio Overheads', 'Utilities & misc.', Number(c.overhead_cost).toFixed(2)],
      ['TOTAL PRODUCTION COST', '', Number(c.total_cost).toFixed(2)],
      ['Proposed Selling Price', '', Number(c.selling_price).toFixed(2)],
      ['Net Profit', '', Number(c.profit_amount).toFixed(2)],
      ['Profit Margin', '', `${Number(c.margin_percent).toFixed(2)} %`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [30, 29, 27], textColor: [250, 247, 242] },
    styles: { fontSize: 9.5 },
  });

  if (c.notes) {
    doc.setFontSize(9);
    doc.text('Notes: ' + c.notes, 14, doc.lastAutoTable.finalY + 10, { maxWidth: 182 });
  }
  doc.save(`Costing_${(c.style_number || c.title || 'Sheet').replace(/[^a-z0-9-_]+/gi, '_')}.pdf`);
}

export function exportInvoicePDF(order, profile = {}) {
  const jsPDF = getJsPDF();
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  addAtelierHeader(
    doc,
    `ATELIER ORDER INVOICE · ${order.order_number || ''}`,
    `Date: ${new Date().toLocaleDateString()} · Institution: ${profile.institution || 'Government Polytechnic Bansdeeh Ballia'}`,
    profile.full_name || 'Deepanshi'
  );

  doc.setFontSize(10);
  doc.setTextColor(30, 29, 27);
  doc.text(`Billed To: ${order.client_name || ''}`, 14, 58);
  doc.setFontSize(9);
  doc.setTextColor(95, 89, 81);
  if (order.client_phone) doc.text(`Phone: ${order.client_phone}`, 14, 64);
  if (order.client_email) doc.text(`Email: ${order.client_email}`, 14, 69);
  if (order.client_address) doc.text(`Address: ${order.client_address}`, 14, 74, { maxWidth: 120 });

  doc.autoTable({
    startY: 84,
    head: [['Order Description', 'Order Status', 'Delivery Date', 'Total (INR)', 'Advance Paid', 'Balance Due']],
    body: [[
      order.title + (order.custom_request ? '\n' + order.custom_request : ''),
      order.order_status,
      order.delivery_date || 'TBD',
      Number(order.total_amount).toFixed(2),
      Number(order.advance_paid).toFixed(2),
      Number(order.balance_due).toFixed(2),
    ]],
    theme: 'grid',
    headStyles: { fillColor: [30, 29, 27], textColor: [250, 247, 242] },
    styles: { fontSize: 9 },
  });

  doc.setFontSize(9);
  doc.text(`Payment Status: ${order.payment_status}`, 14, doc.lastAutoTable.finalY + 10);
  doc.save(`Invoice_${(order.order_number || 'Order').replace(/[^a-z0-9-_]+/gi, '_')}.pdf`);
}

export async function exportLookbookPDF(lookbook, pages = [], profile = {}) {
  const jsPDF = getJsPDF();
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  // Cover Page
  doc.setFillColor(250, 247, 242);
  doc.rect(0, 0, 210, 297, 'F');
  doc.setDrawColor(182, 145, 88);
  doc.rect(12, 12, 186, 273);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(154, 119, 62);
  doc.text('THE FASHION DESK PORTFOLIO LOOKBOOK', 105, 58, { align: 'center' });

  doc.setFont('times', 'bold');
  doc.setFontSize(30);
  doc.setTextColor(30, 29, 27);
  doc.text(lookbook.title || 'Editorial Lookbook', 105, 84, { align: 'center', maxWidth: 165 });

  doc.setFont('times', 'italic');
  doc.setFontSize(15);
  doc.setTextColor(158, 104, 109);
  doc.text(lookbook.subtitle || lookbook.season || '', 105, 102, { align: 'center', maxWidth: 155 });

  if (lookbook.intro_notes) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(75, 70, 64);
    doc.text(lookbook.intro_notes, 105, 128, { align: 'center', maxWidth: 145 });
  }

  if (lookbook.include_profile) {
    doc.setDrawColor(226, 215, 197);
    doc.line(55, 215, 155, 215);
    doc.setFont('times', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(30, 29, 27);
    doc.text(profile.full_name || 'Deepanshi', 105, 228, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(95, 89, 81);
    doc.text(profile.profession || 'Fashion Designing Student', 105, 235, { align: 'center' });
    doc.text(`${profile.institution || 'Government Polytechnic Bansdeeh Ballia'} · Batch ${profile.batch || '2024–2027'}`, 105, 241, { align: 'center' });
    if (profile.bio) {
      doc.text(profile.bio, 105, 250, { align: 'center', maxWidth: 150 });
    }
  }

  // Spread Pages
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    doc.addPage();
    addAtelierHeader(doc, p.title || `Look ${i + 1}`, p.subtitle || '', profile.full_name || 'Deepanshi');
    if (p.dataUrl && p.dataUrl.startsWith('data:image/')) {
      doc.addImage(p.dataUrl, 'PNG', 22, 58, 166, 175, undefined, 'FAST');
    }
    if (p.description) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(50, 46, 42);
      doc.text(p.description, 14, 246, { maxWidth: 182 });
    }
  }

  doc.save(`Lookbook_${(lookbook.title || 'Portfolio').replace(/[^a-z0-9-_]+/gi, '_')}.pdf`);
}

export function exportJewelleryPDF(item, profile = {}) {
  const jsPDF = getJsPDF();
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  addAtelierHeader(
    doc,
    `JEWELLERY SPECIFICATION · ${item.style_code || 'JW'}`,
    `${item.title || ''}  |  ${item.category || ''} (${item.body_part || ''})`,
    profile.full_name || 'Deepanshi'
  );

  if (item.dataUrl && item.dataUrl.startsWith('data:image/')) {
    doc.addImage(item.dataUrl, 'PNG', 25, 58, 160, 142, undefined, 'FAST');
  }

  const partsList = Array.isArray(item.config?.parts) ? item.config.parts : [];
  const partsSummary = partsList.length
    ? `${partsList.length} parts: ${partsList.map((p) => p.type).join(', ')}`
    : `${item.config?.craft || 'kundan'} · ${item.config?.stoneShape || 'round'}`;

  doc.autoTable({
    startY: 208,
    head: [['Specification', 'Detail']],
    body: [
      ['Category & Placement', `${item.category || ''} (${item.body_part || ''})`],
      ['Metal Finish', `${item.metal_finish || ''} (${item.metal_color || ''})`],
      ['Gemstone & Accent', `${item.gem_color || ''} / ${item.accent_color || ''}`],
      ['3D Assembled Parts', partsSummary],
      ['Estimated Weight', `${Number(item.weight_grams || 0).toFixed(2)} g`],
      ['Estimated Material Cost', `INR ${Number(item.estimated_cost || 0).toFixed(2)}`],
      ['Karigar / Craft Notes', item.design_notes || '—'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [30, 29, 27], textColor: [250, 247, 242] },
    styles: { fontSize: 9 },
  });

  doc.save(`Jewellery_${(item.style_code || 'Design').replace(/[^a-z0-9-_]+/gi, '_')}.pdf`);
}
