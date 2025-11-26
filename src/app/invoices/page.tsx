import Header from "@/components/layout/header";
import { FirestoreInvoiceRepository } from "@/backend/invoice/infrastructure/repositories/firestore.repository";
import { InvoicesTable } from "./_components/invoices-table";
import type { Invoice } from "@/backend/invoice/domain/entities";

async function getInvoices() {
  const repo = new FirestoreInvoiceRepository();
  const invoices = await repo.findAllInvoices();
  // We need to serialize the invoice objects to pass them to a client component
  return JSON.parse(JSON.stringify(invoices)) as (Invoice & { issueDate: string, dueDate: string })[];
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
