'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PaymentForm } from './payment-form';
import { useTranslations } from 'next-intl';

export function BookingForm() {
    const t = useTranslations('Book.Form');
    const [step, setStep] = useState(1);
    const [date, setDate] = useState<Date>();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setLoading(false);
        setStep(2); // Move to payment or confirmation
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 && (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="origin">{t('step1.pickup')}</Label>
                            <Input id="origin" placeholder={t('step1.pickupPlaceholder')} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="destination">{t('step1.dropoff')}</Label>
                            <Input id="destination" placeholder={t('step1.dropoffPlaceholder')} required />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2 flex flex-col">
                            <Label>{t('step1.date')}</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date ? format(date, "PPP") : <span>{t('step1.pickDate')}</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={date}
                                        onSelect={setDate}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="time">{t('step1.time')}</Label>
                            <Input id="time" type="time" required />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="passengers">{t('step1.passengers')}</Label>
                            <Select>
                                <SelectTrigger>
                                    <SelectValue placeholder={t('step1.selectPassengers')} />
                                </SelectTrigger>
                                <SelectContent>
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                                        <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="vehicle">{t('step1.vehicle')}</Label>
                            <Select>
                                <SelectTrigger>
                                    <SelectValue placeholder={t('step1.selectVehicle')} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="standard">{t('step1.vehicles.standard')}</SelectItem>
                                    <SelectItem value="minivan">{t('step1.vehicles.minivan')}</SelectItem>
                                    <SelectItem value="minibus">{t('step1.vehicles.minibus')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold" disabled={loading}>
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : t('step1.submit')}
                    </Button>
                </div>
            )}

            {step === 2 && (
                <div className="text-center space-y-4 py-8">
                    <h3 className="text-xl font-semibold text-green-600">{t('step2.title')}</h3>
                    <p className="text-2xl font-bold">85.00€</p>
                    <p className="text-muted-foreground">
                        {t('step2.subtitle', { origin: 'Palma Airport', destination: 'Alcudia' })}
                    </p>

                    <div className="max-w-md mx-auto text-left mt-6">
                        <PaymentForm
                            amount={85.00}
                            onSuccess={() => setStep(3)}
                        />
                    </div>

                    <div className="flex gap-4 justify-center pt-4">
                        <Button variant="outline" onClick={() => setStep(1)}>{t('step2.editDetails')}</Button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="text-center space-y-6 py-12">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-green-700">{t('step3.title')}</h2>
                    <p className="text-muted-foreground">
                        {t('step3.subtitle')}
                    </p>
                    <Button asChild className="mt-4">
                        <a href="/">{t('step3.returnHome')}</a>
                    </Button>
                </div>
            )}
        </form>
    );
}
