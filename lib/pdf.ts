"use client";

import type { Appointment, Transaction } from "./constants";

/** Downloadable PDF consultation invoice / payment receipt. */
export async function downloadReceipt(opts: {
  appointment?: Appointment | null;
  tx?: Transaction | null;
}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const a = opts.appointment;
  const tx = opts.tx;
  const fee = Number(tx?.amount ?? a?.fee ?? 0);

  doc.setFillColor(15, 110, 140);
  doc.rect(0, 0, 210, 34, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("CareSync", 14, 15);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Telehealth & Specialist Care Booking", 14, 22);
  doc.text("Payment Receipt / Consultation Invoice", 14, 28);

  doc.setTextColor(16, 35, 63);
  let y = 48;
  const row = (label: string, value: string) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text(label, 14, y);
    doc.setFont("helvetica", "normal");
    doc.text(String(value || "—"), 62, y);
    y += 8;
  };

  doc.setFontSize(14); doc.setFont("helvetica", "bold");
  doc.text("Appointment details", 14, y); y += 10; doc.setFontSize(11);
  row("Doctor", a?.doctorName || tx?.appointment?.doctorName || "");
  row("Specialty", a?.specialty || tx?.appointment?.specialty || "");
  row("Reg. number", a?.doctorLicense || tx?.appointment?.doctorLicense || "On file with CareSync");
  row("Patient", a?.patientName || "");
  row("Date & time", a ? `${a.date}  ${a.startTime} – ${a.endTime}` : tx?.appointment ? `${tx.appointment.date} ${tx.appointment.startTime}` : "");
  row("Mode", a?.mode || tx?.appointment?.mode || "");
  if (a?.prescription) {
    y += 4; doc.setFont("helvetica", "bold"); doc.text("Prescription / notes", 14, y); y += 8;
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(a.prescription, 180);
    doc.text(lines, 14, y); y += lines.length * 6 + 4;
  }

  y += 4;
  doc.setFontSize(14); doc.setFont("helvetica", "bold");
  doc.text("Fee breakdown", 14, y); y += 10; doc.setFontSize(11);
  row("Consultation fee", `${fee.toLocaleString("de-DE")} EUR`);
  row("Platform fee", "0 EUR");
  row("Total paid", `${fee.toLocaleString("de-DE")} EUR`);
  y += 2;
  row("Payment status", tx?.status || a?.paymentStatus || "");
  row("Transaction ID", tx?.transactionId || a?.transactionId || "");
  row("Gateway", tx?.gateway === "stripe" ? "Stripe" : tx?.gateway === "demo" ? "Demo (test)" : tx?.gateway || "");
  row("Appointment ID", a?._id || tx?.appointmentId || "");

  y += 12;
  doc.setFontSize(9); doc.setTextColor(100, 116, 139);
  doc.text("This receipt confirms payment for the consultation booked through CareSync.", 14, y); y += 5;
  doc.text("Please arrive 10 minutes early for in-person visits, or join the video call at your slot time.", 14, y); y += 5;
  doc.text("CareSync does not replace emergency services. In an emergency call 112.", 14, y);

  doc.save(`caresync-receipt-${(tx?.transactionId || a?._id || "invoice").toString()}.pdf`);
}
