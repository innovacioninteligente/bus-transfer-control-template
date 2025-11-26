'use server';

// Mock response for a successful creation (200 OK)
interface VerifactiCreateResponse {
    uuid: string;       // Unique identifier for the record
    estado: 'Pendiente';// Initial state is always Pending
    url: string;        // Verification URL contained in the QR
    qr: string;         // Base64 encoded QR code image
    huella: string;     // Hash of the record
}

interface VerifactiCancelPayload {
    serie: string;
    numero: string;
    fecha_expedicion: string;
}

interface VerifactiCancelResponse {
    uuid: string;
    estado: 'Pendiente';
}

interface VerifactiStatusResponse {
    status: 'ACCEPTED' | 'REJECTED';
    timestamp: string;
}


/**
 * Sends the invoice payload to the Verifacti API.
 * In a real scenario, this would use `fetch` to make an HTTP POST request.
 * For this MVP, we will simulate the API call based on the new documentation.
 *
 * @param payload The invoice data formatted for the Verifacti API.
 * @returns A promise that resolves to the response from Verifacti.
 */
export async function sendToVerifacti(payload: any): Promise<VerifactiCreateResponse> {
    console.log('[Verifacti Service] Sending payload to Verifacti API:', JSON.stringify(payload, null, 2));

    // --- MOCK API CALL ---
    /*
    const VERIFACTI_API_URL = process.env.VERIFACTI_API_URL_CREATE; // e.g., https://api.verifacti.es/v1/create
    const VERIFACTI_API_KEY = process.env.VERIFACTI_API_KEY;

    const response = await fetch(VERIFACTI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${VERIFACTI_API_KEY}` },
        body: JSON.stringify(payload)
    });
    
    // Status 400: Validation error
    if (response.status === 400) {
        const errorBody = await response.json();
        throw new Error(`Verifacti API Validation Error: ${JSON.stringify(errorBody)}`);
    }

    // Status 500: Server error
    if (!response.ok && response.status >= 500) {
         throw new Error(`Verifacti Server Error: ${response.status}`);
    }

    // Status 200: Accepted and queued
    return response.json();
    */

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500)); 

    // --- MOCK ERROR HANDLING (400 Bad Request) ---
    if (payload?.nif === 'INVALID_NIF') {
        console.error('[Verifacti Service] Simulating API error: Invalid NIF.');
        throw new Error('NIF del cliente no es válido. Código de error: 400 - Bad Request.');
    }

    // --- MOCK SUCCESSFUL RESPONSE (200 OK) ---
    const verificationUrl = `https://verifacti.es/verify/vf-uuid-${payload.serie}-${payload.numero}`;
    const mockResponse: VerifactiCreateResponse = {
        uuid: `vf-uuid-${crypto.randomUUID()}`,
        estado: 'Pendiente',
        url: verificationUrl,
        // Use a real QR code generator API
        qr: `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(verificationUrl)}`,
        huella: `mock_hash(${payload.serie})`,
    };

    console.log('[Verifacti Service] Received mock response:', mockResponse);
    return mockResponse;
}


/**
 * Sends a cancellation request to the Verifacti API.
 * @param payload The natural key of the invoice to cancel.
 * @returns A promise that resolves to the cancellation response.
 */
export async function cancelInVerifacti(payload: VerifactiCancelPayload): Promise<VerifactiCancelResponse> {
    console.log(`[Verifacti Service] Sending cancellation request for:`, payload);

    // --- MOCK API CALL ---
    /*
    const VERIFACTI_API_URL = 'https://api.verifacti.com/verifactu/cancel';
    const VERIFACTI_API_KEY = process.env.VERIFACTI_API_KEY;
    
    const response = await fetch(VERIFACTI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${VERIFACTI_API_KEY}` },
        body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
        const errorBody = await response.json();
        throw new Error(`Verifacti Cancellation Error: ${JSON.stringify(errorBody)}`);
    }
    
    return response.json();
    */

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Simulate a failure for a specific number for testing purposes
    if (payload.numero.includes('fail')) {
         console.error('[Verifacti Service] Simulating API error: Cannot cancel this invoice.');
        throw new Error('La factura no se puede anular (regla de negocio de Verifacti).');
    }

    const mockResponse: VerifactiCancelResponse = {
        uuid: `vf-uuid-cancel-${crypto.randomUUID()}`,
        estado: 'Pendiente',
    };
    
    console.log('[Verifacti Service] Received mock cancellation response:', mockResponse);
    return mockResponse;
}


/**
 * Checks the status of a record in Verifacti.
 * @param verifactiId The Verifacti ID of the invoice to check.
 * @returns A promise that resolves to the status response.
 */
export async function checkVerifactiStatus(verifactiId: string): Promise<VerifactiStatusResponse> {
    console.log(`[Verifacti Service] Checking status for ID: ${verifactiId}`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate a random outcome for demonstration purposes
    const isAccepted = Math.random() > 0.3; // 70% chance of being accepted

    const mockResponse: VerifactiStatusResponse = {
        status: isAccepted ? 'ACCEPTED' : 'REJECTED',
        timestamp: new Date().toISOString(),
    };

    console.log('[Verifacti Service] Received mock status response:', mockResponse);
    return mockResponse;
}
