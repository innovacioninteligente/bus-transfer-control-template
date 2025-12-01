'use client';

import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { CalendarIcon, Plus, Trash2, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetFooter,
} from '@/components/ui/sheet';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

import { createInvoice } from '@/actions/invoice.actions';
import { getCompanies } from '@/actions/company.actions';
import { Company } from '@/backend/company/domain/entities';
import { useAuth } from '@/hooks/use-auth';
import { useTranslations } from 'next-intl';

const formSchema = z.object({
    issuerId: z.string().min(1, "Issuer (Company) is required"),
    date: z.date(),
    type: z.enum(["F1", "F2"]),
    customerName: z.string().optional(),
    customerTaxId: z.string().optional(),
    customerAddress: z.string().optional(),
    customerEmail: z.string().optional(),
    customerPhone: z.string().optional(),
    items: z.array(z.object({
        description: z.string().min(1, "Description is required"),
        quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
        unitPrice: z.coerce.number().min(0, "Price must be positive"),
        taxRate: z.coerce.number().min(0).max(1, "Tax rate must be between 0 and 1"),
    })).min(1, "At least one item is required"),
}).refine((data) => {
    if (data.type === 'F1') {
        return !!data.customerName && !!data.customerTaxId && !!data.customerAddress;
    }
    return true;
}, {
    message: "Name, Tax ID and Address are required for F1 invoices",
    path: ["customerName"],
});

type FormValues = z.infer<typeof formSchema>;

export function CreateInvoiceSheet() {
    const t = useTranslations('Admin.Billing.CreateInvoiceSheet');
    const tToast = useTranslations('Admin.Billing.Toasts');
    const [open, setOpen] = useState(false);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [loadingData, setLoadingData] = useState(false);
    const { toast } = useToast();
    const { user } = useAuth();

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            date: new Date(),
            type: 'F1',
            customerName: '',
            customerTaxId: '',
            customerAddress: '',
            customerEmail: '',
            customerPhone: '',
            items: [{ description: '', quantity: 1, unitPrice: 0, taxRate: 0.21 }],
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "items",
    });

    useEffect(() => {
        if (open && user) {
            setLoadingData(true);
            getCompanies(user.uid)
                .then((companiesData) => {
                    setCompanies(companiesData);
                    // Set default issuer if only one exists
                    if (companiesData.length === 1) {
                        form.setValue('issuerId', companiesData[0].id!);
                    }
                })
                .catch((err) => {
                    console.error(err);
                    toast({
                        variant: "destructive",
                        title: tToast('error'),
                        description: "Could not fetch customers or companies.",
                    });
                })
                .finally(() => setLoadingData(false));
        }
    }, [open, user, form, toast, tToast]);

    async function onSubmit(data: FormValues) {
        try {
            await createInvoice(data);
            toast({
                title: t('created'),
                description: t('createdDesc'),
            });
            setOpen(false);
            form.reset();
            // Ideally refresh the list here
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: tToast('error'),
                description: error instanceof Error ? error.message : "Unknown error",
            });
        }
    }

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button>{t('title')}</Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-[45vw] overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{t('title')}</SheetTitle>
                    <SheetDescription>
                        {t('description')}
                    </SheetDescription>
                </SheetHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="issuerId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('issuer')}</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger disabled={loadingData}>
                                                    <SelectValue placeholder="Select Company" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {companies.map((company) => (
                                                    <SelectItem key={company.id} value={company.id!}>
                                                        {company.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('type')}</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select Type" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="F1">F1 (Complete)</SelectItem>
                                                <SelectItem value="F2">F2 (Simplified)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {form.watch('type') === 'F1' && (
                            <div className="space-y-4 border p-4 rounded-md">
                                <h3 className="text-sm font-medium">{t('customerDetails')}</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="customerName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{t('customerName')}</FormLabel>
                                                <FormControl>
                                                    <Input {...field} placeholder="Customer Name" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="customerTaxId"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{t('customerTaxId')}</FormLabel>
                                                <FormControl>
                                                    <Input {...field} placeholder="B12345678" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <FormField
                                    control={form.control}
                                    name="customerAddress"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('customerAddress')}</FormLabel>
                                            <FormControl>
                                                <Input {...field} placeholder="Address" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="customerEmail"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{t('customerEmail')}</FormLabel>
                                                <FormControl>
                                                    <Input {...field} type="email" placeholder="email@example.com" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="customerPhone"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{t('customerPhone')}</FormLabel>
                                                <FormControl>
                                                    <Input {...field} placeholder="Phone" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>
                        )}

                        <FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>{t('issueDate')}</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                    variant={"outline"}
                                                    className={cn(
                                                        "w-full pl-3 text-left font-normal",
                                                        !field.value && "text-muted-foreground"
                                                    )}
                                                >
                                                    {field.value ? (
                                                        format(field.value, "PPP")
                                                    ) : (
                                                        <span>Pick a date</span>
                                                    )}
                                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={field.value}
                                                onSelect={field.onChange}
                                                disabled={(date) =>
                                                    date > new Date() || date < new Date("1900-01-01")
                                                }
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-medium">{t('items')}</h3>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => append({ description: '', quantity: 1, unitPrice: 0, taxRate: 0.21 })}
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    {t('addItem')}
                                </Button>
                            </div>

                            {fields.map((field, index) => (
                                <div key={field.id} className="flex items-end gap-2 p-4 border rounded-md bg-muted/50">
                                    <div className="grid gap-4 flex-1">
                                        <FormField
                                            control={form.control}
                                            name={`items.${index}.description`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs">{t('itemDescription')}</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} placeholder="Service description" />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <div className="grid grid-cols-3 gap-2">
                                            <FormField
                                                control={form.control}
                                                name={`items.${index}.quantity`}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs">{t('qty')}</FormLabel>
                                                        <FormControl>
                                                            <Input type="number" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name={`items.${index}.unitPrice`}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs">{t('price')}</FormLabel>
                                                        <FormControl>
                                                            <Input type="number" step="0.01" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name={`items.${index}.taxRate`}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs">{t('vat')}</FormLabel>
                                                        <Select
                                                            onValueChange={(val) => field.onChange(parseFloat(val))}
                                                            defaultValue={field.value.toString()}
                                                        >
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="%" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                <SelectItem value="0.21">21%</SelectItem>
                                                                <SelectItem value="0.10">10%</SelectItem>
                                                                <SelectItem value="0.04">4%</SelectItem>
                                                                <SelectItem value="0">0%</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="text-destructive"
                                        onClick={() => remove(index)}
                                        disabled={fields.length === 1}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>

                        <SheetFooter>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                {t('submit')}
                            </Button>
                        </SheetFooter>
                    </form>
                </Form>
            </SheetContent>
        </Sheet>
    );
}
