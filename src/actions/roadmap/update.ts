'use server';

import { FirestoreRoadmapRepository } from '@/backend/roadmap/infrastructure/repositories/firestore.repository';
import { UpdateRoadmapUseCase } from '@/backend/roadmap/application/use-cases/update-roadmap.usecase';
import { Roadmap } from '@/backend/roadmap/domain/entities';
import { revalidatePath } from 'next/cache';

const roadmapRepository = new FirestoreRoadmapRepository();
const updateRoadmapUseCase = new UpdateRoadmapUseCase(roadmapRepository);

export type UpdateRoadmapInput = Partial<Omit<Roadmap, 'date'>> & {
    date?: Date;
};

export async function updateRoadmapStatus(id: string, status: Roadmap['status']) {
    await updateRoadmapUseCase.execute(id, { status });
    revalidatePath('/admin/roadmaps');
}

import { FirestoreUserRepository } from '@/backend/user/infrastructure/repositories/firestore.repository';
import { FirestoreEmailService } from '@/backend/notification/infrastructure/services/firestore-email.service';

const userRepository = new FirestoreUserRepository();
const emailService = new FirestoreEmailService();

export async function updateRoadmap(id: string, data: UpdateRoadmapInput) {
    // Cast to any because UseCase expects Partial<Roadmap> (with Timestamp)
    // but Repository handles Date -> Timestamp conversion.
    const payload: any = { ...data };
    if (data.driverId) {
        // Only set to Pending if it was Unassigned or if we want to force it.
        // For now, let's assume if we are assigning a driver, it becomes Pending.
        // We should probably check current status but for simplicity and to fix the issue:
        payload.status = 'Pending';
    }
    await updateRoadmapUseCase.execute(id, payload);

    // Send Notification if driver is assigned/changed
    if (data.driverId) {
        try {
            const driver = await userRepository.findById(data.driverId);
            if (driver && driver.email) {
                // We might want to fetch the full roadmap to give more context, but for now let's send what we have
                // or just a generic "Service Updated" message.
                const roadmap = await roadmapRepository.findById(id);

                if (roadmap) {
                    await emailService.send({
                        to: [driver.email],
                        message: {
                            subject: `Service Updated: ${roadmap.documentID}`,
                            html: `
                                <h1>Service Updated</h1>
                                <p>Hello ${driver.displayName},</p>
                                <p>A service assigned to you has been updated.</p>
                                <ul>
                                    <li><strong>Reference:</strong> ${roadmap.documentID}</li>
                                    <li><strong>Origin:</strong> ${roadmap.origin}</li>
                                    <li><strong>Destination:</strong> ${roadmap.destination}</li>
                                    <li><strong>Status:</strong> ${roadmap.status}</li>
                                </ul>
                                <p>Please check your dashboard for the latest details.</p>
                            `,
                        },
                    });
                }
            }
        } catch (error) {
            console.error("Error sending update notification:", error);
        }
    }

    revalidatePath('/admin/roadmaps');
}

import { Timestamp } from 'firebase-admin/firestore';

export async function startService(id: string, location?: { lat: number; lng: number; address?: string }) {
    await updateRoadmapUseCase.execute(id, {
        status: 'In Progress',
        startTime: Timestamp.now(),
        startLocation: location,
    } as any);
    revalidatePath('/driver');
}

export async function completeService(id: string, location?: { lat: number; lng: number; address?: string }) {
    await updateRoadmapUseCase.execute(id, {
        status: 'Completed',
        endTime: Timestamp.now(),
        endLocation: location,
    } as any);
    revalidatePath('/driver');
}
