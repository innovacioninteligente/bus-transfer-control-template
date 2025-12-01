import jsPDF from 'jspdf';
import { Invoice, Issuer, Customer } from '@/backend/invoice/domain/entities';

export const generateInvoicePDF = (invoice: Invoice, issuer: Issuer, customer: Customer, qrCodeBase64?: string) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // --- Header ---
    doc.setFontSize(20);
    doc.text('INVOICE', pageWidth - 20, 20, { align: 'right' });

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Invoice #: ${invoice.invoiceNumber}`, pageWidth - 20, 30, { align: 'right' });

    const issueDate = invoice.issueDate instanceof Date
        ? invoice.issueDate
        : (invoice.issueDate as any).toDate ? (invoice.issueDate as any).toDate() : new Date(invoice.issueDate as any);

    doc.text(`Date: ${issueDate.toLocaleDateString()}`, pageWidth - 20, 35, { align: 'right' });

    // --- Issuer Details ---
    doc.setTextColor(0);
    doc.setFontSize(12);
    doc.text(issuer.name, 20, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(issuer.taxId, 20, 26);
    doc.text(issuer.address, 20, 31);
    doc.text(`${issuer.city}, ${issuer.country}`, 20, 36);
    doc.text(issuer.email || '', 20, 41);

    // --- Customer Details ---
    doc.setTextColor(0);
    doc.setFontSize(12);
    doc.text('Bill To:', 20, 60);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(customer.name, 20, 66);
    doc.text(customer.taxId || '', 20, 71);
    doc.text(customer.address || '', 20, 76);

    // --- Items Table ---
    let y = 100;
    doc.setFillColor(240, 240, 240);
    doc.rect(20, y - 5, pageWidth - 40, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0);
    doc.text('Description', 25, y);
    doc.text('Qty', 110, y, { align: 'center' });
    doc.text('Price', 130, y, { align: 'right' });
    doc.text('Tax', 150, y, { align: 'right' });
    doc.text('Total', pageWidth - 25, y, { align: 'right' });

    y += 10;
    doc.setFont('helvetica', 'normal');

    invoice.lines.forEach((line) => {
        doc.text(line.description, 25, y);
        doc.text(line.quantity.toString(), 110, y, { align: 'center' });
        doc.text(`${line.unitPrice.toFixed(2)}€`, 130, y, { align: 'right' });
        doc.text(`${(line.taxRate * 100).toFixed(0)}%`, 150, y, { align: 'right' });
        const lineTotal = line.quantity * line.unitPrice;
        doc.text(`${lineTotal.toFixed(2)}€`, pageWidth - 25, y, { align: 'right' });
        y += 8;
    });

    // --- Totals ---
    y += 10;
    doc.line(120, y, pageWidth - 20, y);
    y += 8;

    doc.text('Subtotal:', 150, y, { align: 'right' });
    doc.text(`${invoice.subtotal.toFixed(2)}€`, pageWidth - 25, y, { align: 'right' });
    y += 6;

    doc.text('Tax:', 150, y, { align: 'right' });
    doc.text(`${invoice.totalTax.toFixed(2)}€`, pageWidth - 25, y, { align: 'right' });
    y += 8;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Total:', 150, y, { align: 'right' });
    doc.text(`${invoice.totalAmount.toFixed(2)}€`, pageWidth - 25, y, { align: 'right' });

    // --- Footer / QR / Verifacti ---
    if (qrCodeBase64) {
        // Clean base64 string if needed
        const imgData = qrCodeBase64.startsWith('data:image') ? qrCodeBase64 : `data:image/png;base64,${qrCodeBase64}`;
        doc.addImage(imgData, 'PNG', 20, 240, 30, 30);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text('Verifacti / TicketBai Verified', 20, 275);
    }

    doc.save(`Invoice-${invoice.invoiceNumber}.pdf`);
};
