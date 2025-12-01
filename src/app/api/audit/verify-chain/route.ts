import { NextResponse } from 'next/server';
import { FirestoreInvoiceRepository } from '@/backend/invoice/infrastructure/repositories/firestore.repository';
import { VerifyHashChainUseCase } from '@/backend/invoice/application/use-cases/verify-hash-chain.usecase';

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const issuerId = searchParams.get('issuerId');

    if (!issuerId) {
        return NextResponse.json({ success: false, error: 'Issuer ID is required' }, { status: 400 });
    }

    try {
        const invoiceRepository = new FirestoreInvoiceRepository();
        const verifyUseCase = new VerifyHashChainUseCase(invoiceRepository);

        const result = await verifyUseCase.execute(issuerId);

        return NextResponse.json({
            success: true,
            ...result
        });
    } catch (error) {
        console.error('Error verifying hash chain:', error);
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
    }
}
