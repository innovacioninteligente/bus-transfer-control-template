import Header from "@/components/layout/header";
import { FirestoreInvoiceRepository } from "@/backend/invoice/infrastructure/repositories/firestore.repository";
import { RectifyInvoiceForm } from "./_components/rectify-invoice-form";
import type { Invoice, Issuer, Customer } from "@/backend/invoice/domain/entities";

async function getInvoice(id: string) {
  const repo = new FirestoreInvoiceRepository();
  const invoice = await repo.findInvoiceById(id);
  if (!invoice) {
    throw new Error("Invoice not found");
  }
  
  // Ensure issuer and customer data is available, as the form needs it
  const populatedInvoice = {
      ...invoice,
      issuer: invoice.issuer || await repo.findIssuerById(invoice.issuerId),
      customer: invoice.customer || (invoice.customerId ? await repo.findCustomerById(invoice.customerId) : { name: 'N/A' }),
  };

  // We need to serialize the invoice object to pass it to a client component,
  // ensuring Timestamps are converted to ISO strings.
  const plainInvoice = JSON.parse(JSON.stringify(populatedInvoice));
  plainInvoice.issueDate = populatedInvoice.issueDate.toDate().toISOString();
  plainInvoice.dueDate = populatedInvoice.dueDate.toDate().toISOString();


  return plainInvoice as (Invoice & { issueDate: string, dueDate: string });
}


export default async function RectifyInvoicePage({ params }: { params: { id: string } }) {
  const originalInvoice = await getInvoice(params.id);

  return (
    <div className="flex flex-col items-center min-h-screen w-full">
      <Header />
      <main className="w-full max-w-4xl px-4 py-8">
        <RectifyInvoiceForm originalInvoice={originalInvoice} />
      </main>
    </div>
  );
}
