const fs = require('fs');

try {
    const content = fs.readFileSync('messages/es.json', 'utf8');
    // The file might have extra braces at the end, but JSON.parse might fail if so.
    // However, the last validation said it was valid JSON.
    const data = JSON.parse(content);

    // 1. Rescue Landing
    // Path: Driver -> Roadmaps -> Status -> Billing -> Fleet -> Driver -> Landing
    let landing = null;
    try {
        landing = data.Driver.Roadmaps.Status.Billing.Fleet.Driver.Landing;
    } catch (e) {
        console.log('Could not find Landing in expected nested path. Searching...');
    }

    if (!landing) {
        // Fallback search?
        // Maybe it's directly in Status?
        if (data.Driver.Roadmaps.Status.Landing) {
            landing = data.Driver.Roadmaps.Status.Landing;
        }
    }

    if (!landing) {
        console.error('Could not find Landing object!');
        // process.exit(1); 
        // If we can't find it, maybe it's already at root?
        if (data.Landing) {
            console.log('Landing is already at root.');
            landing = data.Landing;
        }
    }

    // 2. Clean up Driver.Roadmaps.Status
    // It should only have status keys.
    const status = data.Driver.Roadmaps.Status;

    // We need to preserve the valid status keys.
    // Unassigned, Pending, InProgress are there.
    // Completed, Invoiced, Cancelled might be missing or inside the nested Driver.

    const newStatus = {
        "Unassigned": status.Unassigned || "Sin Asignar",
        "Pending": status.Pending || "Pendiente",
        "InProgress": status.InProgress || "En Progreso",
        "Completed": "Completado",
        "Invoiced": "Facturado",
        "Cancelled": "Cancelado"
    };

    // Replace Status with clean version
    data.Driver.Roadmaps.Status = newStatus;

    // 3. Construct new data object
    const newData = {
        Index: data.Index,
        Header: data.Header,
        Book: data.Book,
        ManageBooking: data.ManageBooking,
        Auth: data.Auth,
        Admin: data.Admin,
        Driver: data.Driver,
        Landing: landing
    };

    // 4. Write back
    fs.writeFileSync('messages/es.json', JSON.stringify(newData, null, 4));
    console.log('Successfully fixed es.json structure.');

} catch (e) {
    console.error('Error fixing JSON:', e);
    process.exit(1);
}
