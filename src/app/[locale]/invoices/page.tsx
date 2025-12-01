import Header from "@/components/layout/header";
import { FirestoreInvoiceRepository } from "@/backend/invoice/infrastructure/repositories/firestore.repository";
import { InvoicesTable } from "./_components/invoices-table";
import type { Invoice, Issuer, Customer } from "@/backend/invoice/domain/entities";

// We need to fetch related issuer and customer data for the PDF template
async function getInvoices() {
  const repo = new FirestoreInvoiceRepository();
  const invoices = await repo.findAllInvoices();

  const populatedInvoices = await Promise.all(invoices.map(async (invoice) => {
    const issuer = await repo.findIssuerById(invoice.issuerId);
    const customer = invoice.customerId ? await repo.findCustomerById(invoice.customerId) : null;
    
    // Convert Timestamps to ISO strings for serialization
    const plainInvoice = JSON.parse(JSON.stringify(invoice));

    return {
      ...plainInvoice,
      issueDate: invoice.issueDate.toDate().toISOString(),
      dueDate: invoice.dueDate.toDate().toISOString(),
      issuer: issuer || { name: 'Unknown', taxId: 'Unknown', address: 'Unknown' },
      customer: customer || { name: 'N/A' },
    };
  }));

  // The data is already serialized correctly, no need for another JSON cycle
  return populatedInvoices as (Invoice & { issueDate: string, dueDate: string })[];
}

export default async function InvoicesPage() {
  const invoices = await getInvoices();

  return (
    <div className="flex flex-col items-center min-h-screen w-full">
      <Header />
      <main className="w-full max-w-7xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary">Invoices</h1>
          <p className="text-lg text-muted-foreground mt-2">
            Browse and manage all your invoices.
          </p>
        </div>
        <InvoicesTable invoices={invoices} />
      </main>
    </div>
  );
}
