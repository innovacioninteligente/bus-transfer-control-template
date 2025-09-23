import Header from "@/components/layout/header";
import { InvoiceForm } from "@/components/features/invoice/invoice-form";

export default function Home() {
  return (
    <div className="flex flex-col items-center min-h-screen w-full">
      <Header />
      <main className="w-full max-w-4xl px-4 py-8">
        <InvoiceForm />
      </main>
    </div>
  );
}
