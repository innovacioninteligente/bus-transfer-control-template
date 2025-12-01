'use server';

import { FirestoreUserRepository } from '@/backend/user/infrastructure/repositories/firestore.repository';
import { UserRole } from '@/backend/user/domain/entities';

const userRepository = new FirestoreUserRepository();

export async function getDrivers() {
    const drivers = await userRepository.findByRole('driver');
    // Serialize dates
    return drivers.map(d => ({
        ...d,
        id: d.uid,
        createdAt: d.createdAt.toDate(),
    }));
}

export async function getUsers() {
    const users = await userRepository.findAll();
    return users.map(u => ({
        ...u,
        id: u.uid,
        createdAt: u.createdAt.toDate(),
    }));
}
