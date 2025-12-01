import { db } from '@/lib/firebase';
import { Company } from '@/backend/company/domain/entities';
import { CompanyRepository } from '@/backend/company/domain/ports/company.repository';

export class FirestoreCompanyRepository implements CompanyRepository {
    private collection = db.collection('companies');

    async save(company: Company): Promise<string> {
        const docRef = company.id ? this.collection.doc(company.id) : this.collection.doc();
        const data = { ...company, id: docRef.id };
        await docRef.set(data, { merge: true });
        return docRef.id;
    }

    async findById(id: string): Promise<Company | null> {
        const doc = await this.collection.doc(id).get();
        if (!doc.exists) return null;
        return doc.data() as Company;
    }

    async findByOwnerId(ownerId: string): Promise<Company[]> {
        const snapshot = await this.collection.where('ownerId', '==', ownerId).get();
        return snapshot.docs.map(doc => doc.data() as Company);
    }

    async findAll(): Promise<Company[]> {
        const snapshot = await this.collection.get();
        return snapshot.docs.map(doc => doc.data() as Company);
    }
}
