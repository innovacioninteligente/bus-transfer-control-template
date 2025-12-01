'use server';

import { FirestoreUserRepository } from '@/backend/user/infrastructure/repositories/firestore.repository';
import { revalidatePath } from 'next/cache';

const userRepository = new FirestoreUserRepository();

export async function updateProfile(uid: string, data: { displayName: string; phone?: string; licenseNumber?: string }) {
    try {
        await userRepository.update(uid, data);
        revalidatePath('/driver');
        return { success: true };
    } catch (error: any) {
        console.error('Error updating profile:', error);
        return { success: false, error: error.message };
    }
}
