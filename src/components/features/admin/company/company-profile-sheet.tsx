'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Loader2, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { createCompany } from "@/actions/company.actions";
import { useAuth } from "@/hooks/use-auth";
import { useTranslations } from "next-intl";

const companySchema = z.object({
    name: z.string().min(2, "Name is required"),
    taxId: z.string().min(5, "Tax ID is required"),
    address: z.string().min(5, "Address is required"),
    city: z.string().min(2, "City is required"),
    postalCode: z.string().min(4, "Postal Code is required"),
    country: z.string().min(2, "Country is required"),
    email: z.string().email("Invalid email"),
    phone: z.string().min(9, "Phone is required"),
    verifactiHacienda: z.enum(['BIZKAIA', 'GIPUZKOA', 'ARABA', 'ESPANA']),
});

type CompanyFormValues = z.infer<typeof companySchema>;

export function CompanyProfileSheet() {
    const t = useTranslations('Admin.Billing');
    const [open, setOpen] = useState(false);
    const { user } = useAuth();
    const { toast } = useToast();

    const form = useForm<CompanyFormValues>({
        resolver: zodResolver(companySchema),
        defaultValues: {
            name: "",
            taxId: "",
            address: "",
            city: "",
            postalCode: "",
            country: "Spain",
            email: "",
            phone: "",
            verifactiHacienda: "BIZKAIA",
        },
    });

    async function onSubmit(data: CompanyFormValues) {
        if (!user) {
            toast({ variant: "destructive", title: t('Toasts.error'), description: "You must be logged in." });
            return;
        }

        try {
            await createCompany({
                ...data,
                ownerId: user.uid,
            });
            toast({
                title: t('CompanySheet.created'),
                description: t('CompanySheet.createdDesc'),
            });
            setOpen(false);
            form.reset();
        } catch (error) {
            console.error("Error creating company:", error);
            toast({
                variant: "destructive",
                title: t('Toasts.error'),
                description: "Error creating company",
            });
        }
    }

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    {t('newCompany')}
                </Button>
            </SheetTrigger>
            <SheetContent className="overflow-y-auto max-h-screen">
                <SheetHeader>
                    <SheetTitle>{t('CompanySheet.title')}</SheetTitle>
                    <SheetDescription>
                        {t('CompanySheet.description')}
                    </SheetDescription>
                </SheetHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-6">

                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t('CompanySheet.name')}</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="My Transport S.L." />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="taxId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t('CompanySheet.taxId')}</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="B12345678" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('CompanySheet.email')}</FormLabel>
                                        <FormControl>
                                            <Input {...field} type="email" placeholder="admin@company.com" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('CompanySheet.phone')}</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="+34 600 000 000" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="address"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t('CompanySheet.address')}</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="Calle Principal 123" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-3 gap-4">
                            <FormField
                                control={form.control}
                                name="city"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('CompanySheet.city')}</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="Bilbao" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="postalCode"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('CompanySheet.postalCode')}</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="48001" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="country"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('CompanySheet.country')}</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="Spain" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="pt-4 border-t">
                            <h3 className="text-sm font-medium mb-4">{t('CompanySheet.verifactiConfig')}</h3>
                            <FormField
                                control={form.control}
                                name="verifactiHacienda"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('CompanySheet.hacienda')}</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select Hacienda" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="BIZKAIA">Bizkaia (TicketBai)</SelectItem>
                                                <SelectItem value="GIPUZKOA">Gipuzkoa (TicketBai)</SelectItem>
                                                <SelectItem value="ARABA">Araba (TicketBai)</SelectItem>
                                                <SelectItem value="ESPANA">España (Veri*Factu)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <SheetFooter>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                {t('CompanySheet.save')}
                            </Button>
                        </SheetFooter>
                    </form>
                </Form>
            </SheetContent>
        </Sheet>
    );
}
