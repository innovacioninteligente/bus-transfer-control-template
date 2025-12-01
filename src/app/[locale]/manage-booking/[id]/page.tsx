import Header from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, MapPin, Calendar, Users, Car } from "lucide-react";

export default async function BookingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    // Mock data - in real app fetch by ID
    const booking = {
        id: id,
        status: 'Confirmed',
        date: 'October 25, 2023',
        time: '10:30 AM',
        origin: 'Palma de Mallorca Airport (PMI)',
        destination: 'Hotel Illa d\'Or, Port de Pollença',
        passengers: 4,
        vehicle: 'Mercedes-Benz V-Class',
        price: '85.00€',
        paymentStatus: 'Paid',
    };

    return (
        <div className="flex flex-col min-h-screen w-full bg-zinc-50">
            <Header />
            <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-bold">Booking {booking.id}</h1>
                        <Badge className="bg-green-600 hover:bg-green-700">{booking.status}</Badge>
                    </div>

                    <Card>
                        <CardHeader className="border-b bg-gray-50/50">
                            <CardTitle className="text-lg">Trip Details</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                                        <Calendar className="w-4 h-4" /> Date & Time
                                    </div>
                                    <div className="font-medium">{booking.date} at {booking.time}</div>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                                        <Car className="w-4 h-4" /> Vehicle
                                    </div>
                                    <div className="font-medium">{booking.vehicle}</div>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                                        <Users className="w-4 h-4" /> Passengers
                                    </div>
                                    <div className="font-medium">{booking.passengers} People</div>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                                        <MapPin className="w-4 h-4" /> Route
                                    </div>
                                    <div className="font-medium text-sm">
                                        <span className="text-green-600">●</span> {booking.origin}
                                        <br />
                                        <span className="text-red-600 ml-[1px]">●</span> {booking.destination}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="border-b bg-gray-50/50">
                            <CardTitle className="text-lg">Payment</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 flex justify-between items-center">
                            <div>
                                <div className="text-sm text-muted-foreground">Total Paid</div>
                                <div className="text-2xl font-bold">{booking.price}</div>
                            </div>
                            <Button variant="outline">
                                <Download className="mr-2 h-4 w-4" /> Download Voucher
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
