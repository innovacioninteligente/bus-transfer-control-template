'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, AlertTriangle } from 'lucide-react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetFooter,
} from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { getInvoice, rectifyInvoice } from '@/actions/invoice.actions';
import { useTranslations } from 'next-intl';

interface RectifyInvoiceFormProps {
    invoiceId: string;
    onCancel?: () => void;
    onSuccess?: () => void;
}

export function RectifyInvoiceForm({ invoiceId, onCancel, onSuccess }: RectifyInvoiceFormProps) {
    const t = useTranslations('Admin.Billing.RectifyInvoiceForm');
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [reason, setReason] = useState('');
    const [type, setType] = useState<'S' | 'I'>('S');
    const [lines, setLines] = useState<any[]>([]);

    const fetchInvoice = async () => {
        setFetching(true);
        try {
            const invoice = await getInvoice(invoiceId);
            if (invoice) {
                setLines(invoice.lines || []);
            }
        } catch (error) {
            console.error("Failed to fetch invoice", error);
            toast({
                variant: "destructive",
                title: t('error'),
                description: "Failed to load invoice details.",
            });
        } finally {
            setFetching(false);
        }
    };

    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);
        if (isOpen && lines.length === 0) {
            fetchInvoice();
        }
    };

    const handleLineChange = (index: number, field: string, value: any) => {
        const newLines = [...lines];
        newLines[index] = { ...newLines[index], [field]: value };
        setLines(newLines);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await rectifyInvoice({
                originalInvoiceId: invoiceId,
                reason,
                type,
                lines,
            });
            toast({
                title: t('success'),
            });
            setOpen(false);
            if (onSuccess) onSuccess();
            if (onCancel) onCancel();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: t('error'),
                description: "Failed to rectify invoice.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={handleOpenChange}>
            <SheetTrigger asChild>
                <Button variant="destructive" size="sm">
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    {t('title')}
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-[60vw] overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{t('title')}</SheetTitle>
                    <SheetDescription>
                        {t('description')}
                    </SheetDescription>
                </SheetHeader>

                {fetching ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6 mt-6">
                        <div className="space-y-2">
                            <Label>{t('type')}</Label>
                            <Select value={type} onValueChange={(v: 'S' | 'I') => setType(v)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="S">{t('types.S')}</SelectItem>
                                    <SelectItem value="I">{t('types.I')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="reason">{t('reason')}</Label>
                            <Textarea
                                id="reason"
                                placeholder={t('reasonPlaceholder')}
                                value={reason}
                                onChange={e => setReason(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>{t('lines')}</Label>
                            <div className="border rounded-md p-2 space-y-2">
                                {lines.map((line, index) => (
                                    <div key={index} className="grid grid-cols-12 gap-2 items-center text-sm">
                                        <div className="col-span-6">
                                            <Input
                                                value={line.description}
                                                onChange={(e) => handleLineChange(index, 'description', e.target.value)}
                                                placeholder="Description"
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <Input
                                                type="number"
                                                value={line.quantity || ''}
                                                onChange={(e) => handleLineChange(index, 'quantity', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                                                placeholder="Qty"
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <Input
                                                type="number"
                                                value={line.unitPrice || ''}
                                                onChange={(e) => handleLineChange(index, 'unitPrice', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                                                placeholder="Price"
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <Input
                                                type="number"
                                                value={line.taxRate || ''}
                                                onChange={(e) => handleLineChange(index, 'taxRate', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                                                placeholder="Tax %"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <SheetFooter>
                            <Button variant="outline" type="button" onClick={() => setOpen(false)}>{t('cancel')}</Button>
                            <Button type="submit" variant="destructive" disabled={loading}>
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : t('submit')}
                            </Button>
                        </SheetFooter>
                    </form>
                )}
            </SheetContent>
        </Sheet>
    );
}
