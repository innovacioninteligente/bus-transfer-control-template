"use client";

import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InvoicePDFTemplate } from './invoice-pdf-template';
import type { Invoice } from '@/backend/invoice/domain/entities';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type InvoiceWithSerializedDates = Invoice & {
  issueDate: string;
  dueDate: string;
  issuer: { name: string, taxId: string, address: string };
  customer: { name: string, taxId?: string, id_otro?: any, email?: string };
};

interface InvoicePDFDownloaderProps {
  invoice: InvoiceWithSerializedDates;
}

export function InvoicePDFDownloader({ invoice }: InvoicePDFDownloaderProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownload = async () => {
    setIsGenerating(true);
    
    // Create a div to render the template off-screen
    const templateContainer = document.createElement('div');
    templateContainer.style.position = 'absolute';
    templateContainer.style.left = '-9999px';
    templateContainer.style.top = '-9999px';
    templateContainer.style.width = '800px'; // A4-like width
    document.body.appendChild(templateContainer);

    // Use React's render-to-DOM capabilities
    const root = (await import('react-dom/client')).createRoot(templateContainer);
    root.render(<InvoicePDFTemplate invoice={invoice} />);
    
    // Allow a moment for the component to render fully
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      const canvas = await html2canvas(templateContainer, {
        scale: 2, // Increase resolution
        useCORS: true, 
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: [canvas.width, canvas.height],
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`invoice-${invoice.invoiceNumber}.pdf`);

    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
        // Clean up
        root.unmount();
        document.body.removeChild(templateContainer);
        setIsGenerating(false);
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownload}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span className="sr-only">Download PDF</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Download Invoice PDF</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
