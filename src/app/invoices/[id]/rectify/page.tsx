import Header from "@/components/layout/header";
import { FirestoreInvoiceRepository } from "@/backend/invoice/infrastructure/repositories/firestore.repository";
import { RectifyInvoiceForm } from "./_components/rectify-invoice-form";
import type { Invoice } from "@/backend/invoice/domain/entities";

// Helper type for serialized invoice props
type SerializedInvoice = Omit<Invoice, 'issueDate' | 'dueDate' | 'issuer' | 'customer'> & {
  issueDate: string;
  dueDate: string;
  issuer: NonNullable<Invoice['issuer']>;
  customer: NonNullable<Invoice['customer']>;
};


async function getInvoice(id: string): Promise<SerializedInvoice | null> {
  if (!id) return null;
  const repo = new FirestoreInvoiceRepository();
  
  const invoice = await repo.findInvoiceById(id);
  if (!invoice) {
    return null;
  }
  
  // The repository already populates issuer and customer. We just need to ensure they are not null.
  if (!invoice.issuer || !invoice.customer) {
    console.error("Invoice is missing required issuer or customer data.");
    return null;
  }

  // We need to serialize the invoice object to pass it to a client component,
  // ensuring Timestamps are converted to ISO strings.
  const plainInvoice = JSON.parse(JSON.stringify(invoice));
  
  return {
      ...plainInvoice,
      issueDate: invoice.issueDate.toDate().toISOString(),
      dueDate: invoice.dueDate.toDate().toISOString(),
      issuer: invoice.issuer,
      customer: invoice.customer,
  };
}


export default async function RectifyInvoicePage({ params }: { params: { id: string } }) {
  const originalInvoice = await getInvoice(params.id);

  if (!originalInvoice) {
      return (
          <div className="flex flex-col items-center min-h-screen w-full">
              <Header />
              <main className="w-full max-w-4xl px-4 py-8 text-center">
                  <h1 className="text-2xl font-bold text-destructive">Invoice not found</h1>
                  <p className="text-muted-foreground mt-2">Could not load the invoice to rectify.</p>
              </main>
          </div>
      )
  }

  return (
    <div className="flex flex-col items-center min-h-screen w-full">
      <Header />
      <main className="w-full max-w-4xl px-4 py-8">
        <RectifyInvoiceForm originalInvoice={originalInvoice} />
      </main>
    </div>
  );
}
