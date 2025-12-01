'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

// In a real implementation, this would wrap Stripe Elements
export function PaymentForm({ amount, onSuccess }: { amount: number, onSuccess: () => void }) {
    const [loading, setLoading] = useState(false);

    const handlePayment = async () => {
        setLoading(true);
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        setLoading(false);
        onSuccess();
    };

    return (
        <div className="space-y-4 border p-4 rounded-md">
            <h3 className="font-semibold">Payment Details</h3>
            <div className="bg-gray-100 p-4 rounded text-sm text-muted-foreground">
                Stripe Elements Placeholder (Card Number, Expiry, CVC)
            </div>
            <p className="text-sm font-medium">Total to pay: {amount.toFixed(2)}€</p>
            <Button onClick={handlePayment} className="w-full" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : `Pay ${amount.toFixed(2)}€`}
            </Button>
        </div>
    );
}
