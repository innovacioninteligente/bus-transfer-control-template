'use server';

// This is a mock response, adjust to match the actual Verifacti API response
interface VerifactiResponse {
    id: string; // The ID Verifacti assigns to the record
    qr: string; // The content for the QR code
    signature: string; // The signature from Verifacti
    timestamp: string; // The timestamp from Verifacti
    status: string; // e.g., 'ACCEPTED'
}

/**
 * Sends the invoice payload to the Verifacti API.
 * In a real scenario, this would use `fetch` to make an HTTP POST request.
 * For this MVP, we will simulate the API call.
 *
 * @param payload The invoice data formatted for the Verifacti API.
 * @returns A promise that resolves to the response from Verifacti.
 */
export async function sendToVerifacti(payload: any): Promise<VerifactiResponse> {
    console.log('[Verifacti Service] Sending payload to Verifacti API:', JSON.stringify(payload, null, 2));

    // --- MOCK API CALL ---
    // In a real implementation, you would replace this with a `fetch` call:
    /*
    const VERIFACTI_API_URL = process.env.VERIFACTI_API_URL; // e.g., https://api.verifacti.es/v1/create
    const VERIFACTI_API_KEY = process.env.VERIFACTI_API_KEY;

    const response = await fetch(VERIFACTI_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${VERIFACTI_API_KEY}`
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        // Handle API errors (this is Task 2.2)
        const errorBody = await response.json();
        throw new Error(`Verifacti API Error: ${response.status} ${JSON.stringify(errorBody)}`);
    }

    return response.json();
    */

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500)); 

    // --- MOCK ERROR HANDLING ---
    // Simulate an error if the customer NIF is a specific value for testing
    if (payload?.receptor?.nif === 'INVALID_NIF') {
        console.error('[Verifacti Service] Simulating API error: Invalid NIF.');
        throw new Error('NIF del cliente no es válido. Código de error: 400 - Bad Request.');
    }

    // For now, return a simulated successful response
    const mockResponse: VerifactiResponse = {
        id: `vf-${crypto.randomUUID()}`,
        qr: `https://www.aeat.es/qr/${payload.serie_factura}/${payload.num_factura}/${payload.fecha_expedicion}`,
        signature: `verifacti_signed(${payload.registro_verifactu.hash_actual_sin_firma})`,
        timestamp: new Date().toISOString(),
        status: 'ACCEPTED',
    };

    console.log('[Verifacti Service] Received mock response:', mockResponse);
    return mockResponse;
}
