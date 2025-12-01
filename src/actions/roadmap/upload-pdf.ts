'use server';

import { storage } from '@/lib/firebase';
import { FirestoreRoadmapRepository } from '@/backend/roadmap/infrastructure/repositories/firestore.repository';
import { revalidatePath } from 'next/cache';

const roadmapRepository = new FirestoreRoadmapRepository();

export async function uploadRoadmapPDF(roadmapId: string, pdfBase64: string) {
    try {
        const buffer = Buffer.from(pdfBase64, 'base64');
        const bucket = storage.bucket();
        const filename = `roadmaps/${roadmapId}.pdf`;
        const file = bucket.file(filename);

        const token = crypto.randomUUID();

        await file.save(buffer, {
            metadata: {
                contentType: 'application/pdf',
                metadata: {
                    firebaseStorageDownloadTokens: token,
                }
            },
        });

        // Construct the public download URL
        const url = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(filename)}?alt=media&token=${token}`;

        // Update roadmap with PDF URL
        await roadmapRepository.update(roadmapId, { pdfUrl: url });

        revalidatePath('/driver');
        revalidatePath('/admin/roadmaps');

        return { success: true, url };
    } catch (error: any) {
        console.error('Error uploading PDF:', error);
        return { success: false, error: error.message };
    }
}
