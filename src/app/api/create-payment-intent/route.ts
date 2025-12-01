import { NextResponse } from 'next/server';
// import Stripe from 'stripe'; // Need to install stripe

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
//   apiVersion: '2023-10-16',
// });

export async function POST(req: Request) {
    try {
        const { amount } = await req.json();

        // Mocking Payment Intent creation for now as Stripe is not installed yet
        // const paymentIntent = await stripe.paymentIntents.create({
        //   amount: amount * 100, // cents
        //   currency: 'eur',
        //   automatic_payment_methods: {
        //     enabled: true,
        //   },
        // });

        // return NextResponse.json({ clientSecret: paymentIntent.client_secret });

        // Mock response
        return NextResponse.json({ clientSecret: 'pi_mock_secret_123456789' });
    } catch (error) {
        console.error('Internal Error:', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
