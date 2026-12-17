export interface FaqEntry {
  q: string;
  a: string;
}

export const HOME_FAQS: ReadonlyArray<FaqEntry> = [
  {
    q: "Why should CNC workshops buy from Likedesign Cutters?",
    a: "Every tool is sourced directly from authorized manufacturers with batch-level runout and coating verification, full 18% GST tax invoices for Input Tax Credit, and same-day dispatch on orders before 4:00 PM IST.",
  },
  {
    q: "Do you provide 18% GST invoices for B2B Input Tax Credit?",
    a: "Yes. Enter your 15-character GSTIN and legal company name at checkout or in your account profile. Intra-state Maharashtra orders automatically split 9% CGST + 9% SGST, and inter-state orders apply 18% IGST.",
  },
  {
    q: "What is your 7-day return & replacement policy?",
    a: "Defective, wrong-spec, or transit-damaged tooling can be returned within 7 days of delivery for a 100% refund or immediate replacement.",
  },
  {
    q: "What payment modes are accepted?",
    a: "We support Razorpay online payments (UPI, Debit/Credit Cards, NetBanking, Wallets) as well as Cash on Delivery (COD) across India.",
  },
  {
    q: "How can I track my dispatched order?",
    a: "Visit our Track Your Order page with your Order Number (e.g. #LSC1001) or your BlueDart / Delhivery / DTDC AWB tracking number.",
  },
];

export const SHIPPING_FAQS: ReadonlyArray<FaqEntry> = [
  {
    q: "How is my shipping fee calculated at checkout?",
    a: "Shipping is calculated strictly by order subtotal: up to ₹500 = ₹100 Standard; ₹500.01 to ₹2,000 = ₹50 Standard; above ₹2,000 = FREE Expedited Shipping across India.",
  },
  {
    q: "What is the estimated delivery transit timeline?",
    a: "Orders confirmed before 4:00 PM IST dispatch the same working day from Pune, Maharashtra. Estimated delivery across India is 3–8 business days (1–3 days for major industrial metros).",
  },
  {
    q: "Are shipments insured against transit loss or damage?",
    a: "Yes. Every CNC tool holder, carbide insert box, and metrology instrument is insured in transit. Lost or damaged parcels are replaced 100% free of charge or fully refunded.",
  },
  {
    q: "When will I receive my AWB tracking number?",
    a: "Your BlueDart / Delhivery / DTDC AWB tracking ID is generated within 1–2 business days of order confirmation and can be tracked immediately on our /track-order page.",
  },
];
