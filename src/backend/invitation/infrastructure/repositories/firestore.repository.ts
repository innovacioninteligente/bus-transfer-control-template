import { db } from '@/lib/firebase';
import { Invitation } from '../../domain/entities';

export class FirestoreInvitationRepository {
    private collection = 'invitations';

    async save(invitation: Invitation): Promise<string> {
        const data: any = { ...invitation };
        delete data.id;

        // Sanitize optional fields to null if undefined
        if (data.usedAt === undefined) data.usedAt = null;

        if (invitation.id) {
            await db.collection(this.collection).doc(invitation.id).set(data);
            return invitation.id;
        } else {
            const docRef = await db.collection(this.collection).add(data);
            return docRef.id;
        }
    }

    async findByToken(token: string): Promise<Invitation | null> {
        const snapshot = await db.collection(this.collection)
            .where('token', '==', token)
            .limit(1)
            .get();

        if (snapshot.empty) return null;

        const doc = snapshot.docs[0];
        return new Invitation({ id: doc.id, ...doc.data() } as any);
    }

    async markAsUsed(id: string): Promise<void> {
        await db.collection(this.collection).doc(id).update({
            status: 'used',
            usedAt: new Date(), // Firestore will convert this or we can use Timestamp.now()
        });
    }
}
