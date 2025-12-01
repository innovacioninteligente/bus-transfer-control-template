export interface EmailAddress {
    email: string;
    name?: string;
}

export interface EmailContent {
    subject: string;
    text?: string;
    html?: string;
}

export interface SendGridTemplateData {
    templateId: string;
    dynamicTemplateData: Record<string, any>;
}

export class EmailMessage {
    to: string[];
    cc?: string[];
    bcc?: string[];
    message?: EmailContent;
    template?: SendGridTemplateData;
    categories?: string[];

    constructor(data: {
        to: string | string[];
        cc?: string | string[];
        bcc?: string | string[];
        message?: EmailContent;
        template?: SendGridTemplateData;
        categories?: string[];
    }) {
        this.to = Array.isArray(data.to) ? data.to : [data.to];
        this.cc = data.cc ? (Array.isArray(data.cc) ? data.cc : [data.cc]) : undefined;
        this.bcc = data.bcc ? (Array.isArray(data.bcc) ? data.bcc : [data.bcc]) : undefined;
        this.message = data.message;
        this.template = data.template;
        this.categories = data.categories;

        if (!this.message && !this.template) {
            throw new Error("Email must have either message content or a template.");
        }
    }
}
