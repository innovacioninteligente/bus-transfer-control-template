import { Company } from '../entities';

export interface CompanyRepository {
    save(company: Company): Promise<string>;
    findById(id: string): Promise<Company | null>;
    findByOwnerId(ownerId: string): Promise<Company[]>;
    findAll(): Promise<Company[]>;
}
