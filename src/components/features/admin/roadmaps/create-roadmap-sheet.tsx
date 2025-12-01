'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, MapPin, Truck, User } from 'lucide-react';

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
import { useAuth } from '@/hooks/use-auth';
import { useRole } from '@/hooks/use-role';

import { createRoadmap } from '@/actions/roadmap/create';
import { updateRoadmap } from '@/actions/roadmap/update';
import { Roadmap } from '@/backend/roadmap/domain/entities';
import { useTranslations } from 'next-intl';

// We will need actions to create roadmap and fetch clients/drivers/vehicles
// For now, I'll mock the fetch actions or use placeholders if they don't exist yet.

const formSchema = z.object({
    clientName: z.string().min(1, "Client Name is required"),
    clientEmail: z.string().email("Invalid email").optional().or(z.literal('')),
    clientPhone: z.string().optional(),
    origin: z.string().min(1, "Origin is required"),
    destination: z.string().min(1, "Destination is required"),
    date: z.date(),
    time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
    passengers: z.coerce.number().min(1, "At least 1 passenger"),
    vehicle: z.string().min(1, "Vehicle is required"),
    driverId: z.string().min(1, "Driver is required"),
    serviceType: z.string().min(1, "Service Type is required"),
    price: z.coerce.number().min(0, "Price must be positive"),
    paymentMethod: z.enum(['Cash', 'Credit Card', 'Transfer', 'Other']),
});

type FormValues = z.infer<typeof formSchema>;

interface RoadmapSheetProps {
    roadmap?: Roadmap | null;
    isOpen: boolean;
    onClose: () => void;
    buses?: any[];
    drivers?: any[];
}

export function RoadmapSheet({ roadmap, isOpen, onClose, buses = [], drivers = [] }: RoadmapSheetProps) {
    const { toast } = useToast();
    const { user } = useAuth();
    const { role } = useRole();
    const t = useTranslations('Admin.Roadmaps.CreateRoadmapSheet');

    console.log('RoadmapSheet drivers:', drivers);
    console.log('RoadmapSheet buses:', buses);

    const serviceTypes = ["Transfer", "Disposition", "Excursion"];

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            clientName: '',
            clientEmail: '',
            clientPhone: '',
            origin: '',
            destination: '',
            date: new Date(),
            time: "12:00",
            passengers: 1,
            vehicle: '',
            driverId: '',
            serviceType: '',
            paymentMethod: 'Transfer',
            price: 0,
        },
    });

    // Effect to pre-fill form when roadmap changes (Edit Mode)
    useEffect(() => {
        if (isOpen) {
            if (roadmap) {
                // Edit Mode
                // Handle both Date and Timestamp (from Firestore)
                let date: Date;
                const roadmapDate = roadmap.date as any;

                if (roadmapDate instanceof Date) {
                    date = roadmapDate;
                } else if (typeof roadmapDate.toDate === 'function') {
                    date = roadmapDate.toDate();
                } else {
                    // Fallback or assume string/number if applicable, but usually it's one of the above
                    date = new Date(roadmapDate);
                }

                form.reset({
                    clientName: roadmap.client.name,
                    clientEmail: roadmap.client.email || '',
                    clientPhone: roadmap.client.phone || '',
                    origin: roadmap.origin,
                    destination: roadmap.destination,
                    date: date,
                    time: format(date, 'HH:mm'),
                    passengers: roadmap.passengers,
                    vehicle: roadmap.vehicle,
                    driverId: roadmap.driverId,
                    serviceType: roadmap.serviceType,
                    paymentMethod: roadmap.paymentMethod as any,
                    price: roadmap.price,
                });
            } else {
                // Create Mode
                form.reset({
                    clientName: '',
                    clientEmail: '',
                    clientPhone: '',
                    origin: '',
                    destination: '',
                    date: new Date(),
                    time: "12:00",
                    passengers: 1,
                    vehicle: '',
                    driverId: '',
                    serviceType: '',
                    paymentMethod: 'Transfer',
                    price: 0,
                });

                // Auto-assign driver if user is a driver
                if (role === 'driver' && user?.uid) {
                    // We assume user.uid matches a driverId in the system
                    form.setValue('driverId', user.uid);
                }
            }
        }
    }, [roadmap, isOpen, form, role, user]);

    async function onSubmit(data: FormValues) {
        try {
            // Combine date and time
            const [hours, minutes] = data.time.split(':').map(Number);
            const fullDate = new Date(data.date);
            fullDate.setHours(hours, minutes);

            if (roadmap?.id) {
                // Update
                await updateRoadmap(roadmap.id, {
                    client: {
                        name: data.clientName,
                        email: data.clientEmail || '',
                        phone: data.clientPhone || '',
                    },
                    origin: data.origin,
                    destination: data.destination,
                    date: fullDate,
                    passengers: data.passengers,
                    vehicle: data.vehicle,
                    driverId: data.driverId,
                    serviceType: data.serviceType,
                    contractedService: data.serviceType,
                    price: data.price,
                    paymentMethod: data.paymentMethod,
                } as any);
                toast({ title: t('updated'), description: t('updatedDesc') });
            } else {
                // Create
                const payload = {
                    documentID: `R-${Date.now()}`,
                    client: {
                        name: data.clientName,
                        email: data.clientEmail || '',
                        phone: data.clientPhone || '',
                    },
                    origin: data.origin,
                    destination: data.destination,
                    date: fullDate,
                    passengers: data.passengers,
                    vehicle: data.vehicle,
                    driverId: data.driverId,
                    serviceType: data.serviceType,
                    contractedService: data.serviceType,
                    price: data.price,
                    paymentMethod: data.paymentMethod,
                    notes: '',
                };
                await createRoadmap(payload);
                toast({ title: t('created'), description: t('createdDesc') });
            }

            onClose();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: t('error'),
            });
        }
    }

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent className="w-full sm:max-w-[45vw] overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{roadmap ? t('editTitle') : t('title')}</SheetTitle>
                    <SheetDescription>
                        {roadmap ? t('editDescription', { id: roadmap.documentID }) : t('description')}
                    </SheetDescription>
                </SheetHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-6">

                        <div className="space-y-4 border rounded-md p-4 bg-muted/20">
                            <h3 className="text-sm font-medium flex items-center gap-2">
                                <User className="h-4 w-4" /> {t('clientDetails')}
                            </h3>
                            <FormField
                                control={form.control}
                                name="clientName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('clientName')}</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder={t('clientNamePlaceholder')} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="clientEmail"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('email')}</FormLabel>
                                            <FormControl>
                                                <Input {...field} type="email" placeholder={t('emailPlaceholder')} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="clientPhone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('phone')}</FormLabel>
                                            <FormControl>
                                                <Input {...field} placeholder={t('phonePlaceholder')} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <div className="space-y-4 border rounded-md p-4 bg-muted/20">
                            <h3 className="text-sm font-medium flex items-center gap-2">
                                <MapPin className="h-4 w-4" /> {t('routeDetails')}
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="origin"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('origin')}</FormLabel>
                                            <FormControl>
                                                <Input {...field} placeholder={t('originPlaceholder')} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="destination"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('destination')}</FormLabel>
                                            <FormControl>
                                                <Input {...field} placeholder={t('destinationPlaceholder')} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="date"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                            <FormLabel>{t('date')}</FormLabel>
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
                                                                <span>{t('pickDate')}</span>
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
                                                            date < new Date("1900-01-01")
                                                        }
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="time"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('time')}</FormLabel>
                                            <FormControl>
                                                <Input {...field} type="time" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <div className="space-y-4 border rounded-md p-4 bg-muted/20">
                            <h3 className="text-sm font-medium flex items-center gap-2">
                                <Truck className="h-4 w-4" /> {t('serviceDetails')}
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="serviceType"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('serviceType')}</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={t('serviceTypePlaceholder')} />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {serviceTypes.map(type => (
                                                        <SelectItem key={type} value={type}>{type}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="passengers"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('passengers')}</FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="vehicle"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('vehicle')}</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={t('vehiclePlaceholder')} />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {buses.filter(v => v.id).map((v, index) => (
                                                        <SelectItem key={`${v.id}_${index}`} value={`${v.model} - ${v.plate}`}>
                                                            <span>{v.model} - {v.plate} ({v.capacity} pax)</span>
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
                                    name="driverId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('driver')}</FormLabel>
                                            <Select
                                                onValueChange={field.onChange}
                                                value={field.value}
                                            // Disable if user is driver (optional, maybe they want to reassign?)
                                            // For now let's keep it enabled but pre-filled.
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={t('driverPlaceholder')} />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {drivers.filter(d => d.id).map((d, index) => (
                                                        <SelectItem key={`${d.id}_${index}`} value={d.id}>
                                                            <span>{d.displayName || d.name || 'Unknown Driver'} ({d.email})</span>
                                                        </SelectItem>
                                                    ))}
                                                    {/* If current user is driver and not in list, add them temporarily */}
                                                    {role === 'driver' && user?.uid && !drivers.find(d => d.id === user.uid) && (
                                                        <SelectItem key="me-option" value={user.uid}>
                                                            <span>Me ({user.email})</span>
                                                        </SelectItem>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="price"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('price')}</FormLabel>
                                            <FormControl>
                                                <Input type="number" step="0.01" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="paymentMethod"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('paymentMethod')}</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={t('paymentMethodPlaceholder')} />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Cash">Cash</SelectItem>
                                                    <SelectItem value="Credit Card">Credit Card</SelectItem>
                                                    <SelectItem value="Transfer">Transfer</SelectItem>
                                                    <SelectItem value="Other">Other</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <SheetFooter>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                {roadmap ? t('save') : t('submit')}
                            </Button>
                        </SheetFooter>
                    </form>
                </Form>
            </SheetContent>
        </Sheet>
    );
}
