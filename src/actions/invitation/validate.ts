'use server';

import { FirestoreInvitationRepository } from '@/backend/invitation/infrastructure/repositories/firestore.repository';
import { Timestamp } from 'firebase-admin/firestore';

const invitationRepository = new FirestoreInvitationRepository();

export async function validateInvitation(token: string) {
    try {
        const invitation = await invitationRepository.findByToken(token);

        if (!invitation) {
            return { success: false, error: 'Invalid token' };
        }

        if (invitation.status !== 'pending') {
            return { success: false, error: 'Invitation already used or expired' };
        }

        const now = Timestamp.now();
        if (invitation.expiresAt.toMillis() < now.toMillis()) {
            return { success: false, error: 'Invitation expired' };
        }

        return {
            success: true,
            data: {
                email: invitation.email,
                role: invitation.role
            }
        };
    } catch (error) {
        console.error('Error validating invitation:', error);
        return { success: false, error: 'Validation failed' };
    }
}
