import jsPDF from 'jspdf';
import { storage } from '@/lib/firebase';
import { Roadmap } from '@/backend/roadmap/domain/entities';
import { Company } from '@/backend/company/domain/entities';
import { format } from 'date-fns';
import { randomUUID } from 'crypto';

export async function generateRoadmapPdf(roadmap: Roadmap, company?: Company): Promise<Buffer> {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);

    // Colors
    const primaryColor = [30, 41, 59]; // Slate 800
    const secondaryColor = [100, 116, 139]; // Slate 500
    const accentColor = [59, 130, 246]; // Blue 500
    const lightBg = [241, 245, 249]; // Slate 100

    // --- Header ---
    // Company Logo/Name Area
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('HOJA DE RUTA', margin, 20);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('ROADMAP', margin, 28);

    // Company Info (Right side of header)
    if (company) {
        doc.setFontSize(10);
        doc.text(company.name, pageWidth - margin, 15, { align: 'right' });
        doc.text(company.email, pageWidth - margin, 20, { align: 'right' });
        doc.text(company.phone, pageWidth - margin, 25, { align: 'right' });
    }

    // --- Document Info Bar ---
    let y = 50;
    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.rect(margin, y, contentWidth, 25, 'F');

    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(10);
    doc.text('REFERENCIA / REFERENCE', margin + 5, y + 8);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(roadmap.documentID, margin + 5, y + 18);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('FECHA / DATE', pageWidth / 2, y + 8);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(format(roadmap.date.toDate(), 'dd/MM/yyyy'), pageWidth / 2, y + 18);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('HORA / TIME', pageWidth - margin - 5, y + 8, { align: 'right' });
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(format(roadmap.date.toDate(), 'HH:mm'), pageWidth - margin - 5, y + 18, { align: 'right' });

    y += 40;

    // --- Route Details ---
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 10;

    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('DETALLES DEL RUTA / ROUTE DETAILS', margin, y);
    y += 15;

    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);

    // Origin
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('ORIGEN / ORIGIN', margin, y);
    y += 7;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(roadmap.origin, margin, y);
    y += 15;

    // Destination
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('DESTINO / DESTINATION', margin, y);
    y += 7;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(roadmap.destination, margin, y);
    y += 20;

    // --- Client & Service Info Grid ---
    const midPoint = pageWidth / 2;

    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('CLIENTE / CLIENT', margin, y);
    doc.text('SERVICIO / SERVICE', midPoint + 10, y);
    y += 15;

    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);

    // Left Column (Client)
    let leftY = y;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Nombre / Name:', margin, leftY);
    doc.setFont('helvetica', 'bold');
    doc.text(roadmap.client.name, margin + 30, leftY);
    leftY += 10;

    if (roadmap.client.phone) {
        doc.setFont('helvetica', 'normal');
        doc.text('Teléfono / Phone:', margin, leftY);
        doc.setFont('helvetica', 'bold');
        doc.text(roadmap.client.phone, margin + 30, leftY);
        leftY += 10;
    }

    if (roadmap.client.email) {
        doc.setFont('helvetica', 'normal');
        doc.text('Email:', margin, leftY);
        doc.setFont('helvetica', 'bold');
        doc.text(roadmap.client.email, margin + 30, leftY);
    }

    // Right Column (Service)
    let rightY = y;
    doc.setFont('helvetica', 'normal');
    doc.text('Pasajeros / Pax:', midPoint + 10, rightY);
    doc.setFont('helvetica', 'bold');
    doc.text(roadmap.passengers.toString(), midPoint + 45, rightY);
    rightY += 10;

    doc.setFont('helvetica', 'normal');
    doc.text('Vehículo / Vehicle:', midPoint + 10, rightY);
    doc.setFont('helvetica', 'bold');
    doc.text(roadmap.vehicle, midPoint + 45, rightY);
    rightY += 10;

    doc.setFont('helvetica', 'normal');
    doc.text('Tipo / Type:', midPoint + 10, rightY);
    doc.setFont('helvetica', 'bold');
    doc.text(roadmap.serviceType, midPoint + 45, rightY);

    y = Math.max(leftY, rightY) + 20;

    // --- Notes Section ---
    if (roadmap.notes) {
        doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
        doc.rect(margin, y, contentWidth, 30, 'F');
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('NOTAS / NOTES:', margin + 5, y + 8);
        doc.setFont('helvetica', 'normal');
        doc.text(roadmap.notes, margin + 5, y + 18);
        y += 40;
    }

    // --- Footer ---
    const footerY = pageHeight - 20;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, footerY - 10, pageWidth - margin, footerY - 10);

    doc.setFontSize(8);
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text('Generado automáticamente por Bus Transfer Control System', margin, footerY);
    if (company) {
        doc.text(`${company.name} - ${company.taxId}`, pageWidth - margin, footerY, { align: 'right' });
    }

    const arrayBuffer = doc.output('arraybuffer');
    return Buffer.from(arrayBuffer);
}

export async function uploadRoadmapPdf(pdfBuffer: Buffer, roadmapId: string): Promise<string> {
    const bucket = storage.bucket();
    const fileName = `roadmaps/${roadmapId}.pdf`;
    const file = bucket.file(fileName);
    const token = randomUUID();

    await file.save(pdfBuffer, {
        metadata: {
            contentType: 'application/pdf',
            metadata: {
                firebaseStorageDownloadTokens: token,
            }
        },
    });

    // Construct the persistent download URL
    // Format: https://firebasestorage.googleapis.com/v0/b/<bucket>/o/<path>?alt=media&token=<token>
    const bucketName = bucket.name;
    const encodedPath = encodeURIComponent(fileName);
    const url = `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodedPath}?alt=media&token=${token}`;

    return url;
}
