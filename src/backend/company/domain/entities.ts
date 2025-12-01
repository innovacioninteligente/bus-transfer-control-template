export interface Company {
    id?: string;
    ownerId: string; // Admin User ID
    taxId: string; // NIF/CIF
    name: string; // Razón Social
    address: string;
    city: string;
    postalCode: string;
    country: string;
    email: string;
    phone: string;
    certificateSecretId?: string; // For Verifacti
    verifactiHacienda: 'BIZKAIA' | 'GIPUZKOA' | 'ARABA' | 'ESPANA'; // To know which endpoint/rules to use
}
