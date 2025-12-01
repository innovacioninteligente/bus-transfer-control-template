'use client';

import { useState, useEffect } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Download, QrCode, AlertTriangle, XCircle, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getInvoices, cancelInvoice, checkInvoiceStatus } from "@/actions/invoice.actions";
import { RectifyInvoiceForm } from "./rectify-invoice-form";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useTranslations } from "next-intl";

interface Invoice {
    id: string;
    invoiceNumber: string;
    customerName: string;
    amount: number;
    status: string;
    verifactuStatus: string;
    date: string;
    pdfUrl?: string;
    qrUrl?: string;
}

export function InvoiceList() {
    const t = useTranslations('Admin.Billing');
    const { toast } = useToast();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [rectifyingId, setRectifyingId] = useState<string | null>(null);
    const [loadingId, setLoadingId] = useState<string | null>(null);

    useEffect(() => {
        loadInvoices();
    }, []);

    async function loadInvoices() {
        try {
            const data = await getInvoices();
            setInvoices(data);
        } catch (error) {
            console.error("Failed to load invoices", error);
        } finally {
            setLoading(false);
        }
    }

    const handleDownloadPDF = async (invoice: Invoice) => {
        if (invoice.pdfUrl) {
            window.open(invoice.pdfUrl, '_blank');
        } else {
            toast({
                title: t('Toasts.downloading'),
            });
            // Simulate check or wait
            toast({
                variant: "destructive",
                title: t('Toasts.error'),
                description: t('Toasts.failedPdf'),
            });
        }
    };

    const handleViewQR = (invoice: Invoice) => {
        if (invoice.qrUrl) {
            window.open(invoice.qrUrl, '_blank');
        } else {
            toast({
                variant: "destructive",
                title: t('Toasts.error'),
                description: t('Toasts.failedQr'),
            });
        }
    };

    const handleCancelInvoice = async (invoice: Invoice) => {
        if (!confirm(t('InvoiceList.confirmCancel'))) return;

        try {
            await cancelInvoice({ invoiceId: invoice.id, reason: "Cancellation requested by user" });
            toast({
                title: t('Toasts.statusUpdated'),
                description: t('Toasts.cancelSuccess'),
            });
            loadInvoices();
        } catch (error) {
            toast({
                variant: "destructive",
                title: t('Toasts.error'),
                description: "Failed to cancel invoice.",
            });
        }
    };

    const handleCheckStatus = async (invoice: Invoice) => {
        setLoadingId(invoice.id);
        try {
            const result = await checkInvoiceStatus(invoice.id);
            toast({
                title: t('Toasts.statusUpdated'),
                description: `${t('Toasts.newStatus')} ${result.status}`,
            });
            loadInvoices();
        } catch (error) {
            toast({
                variant: "destructive",
                title: t('Toasts.error'),
                description: "Failed to check status.",
            });
        } finally {
            setLoadingId(null);
        }
    };

    if (loading) return <div>{t('Table.loading')}</div>;

    return (
        <>
            <div className="rounded-md border overflow-x-auto w-full max-w-[calc(100vw-2rem)] md:max-w-full">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t('Table.invoiceNumber')}</TableHead>
                            <TableHead>{t('Table.customer')}</TableHead>
                            <TableHead>{t('Table.date')}</TableHead>
                            <TableHead>{t('Table.amount')}</TableHead>
                            <TableHead>{t('Table.status')}</TableHead>
                            <TableHead>{t('Table.verifactu')}</TableHead>
                            <TableHead className="text-right">{t('Table.actions')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {invoices.map((invoice) => (
                            <TableRow key={invoice.id}>
                                <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                                <TableCell>{invoice.customerName}</TableCell>
                                <TableCell>{invoice.date}</TableCell>
                                <TableCell>{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(invoice.amount)}</TableCell>
                                <TableCell>
                                    <Badge variant={invoice.status === 'paid' ? 'default' : 'secondary'}>
                                        {invoice.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <Badge variant={
                                            invoice.verifactuStatus === 'ACCEPTED' ? 'default' :
                                                invoice.verifactuStatus === 'REJECTED' ? 'destructive' : 'outline'
                                        } className={invoice.verifactuStatus === 'ACCEPTED' ? 'bg-green-600 hover:bg-green-700' : ''}>
                                            {invoice.verifactuStatus}
                                        </Badge>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => handleCheckStatus(invoice)}
                                            disabled={loadingId === invoice.id}
                                            title={t('Table.checkStatus')}
                                        >
                                            <RefreshCw className={`h-3 w-3 ${loadingId === invoice.id ? 'animate-spin' : ''}`} />
                                        </Button>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>{t('Table.actions')}</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={() => handleDownloadPDF(invoice)}>
                                                <Download className="mr-2 h-4 w-4" /> {t('Table.downloadPdf')}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleViewQR(invoice)}>
                                                <QrCode className="mr-2 h-4 w-4" /> {t('Table.viewQr')}
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => setRectifyingId(invoice.id)} className="text-orange-600">
                                                <AlertTriangle className="mr-2 h-4 w-4" /> {t('Table.rectify')}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleCancelInvoice(invoice)} className="text-red-600">
                                                <XCircle className="mr-2 h-4 w-4" /> {t('Table.cancel')}
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={!!rectifyingId} onOpenChange={(open) => !open && setRectifyingId(null)}>
                <DialogContent className="max-w-3xl">
                    {rectifyingId && (
                        <RectifyInvoiceForm
                            invoiceId={rectifyingId}
                            onSuccess={() => {
                                setRectifyingId(null);
                                loadInvoices();
                            }}
                            onCancel={() => setRectifyingId(null)}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
