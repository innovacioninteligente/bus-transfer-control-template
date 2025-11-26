import Header from "@/components/layout/header";
import { FirestoreInvoiceRepository } from "@/backend/invoice/infrastructure/repositories/firestore.repository";
import { RectifyInvoiceForm } from "./_components/rectify-invoice-form";
import type { Invoice } from "@/backend/invoice/domain/entities";

async function getInvoice(id: string) {
  const repo = new FirestoreInvoiceRepository();
  const invoice = await repo.findInvoiceById(id);
  if (!invoice) {
    throw new Error("Invoice not found");
  }
  // We need to serialize the invoice object to pass it to a client component
  return JSON.parse(JSON.stringify(invoice)) as (Invoice & { issueDate: string, dueDate: string });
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
