'use server';

import { FirestoreCompanyRepository } from '@/backend/company/infrastructure/repositories/firestore.repository';
import { Company } from '@/backend/company/domain/entities';
import { getAuth } from 'firebase-admin/auth';
import { headers } from 'next/headers';

const companyRepository = new FirestoreCompanyRepository();

// Helper to get current user ID from session/token
// Note: In a real app with Next.js middleware + Firebase, we'd verify the token here.
// For this template, we'll assume the client passes the ownerId or we decode it if we had the token.
// Since we don't have a robust session wrapper yet in actions, we'll pass ownerId as argument for now,
// but ideally we should extract it from headers/cookies.

export async function createCompany(data: Omit<Company, 'id'>) {
    return await companyRepository.save(data);
}

export async function updateCompany(id: string, data: Partial<Company>) {
    const existing = await companyRepository.findById(id);
    if (!existing) throw new Error('Company not found');

    const updated = { ...existing, ...data };
    return await companyRepository.save(updated);
}

export async function getCompanies(ownerId: string) {
    return await companyRepository.findByOwnerId(ownerId);
}

export async function getCompanyById(id: string) {
    return await companyRepository.findById(id);
}

export async function getAllCompanies() {
    const { db } = await import('@/lib/firebase');
    const snapshot = await db.collection('companies').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Company));
}
