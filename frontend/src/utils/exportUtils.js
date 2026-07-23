import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import api from "../services/api";

// Feature 6: Export - CSV & PDF
// CSV is generated on the backend (keeps a single source of truth for formatting)
// and streamed down as a blob because the endpoint needs the Authorization header,
// so a plain <a href> link won't carry the JWT.
export const exportExpensesToCSV = async () => {
  const response = await api.get("/expenses/export/csv", { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `gharkharcha-expenses-${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// PDF is built entirely client-side from whatever expense list is already on screen -
// no extra backend round trip needed. `t` (i18next translate fn) is optional so any
// existing caller that doesn't pass it still gets the original English PDF.
export const exportExpensesToPDF = (expenses, title = "GharKharcha - Expenses", t) => {
  const tr = (key, fallback) => (typeof t === "function" ? t(key) : fallback);
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text(title, 14, 16);
  doc.setFontSize(10);
  doc.text(`${tr("common.generatedOn", "Generated on")} ${new Date().toLocaleDateString("en-IN")}`, 14, 22);

  const recurringDash = "-";
  const rows = expenses.map((exp) => [
    new Date(exp.date).toLocaleDateString("en-IN"),
    exp.title,
    tr(`categories.${exp.category}`, exp.category),
    tr(`paymentMethods.${exp.paymentMethod}`, exp.paymentMethod),
    `Rs. ${Number(exp.amount).toLocaleString("en-IN")}`,
    exp.isRecurring ? exp.recurringFrequency : recurringDash,
  ]);

  const total = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);

  autoTable(doc, {
    startY: 28,
    head: [[
      tr("forms.date", "Date"),
      tr("forms.title", "Title"),
      tr("forms.category", "Category"),
      tr("forms.paymentMethod", "Payment"),
      tr("forms.amount", "Amount"),
      tr("common.recurringPrefix", "Recurring"),
    ]],
    body: rows,
    foot: [["", "", "", tr("common.total", "Total"), `Rs. ${total.toLocaleString("en-IN")}`, ""]],
    styles: { fontSize: 9 },
    headStyles: { fillColor: [21, 128, 61] },
    footStyles: { fillColor: [238, 253, 244], textColor: [21, 128, 61], fontStyle: "bold" },
  });

  doc.save(`gharkharcha-expenses-${Date.now()}.pdf`);
};
