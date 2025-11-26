import { FileText } from "lucide-react";
import { format } from "date-fns";
import Image from "next/image";
import type { Invoice } from "@/backend/invoice/domain/entities";

type InvoiceWithSerializedDates = Invoice & {
  issueDate: string;
  dueDate: string;
  issuer: { name: string, taxId: string, address: string };
  customer: { name: string, taxId?: string, id_otro?: any, email?: string };
};


interface InvoicePDFTemplateProps {
  invoice: InvoiceWithSerializedDates;
}

export function InvoicePDFTemplate({ invoice }: InvoicePDFTemplateProps) {
  const subtotal = invoice.lines.reduce((acc, line) => acc + (line.quantity * line.unitPrice), 0);
  const totalTax = invoice.lines.reduce((acc, line) => acc + (line.quantity * line.unitPrice * line.taxRate), 0);
  const totalAmount = subtotal + totalTax;

  return (
    <div className="bg-white text-black p-10 font-sans">
      <div className="grid grid-cols-2 gap-8 mb-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
             <FileText className="h-10 w-10 text-gray-800" />
            <h1 className="text-3xl font-bold text-gray-900">{invoice.issuer.name}</h1>
          </div>
          <p className="text-sm">{invoice.issuer.address}</p>
          <p className="text-sm">NIF: {invoice.issuer.taxId}</p>
        </div>
        <div className="text-right">
          <h2 className="text-4xl font-bold uppercase text-gray-700">Factura</h2>
          <p className="text-sm mt-2">
            <span className="font-semibold">Nº Factura:</span> {invoice.invoiceNumber}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Fecha Emisión:</span> {format(new Date(invoice.issueDate), "dd/MM/yyyy")}
          </p>
           <p className="text-sm">
            <span className="font-semibold">Fecha Vencimiento:</span> {format(new Date(invoice.dueDate), "dd/MM/yyyy")}
          </p>
        </div>
      </div>

      <div className="mb-10">
        <div className="border rounded-lg p-4 bg-gray-50">
          <h3 className="font-semibold text-gray-800 mb-2">Cliente:</h3>
          <p className="text-lg font-bold">{invoice.customer.name}</p>
          <p className="text-sm">{invoice.customer.taxId || invoice.customer.id_otro?.id}</p>
          {invoice.customer.email && <p className="text-sm">{invoice.customer.email}</p>}
        </div>
      </div>
      
      <table className="w-full text-left mb-10">
        <thead className="bg-gray-800 text-white">
          <tr>
            <th className="p-3">Descripción</th>
            <th className="p-3 text-right">Cantidad</th>
            <th className="p-3 text-right">Precio Unit.</th>
            <th className="p-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map((line, index) => (
            <tr key={index} className="border-b">
              <td className="p-3">{line.description}</td>
              <td className="p-3 text-right">{line.quantity}</td>
              <td className="p-3 text-right">{line.unitPrice.toFixed(2)} €</td>
              <td className="p-3 text-right">{(line.quantity * line.unitPrice).toFixed(2)} €</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="grid grid-cols-2 gap-8">
        <div className="space-y-4">
             {invoice.qrCodeContent && (
                <div className="flex flex-col items-center">
                    <Image
                        src={invoice.qrCodeContent}
                        alt="Verifactu QR Code"
                        width={120}
                        height={120}
                    />
                     <p className="text-xs text-gray-600 mt-2 text-center max-w-[200px]">Factura verificable en la sede electrónica de la AEAT.</p>
                </div>
             )}
        </div>
        <div className="text-right">
          <div className="space-y-2">
            <p className="flex justify-between">
              <span className="font-semibold">Subtotal:</span>
              <span>{subtotal.toFixed(2)} €</span>
            </p>
            <p className="flex justify-between">
              <span className="font-semibold">Impuestos ({ (invoice.lines[0]?.taxRate || 0) * 100}%):</span>
              <span>{totalTax.toFixed(2)} €</span>
            </p>
            <hr className="my-2" />
            <p className="flex justify-between text-2xl font-bold">
              <span>TOTAL:</span>
              <span>{totalAmount.toFixed(2)} €</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
