'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { createBus } from '@/actions/bus/create';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface BusSheetProps {
    bus?: any; // If provided, edit mode
    trigger?: React.ReactNode;
}

export function BusSheet({ bus, trigger }: BusSheetProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();
    const t = useTranslations('Admin.Fleet.BusSheet');

    const [formData, setFormData] = useState({
        plate: bus?.plate || '',
        model: bus?.model || '',
        capacity: bus?.capacity || 55,
        status: bus?.status || 'Active',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleStatusChange = (value: string) => {
        setFormData({ ...formData, status: value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const result = await createBus({
                id: bus?.id,
                ...formData,
                capacity: Number(formData.capacity),
                status: formData.status as any,
            });

            if (result.success) {
                toast({ title: bus ? t('updated') : t('created'), description: t('saved') });
                setOpen(false);
                if (!bus) {
                    setFormData({ plate: '', model: '', capacity: 55, status: 'Active' });
                }
            } else {
                toast({ variant: "destructive", title: "Error", description: result.error });
            }
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Error", description: t('error') });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                {trigger || (
                    <Button>
                        <Plus className="mr-2 h-4 w-4" /> {t('title')}
                    </Button>
                )}
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>{bus ? t('editTitle') : t('title')}</SheetTitle>
                    <SheetDescription>
                        {bus ? t('editDescription') : t('description')}
                    </SheetDescription>
                </SheetHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="plate">{t('plate')}</Label>
                        <Input
                            id="plate"
                            name="plate"
                            value={formData.plate}
                            onChange={handleChange}
                            required
                            placeholder={t('platePlaceholder')}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="model">{t('model')}</Label>
                        <Input
                            id="model"
                            name="model"
                            value={formData.model}
                            onChange={handleChange}
                            required
                            placeholder={t('modelPlaceholder')}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="capacity">{t('capacity')}</Label>
                        <Input
                            id="capacity"
                            name="capacity"
                            type="number"
                            value={formData.capacity}
                            onChange={handleChange}
                            required
                            min={1}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="status">{t('status')}</Label>
                        <Select value={formData.status} onValueChange={handleStatusChange}>
                            <SelectTrigger>
                                <SelectValue placeholder={t('statusPlaceholder')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Active">Active</SelectItem>
                                <SelectItem value="Maintenance">Maintenance</SelectItem>
                                <SelectItem value="Inactive">Inactive</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <SheetFooter>
                        <Button type="submit" disabled={loading}>
                            {loading ? t('submitting') : t('submit')}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
