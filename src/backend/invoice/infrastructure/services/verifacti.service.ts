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
    estado: 'Correcto' | 'Pendiente' | 'Aceptado con errores' | 'Incorrecto' | 'Duplicado' | 'Anulado' | 'Factura inexistente' | 'No registrado' | 'Error servidor AEAT';
    // ...otros campos que no usamos por ahora
}


/**
 * Sends the invoice payload to the Verifacti API.
 * This function now makes a real HTTP POST request to the Verifacti service.
 *
 * @param payload The invoice data formatted for the Verifacti API.
 * @returns A promise that resolves to the response from Verifacti.
 */
export async function sendToVerifacti(payload: any): Promise<VerifactiCreateResponse> {
    console.log('[Verifacti Service] Sending payload to REAL Verifacti API:', JSON.stringify(payload, null, 2));

    const VERIFACTI_API_URL = `${process.env.VERIFACTI_BASE_URL_API}/verifactu/create`;
    const VERIFACTI_API_KEY = process.env.VERIFACTI_API_KEY;

    if (!VERIFACTI_API_URL || !VERIFACTI_API_KEY) {
        throw new Error('Verifacti environment variables are not configured.');
    }

    try {
        const response = await fetch(VERIFACTI_API_URL, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `Bearer ${VERIFACTI_API_KEY}` 
            },
            body: JSON.stringify(payload)
        });

        // Status 4xx or 5xx: Handle errors
        if (!response.ok) {
            let errorBody;
            try {
                errorBody = await response.json();
            } catch (e) {
                errorBody = await response.text();
            }
            console.error(`[Verifacti Service] API Error: ${response.status}`, errorBody);
            throw new Error(`Verifacti API Error (${response.status}): ${JSON.stringify(errorBody)}`);
        }

        // Status 2xx: Success
        const responseData = await response.json();
        console.log('[Verifacti Service] Received successful response:', responseData);
        return responseData;

    } catch (error) {
        console.error('[Verifacti Service] Failed to send request to Verifacti:', error);
        if (error instanceof Error) {
            throw error; // Re-throw the structured error
        }
        throw new Error('An unknown network error occurred while communicating with Verifacti.');
    }
}


/**
 * Sends a cancellation request to the Verifacti API.
 * @param payload The natural key of the invoice to cancel.
 * @returns A promise that resolves to the cancellation response.
 */
export async function cancelInVerifacti(payload: VerifactiCancelPayload): Promise<VerifactiCancelResponse> {
    console.log(`[Verifacti Service] Sending REAL cancellation request for:`, payload);

    const VERIFACTI_API_URL = `${process.env.VERIFACTI_BASE_URL_API}/verifactu/cancel`;
    const VERIFACTI_API_KEY = process.env.VERIFACTI_API_KEY;

     if (!VERIFACTI_API_URL || !VERIFACTI_API_KEY) {
        throw new Error('Verifacti environment variables are not configured.');
    }
    
    try {
        const response = await fetch(VERIFACTI_API_URL, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `Bearer ${VERIFACTI_API_KEY}` 
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            let errorBody;
            try {
                errorBody = await response.json();
            } catch (e) {
                errorBody = await response.text();
            }
            console.error(`[Verifacti Service] Cancellation API Error: ${response.status}`, errorBody);
            throw new Error(`Verifacti Cancellation API Error (${response.status}): ${JSON.stringify(errorBody)}`);
        }
        
        const responseData = await response.json();
        console.log('[Verifacti Service] Received successful cancellation response:', responseData);
        return responseData;

    } catch(error) {
        console.error('[Verfacti Service] Failed to send cancellation request to Verifacti:', error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unknown network error occurred during cancellation with Verifacti.');
    }
}


/**
 * Checks the status of a specific billing RECORD in Verifacti using its UUID.
 * This should be used to know if a creation/cancellation/modification was processed.
 * @param verifactiId The Verifacti UUID of the record to check.
 * @returns A promise that resolves to the status response.
 */
export async function checkVerifactiStatus(verifactiId: string): Promise<VerifactiStatusResponse> {
    console.log(`[Verifacti Service] Checking record status for UUID: ${verifactiId}`);

    const VERIFACTI_API_URL = `${process.env.VERIFACTI_BASE_URL_API}/verifactu/status?uuid=${verifactiId}`;
    const VERIFACTI_API_KEY = process.env.VERIFACTI_API_KEY;

    if (!VERIFACTI_API_URL || !VERIFACTI_API_KEY) {
        throw new Error('Verifacti environment variables are not configured.');
    }

    try {
        const response = await fetch(VERIFACTI_API_URL, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${VERIFACTI_API_KEY}`
            }
        });

        if (!response.ok) {
            if (response.status === 404) {
                 throw new Error(`Verifacti Status API Error (404): Record with UUID ${verifactiId} not found.`);
            }
            let errorBody;
            try {
                errorBody = await response.json();
            } catch (e) {
                errorBody = await response.text();
            }
            console.error(`[Verifacti Service] Status API Error: ${response.status}`, errorBody);
            throw new Error(`Verifacti Status API Error (${response.status}): ${JSON.stringify(errorBody)}`);
        }

        const responseData = await response.json();
        console.log('[Verifacti Service] Received record status response:', responseData);
        return responseData;

    } catch (error) {
        console.error('[Verifacti Service] Failed to check status with Verifacti:', error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unknown network error occurred while checking status with Verifacti.');
    }
}


/**
 * Sends a modification request to the Verifacti API to correct an existing invoice.
 *
 * @param payload The modification data formatted for the Verifacti API.
 * @returns A promise that resolves to the response from Verifacti.
 */
export async function modifyInVerifacti(payload: any): Promise<VerifactiCreateResponse> {
    console.log('[Verifacti Service] Sending modification payload to REAL Verifacti API:', JSON.stringify(payload, null, 2));

    const VERIFACTI_API_URL = `${process.env.VERIFACTI_BASE_URL_API}/verifactu/modify`;
    const VERIFACTI_API_KEY = process.env.VERIFACTI_API_KEY;

    if (!VERIFACTI_API_URL || !VERIFACTI_API_KEY) {
        throw new Error('Verifacti environment variables are not configured.');
    }

    try {
        const response = await fetch(VERIFACTI_API_URL, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `Bearer ${VERIFACTI_API_KEY}` 
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            let errorBody;
            try {
                errorBody = await response.json();
            } catch (e) {
                errorBody = await response.text();
            }
            console.error(`[Verifacti Service] Modify API Error: ${response.status}`, errorBody);
            throw new Error(`Verifacti Modify API Error (${response.status}): ${JSON.stringify(errorBody)}`);
        }

        const responseData = await response.json();
        console.log('[Verifacti Service] Received successful modification response:', responseData);
        return responseData;

    } catch (error) {
        console.error('[Verifacti Service] Failed to send modification request to Verifacti:', error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unknown network error occurred while communicating with Verifacti for modification.');
    }
}
