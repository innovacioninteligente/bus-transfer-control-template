'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, User } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { assignDriver } from '@/actions/roadmap/assign';
import { useTranslations } from 'next-intl';

const formSchema = z.object({
    driverId: z.string().min(1, "Please select a driver"),
});

type FormValues = z.infer<typeof formSchema>;

interface Driver {
    id: string;
    name: string;
    displayName?: string;
    email: string;
}

interface AssignDriverSheetProps {
    roadmapId: string;
    isOpen: boolean;
    onClose: () => void;
    drivers: Driver[];
}

export function AssignDriverSheet({ roadmapId, isOpen, onClose, drivers }: AssignDriverSheetProps) {
    const { toast } = useToast();
    const t = useTranslations('Admin.Roadmaps.AssignDriverSheet');

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            driverId: '',
        },
    });

    async function onSubmit(data: FormValues) {
        try {
            const result = await assignDriver(roadmapId, data.driverId);

            if (result.success) {
                toast({ title: t('success'), description: t('successDesc') });
                onClose();
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error || t('error')
                });
            }
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "An unexpected error occurred.",
            });
        }
    }

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent className="sm:max-w-[425px]">
                <SheetHeader>
                    <SheetTitle>{t('title')}</SheetTitle>
                    <SheetDescription>
                        {t('description')}
                    </SheetDescription>
                </SheetHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">

                        <FormField
                            control={form.control}
                            name="driverId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t('driver')}</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder={t('driverPlaceholder')} />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {drivers.map((driver) => (
                                                <SelectItem key={driver.id} value={driver.id}>
                                                    {driver.displayName || driver.name} ({driver.email})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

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
