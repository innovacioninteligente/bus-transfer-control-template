# **App Name**: Verifactu Invoicer

## Core Features:

- Issuer Management: Manage issuer details including tax ID, name, address, and certificate secret ID.
- Customer Management: Add and manage customer details: tax ID, name, and email.
- Invoice Creation: Create invoices with details like invoice number, issue date, due date, lines, and calculate totals.
- Invoice Validation & Hash Generation: Automatically calculate the subtotal, total tax, and total amount of each invoice, then generate a SHA-256 hash for compliance, using previous billing record hash.
- Billing Record Management: Store Veri*factu-compliant billing records with invoice ID, record type, timestamp, previous/current record hashes, and electronic signature.
- Electronic Signature Simulation: Simulate electronic signing of the current record hash (placeholder feature for demonstration).
- Create Invoice Endpoint: Create invoice via API endpoint that parses the request body and calls the CreateInvoiceUseCase.

## Style Guidelines:

- Primary color: Dark green (#386641) evoking trust and reliability, relevant for financial applications.
- Background color: Light green (#E5E7EB) to provide a clean and calm backdrop, making the content pop.
- Accent color: Deep orange (#D4A373) used sparingly for key interactive elements.
- Body and headline font: 'Alegreya', serif. It conveys both elegance and a contemporary feel, suitable for invoices and reports. Use cases: headlines and body text
- Code font: 'Source Code Pro' for displaying code snippets or hashes.
- Minimal, professional icons related to finance and invoicing.
- Clean and structured layout for easy navigation and data input.