import { db } from '@/lib/firebase';
import { EmailMessage } from '../../domain/entities';
import { EmailService } from '../../domain/ports';

export class FirestoreEmailService implements EmailService {
    private collection = 'mail';

    async send(email: EmailMessage): Promise<void> {
        const emailDoc: any = {
            to: email.to,
        };

        if (email.cc) emailDoc.cc = email.cc;
        if (email.bcc) emailDoc.bcc = email.bcc;
        if (email.categories) emailDoc.categories = email.categories;

        if (email.message) {
            emailDoc.message = {
                subject: email.message.subject,
                text: email.message.text || null,
                html: email.message.html || null,
            };
        }

        if (email.template) {
            emailDoc.sendGrid = {
                templateId: email.template.templateId,
                dynamicTemplateData: email.template.dynamicTemplateData || null,
            };
        }

        try {
            await db.collection(this.collection).add(emailDoc);
            console.log(`[FirestoreEmailService] Email queued for: ${email.to.join(', ')}`);
        } catch (error) {
            console.error('[FirestoreEmailService] Failed to queue email:', error);
            throw new Error('Failed to send email');
        }
    }
}
