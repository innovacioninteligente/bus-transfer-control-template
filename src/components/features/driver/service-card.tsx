'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, Users, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { markServiceAsCompleted } from '@/actions/driver.actions';
import { useState } from 'react';

interface ServiceCardProps {
    service: {
        id: string;
        documentID: string;
        origin: string;
        destination: string;
        date: Date;
        passengers: number;
        status: string;
        client: { name: string; phone?: string };
    };
}

export function ServiceCard({ service }: ServiceCardProps) {
    const [loading, setLoading] = useState(false);

    const handleComplete = async () => {
        setLoading(true);
        try {
            await markServiceAsCompleted(service.id);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="shadow-sm">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <CardTitle className="text-lg font-bold">{service.documentID}</CardTitle>
                    <Badge variant={service.status === 'Completed' ? 'default' : 'secondary'}>
                        {service.status}
                    </Badge>
                </div>
                <div className="flex items-center text-muted-foreground text-sm">
                    <Clock className="mr-1 h-3 w-3" />
                    {format(service.date, 'dd/MM/yyyy HH:mm')}
                </div>
            </CardHeader>
            <CardContent className="pb-2 space-y-2">
                <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-primary mt-1" />
                    <div className="text-sm">
                        <div className="font-medium">From: {service.origin}</div>
                        <div className="font-medium">To: {service.destination}</div>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{service.passengers} pax</span>
                </div>
                <div className="text-sm bg-muted p-2 rounded">
                    <span className="font-semibold">Client:</span> {service.client.name}
                    {service.client.phone && <div>Tel: <a href={`tel:${service.client.phone}`} className="text-blue-600 underline">{service.client.phone}</a></div>}
                </div>
            </CardContent>
            <CardFooter>
                {service.status === 'Pending' && (
                    <Button className="w-full" onClick={handleComplete} disabled={loading}>
                        {loading ? 'Updating...' : (
                            <>
                                <CheckCircle className="mr-2 h-4 w-4" /> Mark as Completed
                            </>
                        )}
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}
