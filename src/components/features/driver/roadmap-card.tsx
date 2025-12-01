import jsPDF from 'jspdf';
import { uploadRoadmapPDF } from '@/actions/roadmap/upload-pdf';
import { FileText, Download } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { startService, completeService } from '@/actions/roadmap/update';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, CheckCircle, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslations } from 'next-intl';

interface RoadmapCardProps {
    roadmap: {
        id: string;
        documentID: string;
        origin: string;
        destination: string;
        date: Date;
        passengers: number;
        status: string;
        client: { name: string; phone?: string };
        pdfUrl?: string;
        vehicle?: string;
    };
    driver?: {
        displayName: string;
        email: string;
        phone?: string;
        licenseNumber?: string;
    } | null;
}

export function RoadmapCard({ roadmap, driver }: RoadmapCardProps) {
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();
    const t = useTranslations('Driver.Roadmaps.Card');
    const tStatus = useTranslations('Driver.Roadmaps.Status');

    const getCurrentLocation = (): Promise<{ lat: number; lng: number } | undefined> => {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                console.warn('Geolocation is not supported by this browser.');
                resolve(undefined);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    });
                },
                (error) => {
                    console.error('Error getting location:', error);
                    resolve(undefined);
                }
            );
        });
    };

    const handleStart = async () => {
        setLoading(true);
        try {
            const location = await getCurrentLocation();
            await startService(roadmap.id, location);
            toast({ title: "Service Started", description: "Drive safe!" });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Error", description: "Failed to start service." });
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async () => {
        setLoading(true);
        try {
            const location = await getCurrentLocation();
            await completeService(roadmap.id, location);
            toast({ title: "Service Completed", description: "Great job!" });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Error", description: "Failed to complete service." });
        } finally {
            setLoading(false);
        }
    };

    const handleGeneratePDF = async () => {
        setLoading(true);
        try {
            const doc = new jsPDF();

            // --- Header ---
            doc.setFillColor(33, 33, 33); // Dark Gray
            doc.rect(0, 0, 210, 40, 'F');

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(22);
            doc.setFont("helvetica", "bold");
            doc.text('ROADMAP SERVICE REPORT', 20, 25);

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text('Bus Transfer Control', 150, 20);
            doc.text('contact@bustransfer.com', 150, 25);

            // --- Service Details ---
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text('Service Details', 20, 55);
            doc.line(20, 57, 190, 57);

            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");

            let y = 70;
            const lineHeight = 10;

            doc.text(`ID:`, 20, y); doc.text(roadmap.documentID, 60, y); y += lineHeight;
            doc.text(`Date:`, 20, y); doc.text(format(roadmap.date, 'PPpp'), 60, y); y += lineHeight;
            doc.text(`Status:`, 20, y); doc.text(roadmap.status, 60, y); y += lineHeight;
            doc.text(`Client:`, 20, y); doc.text(roadmap.client.name, 60, y); y += lineHeight;
            doc.text(`Origin:`, 20, y); doc.text(roadmap.origin, 60, y); y += lineHeight;
            doc.text(`Destination:`, 20, y); doc.text(roadmap.destination, 60, y); y += lineHeight;
            doc.text(`Passengers:`, 20, y); doc.text(String(roadmap.passengers), 60, y); y += lineHeight;

            // --- Driver & Vehicle ---
            y += 10;
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text('Driver & Vehicle', 20, y);
            doc.line(20, y + 2, 190, y + 2);

            y += 15;
            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");

            if (driver) {
                doc.text(`Driver Name:`, 20, y); doc.text(driver.displayName || 'N/A', 60, y); y += lineHeight;
                doc.text(`License:`, 20, y); doc.text(driver.licenseNumber || 'N/A', 60, y); y += lineHeight;
                doc.text(`Phone:`, 20, y); doc.text(driver.phone || 'N/A', 60, y); y += lineHeight;
            } else {
                doc.text('Driver info not available', 20, y); y += lineHeight;
            }

            doc.text(`Vehicle:`, 20, y); doc.text(roadmap.vehicle || 'Unassigned', 60, y); y += lineHeight;

            // --- Footer ---
            doc.setFontSize(9);
            doc.setTextColor(100, 100, 100);
            doc.text(`Generated on ${new Date().toLocaleString()}`, 20, 280);
            doc.text('Page 1 of 1', 180, 280);

            // Get Base64
            const pdfBase64 = doc.output('datauristring').split(',')[1];

            // Upload
            const result = await uploadRoadmapPDF(roadmap.id, pdfBase64);

            if (result.success) {
                toast({ title: "PDF Generated", description: "Roadmap PDF is ready." });
            } else {
                toast({ variant: "destructive", title: "Error", description: "Failed to upload PDF." });
            }
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Error", description: "Failed to generate PDF." });
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'In Progress': return 'default'; // primary
            case 'Completed': return 'secondary'; // gray
            case 'Pending': return 'outline';
            default: return 'outline';
        }
    };

    return (
        <Card className="shadow-md border-l-4 border-l-primary">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground font-mono">{roadmap.documentID}</span>
                        <CardTitle className="text-xl font-bold">{format(roadmap.date, 'HH:mm')}</CardTitle>
                    </div>
                    <Badge variant={getStatusColor(roadmap.status) as any}>
                        {tStatus(roadmap.status.replace(' ', ''))}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="pb-4 space-y-4">
                {/* Route */}
                <div className="relative pl-4 border-l-2 border-dashed border-muted-foreground/30 space-y-4 py-1">
                    <div className="relative">
                        <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 border-primary bg-background" />
                        <div className="text-sm text-muted-foreground">Origin</div>
                        <div className="font-semibold text-base leading-tight">{roadmap.origin}</div>
                    </div>
                    <div className="relative">
                        <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-primary" />
                        <div className="text-sm text-muted-foreground">Destination</div>
                        <div className="font-semibold text-base leading-tight">{roadmap.destination}</div>
                    </div>
                </div>

                {/* Details */}
                <div className="flex items-center justify-between text-sm bg-muted/50 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{roadmap.passengers} {t('pax')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-medium truncate max-w-[150px]">{roadmap.client.name}</span>
                    </div>
                </div>
            </CardContent>

            <CardFooter className="pt-0 flex flex-col gap-2">
                {(roadmap.status === 'Pending' || roadmap.status === 'Unassigned') && (
                    <div className="w-full space-y-2">
                        <Button className="w-full h-12 text-lg" onClick={handleStart} disabled={loading}>
                            {loading ? t('starting') : (
                                <>
                                    <Play className="mr-2 h-5 w-5" /> {t('start')}
                                </>
                            )}
                        </Button>
                        {roadmap.pdfUrl ? (
                            <Button variant="outline" className="w-full" asChild>
                                <a href={roadmap.pdfUrl} target="_blank" rel="noopener noreferrer">
                                    <Download className="mr-2 h-4 w-4" /> {t('downloadPdf')}
                                </a>
                            </Button>
                        ) : (
                            <Button variant="outline" className="w-full" onClick={handleGeneratePDF} disabled={loading}>
                                {loading ? t('generating') : (
                                    <>
                                        <FileText className="mr-2 h-4 w-4" /> {t('generatePdf')}
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                )}
                {roadmap.status === 'In Progress' && (
                    <div className="w-full space-y-2">
                        <Button className="w-full h-12 text-lg" variant="default" onClick={handleComplete} disabled={loading}>
                            {loading ? t('completing') : (
                                <>
                                    <CheckCircle className="mr-2 h-5 w-5" /> {t('complete')}
                                </>
                            )}
                        </Button>

                        {roadmap.pdfUrl ? (
                            <Button variant="outline" className="w-full" asChild>
                                <a href={roadmap.pdfUrl} target="_blank" rel="noopener noreferrer">
                                    <Download className="mr-2 h-4 w-4" /> {t('downloadPdf')}
                                </a>
                            </Button>
                        ) : (
                            <Button variant="outline" className="w-full" onClick={handleGeneratePDF} disabled={loading}>
                                {loading ? t('generating') : (
                                    <>
                                        <FileText className="mr-2 h-4 w-4" /> {t('generatePdf')}
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                )}
                {roadmap.status === 'Completed' && (
                    <div className="w-full space-y-2">
                        <div className="w-full text-center text-sm text-muted-foreground flex items-center justify-center py-2">
                            <CheckCircle className="mr-2 h-4 w-4 text-green-500" /> {tStatus('Completed')}
                        </div>

                        {roadmap.pdfUrl ? (
                            <Button variant="outline" className="w-full" asChild>
                                <a href={roadmap.pdfUrl} target="_blank" rel="noopener noreferrer">
                                    <Download className="mr-2 h-4 w-4" /> {t('downloadPdf')}
                                </a>
                            </Button>
                        ) : (
                            <Button variant="outline" className="w-full" onClick={handleGeneratePDF} disabled={loading}>
                                {loading ? t('generating') : (
                                    <>
                                        <FileText className="mr-2 h-4 w-4" /> {t('generatePdf')}
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                )}
            </CardFooter>
        </Card>
    );
}
