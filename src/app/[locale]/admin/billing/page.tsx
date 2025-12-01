import { CreateInvoiceSheet } from '@/components/features/admin/invoices/create-invoice-sheet';
import { CompanyProfileSheet } from "@/components/features/admin/company/company-profile-sheet";
import { InvoiceList } from "@/components/features/admin/billing/invoice-list";
import { useTranslations } from "next-intl";

export default function BillingPage() {
    const t = useTranslations('Admin.Billing');

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
                    <p className="text-muted-foreground">
                        {t('subtitle')}
                    </p>
                </div>
                <div className="flex w-full sm:w-auto gap-2">
                    <CompanyProfileSheet />
                    <CreateInvoiceSheet />
                </div>
            </div>

            <InvoiceList />
        </div>
    );
}
