'use server';

import { FirestoreInvitationRepository } from '@/backend/invitation/infrastructure/repositories/firestore.repository';
import { Invitation } from '@/backend/invitation/domain/entities';
import { verifyAdmin } from '@/lib/auth-server';
import { Timestamp } from 'firebase-admin/firestore';
import crypto from 'crypto';

import { FirestoreEmailService } from '@/backend/notification/infrastructure/services/firestore-email.service';
import { EmailMessage } from '@/backend/notification/domain/entities';

const invitationRepository = new FirestoreInvitationRepository();
const emailService = new FirestoreEmailService();

export async function createInvitation(email: string, role: 'driver' | 'admin') {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        return { success: false, error: 'Unauthorized' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = Timestamp.fromDate(new Date(Date.now() + 24 * 60 * 60 * 1000)); // 24 hours

    const invitation = new Invitation({
        email,
        role,
        token,
        status: 'pending',
        expiresAt,
        createdAt: Timestamp.now(),
    });

    try {
        await invitationRepository.save(invitation);

        // Send Email via EmailService
        const emailMessage = new EmailMessage({
            to: email,
            message: {
                subject: 'You have been invited to Bus Transfer Control',
                html: `
                    <p>You have been invited to join Bus Transfer Control as a <strong>${role}</strong>.</p>
                    <p>Click the link below to accept the invitation and set your password:</p>
                    <a href="${process.env.NEXT_PUBLIC_APP_URL}/invite/${token}">Accept Invitation</a>
                    <p>This link expires in 24 hours.</p>
                `,
            },
            categories: ['Invitation'],
        });

        await emailService.send(emailMessage);

        return { success: true };
    } catch (error) {
        console.error('Error creating invitation:', error);
        return { success: false, error: 'Failed to create invitation' };
    }
}
