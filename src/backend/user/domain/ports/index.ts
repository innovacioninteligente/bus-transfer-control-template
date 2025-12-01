import type { User, UserRole } from '../entities';

export interface UserRepository {
    save(user: User): Promise<void>;
    findById(uid: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findAll(): Promise<User[]>;
    findByRole(role: UserRole): Promise<User[]>;
    delete(uid: string): Promise<void>;
}
