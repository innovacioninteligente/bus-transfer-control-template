import { EmailMessage } from './entities';

export interface EmailService {
    send(email: EmailMessage): Promise<void>;
}
