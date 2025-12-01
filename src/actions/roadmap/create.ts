'use server';

import { FirestoreRoadmapRepository } from '@/backend/roadmap/infrastructure/repositories/firestore.repository';
import { CreateRoadmapUseCase } from '@/backend/roadmap/application/use-cases/create-roadmap.usecase';
import { UpdateRoadmapUseCase } from '@/backend/roadmap/application/use-cases/update-roadmap.usecase';
import { Roadmap } from '@/backend/roadmap/domain/entities';
import { revalidatePath } from 'next/cache';
import { generateRoadmapPdf, uploadRoadmapPdf } from '@/lib/pdf-service';
import { Timestamp } from 'firebase-admin/firestore';

import { FirestoreCompanyRepository } from '@/backend/company/infrastructure/repositories/firestore.repository';

const roadmapRepository = new FirestoreRoadmapRepository();
const createRoadmapUseCase = new CreateRoadmapUseCase(roadmapRepository);
const updateRoadmapUseCase = new UpdateRoadmapUseCase(roadmapRepository);
const companyRepository = new FirestoreCompanyRepository();

export type CreateRoadmapInput = Omit<Roadmap, 'id' | 'status' | 'invoiceNumber' | 'invoiceUrl' | 'pdfUrl' | 'bookingId' | 'date'> & {
    date: Date;
};

import { FirestoreUserRepository } from '@/backend/user/infrastructure/repositories/firestore.repository';
import { FirestoreEmailService } from '@/backend/notification/infrastructure/services/firestore-email.service';

const userRepository = new FirestoreUserRepository();
const emailService = new FirestoreEmailService();

export async function createRoadmap(data: CreateRoadmapInput) {
    // 1. Create Roadmap in DB
    const payload: any = { ...data };
    if (data.driverId) {
        payload.status = 'Pending';
    }
    const id = await createRoadmapUseCase.execute(payload);

    try {
        // 2. Fetch Company (for PDF)
        // Assuming single company or taking the first one for now
        const companies = await companyRepository.findAll();
        const company = companies[0];

        // 3. Generate PDF
        const tempRoadmap = new Roadmap({
            ...data,
            id,
            date: Timestamp.fromDate(data.date),
            status: 'Pending',
        });

        const pdfBuffer = await generateRoadmapPdf(tempRoadmap, company);

        // 3. Upload PDF
        const pdfUrl = await uploadRoadmapPdf(pdfBuffer, id);

        // 4. Update Roadmap with PDF URL
        await updateRoadmapUseCase.execute(id, { pdfUrl });

        // 5. Send Notification to Driver
        if (data.driverId) {
            const driver = await userRepository.findById(data.driverId);
            if (driver && driver.email) {
                await emailService.send({
                    to: [driver.email],
                    message: {
                        subject: `New Service Assigned: ${data.documentID}`,
                        html: `
                            <h1>New Service Assigned</h1>
                            <p>Hello ${driver.displayName},</p>
                            <p>You have been assigned a new service.</p>
                            <ul>
                                <li><strong>Reference:</strong> ${data.documentID}</li>
                                <li><strong>Date:</strong> ${data.date.toLocaleDateString()} ${data.date.toLocaleTimeString()}</li>
                                <li><strong>Origin:</strong> ${data.origin}</li>
                                <li><strong>Destination:</strong> ${data.destination}</li>
                                <li><strong>Vehicle:</strong> ${data.vehicle}</li>
                            </ul>
                            <p>Please check your dashboard for more details.</p>
                        `,
                    },
                });
            }
        }

    } catch (error) {
        console.error("Error generating/uploading PDF or sending email:", error);
    }

    revalidatePath('/admin/roadmaps');
}
