'use server';

import { FirestoreInvitationRepository } from '@/backend/invitation/infrastructure/repositories/firestore.repository';
import { FirestoreUserRepository } from '@/backend/user/infrastructure/repositories/firestore.repository';
import { User } from '@/backend/user/domain/entities';
import { auth } from '@/lib/firebase';
import { Timestamp } from 'firebase-admin/firestore';

const invitationRepository = new FirestoreInvitationRepository();
const userRepository = new FirestoreUserRepository();

export async function registerInvitedUser(token: string, password: string, displayName: string, phone?: string) {
    try {
        // 1. Validate Invitation
        const invitation = await invitationRepository.findByToken(token);
        if (!invitation || invitation.status !== 'pending') {
            return { success: false, error: 'Invalid or expired invitation' };
        }

        if (invitation.expiresAt.toMillis() < Date.now()) {
            return { success: false, error: 'Invitation expired' };
        }

        // 2. Create Auth User
        const userRecord = await auth.createUser({
            email: invitation.email,
            password: password,
            displayName: displayName,
            phoneNumber: phone || undefined, // Optional for Auth
            emailVerified: true, // Trusted because invited via email
        });

        // 3. Set Custom Claims
        await auth.setCustomUserClaims(userRecord.uid, { role: invitation.role });

        // 4. Create User Document
        const newUser = new User({
            uid: userRecord.uid,
            email: invitation.email,
            displayName: displayName,
            role: invitation.role,
            phone: phone || undefined,
            createdAt: Timestamp.now(),
        });
        await userRepository.save(newUser);

        // 5. Mark Invitation as Used
        await invitationRepository.markAsUsed(invitation.id!);

        return { success: true };

    } catch (error: any) {
        console.error('Error registering invited user:', error);
        return { success: false, error: error.message || 'Registration failed' };
    }
}
