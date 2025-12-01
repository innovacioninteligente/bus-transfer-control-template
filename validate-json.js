const fs = require('fs');

try {
    const content = fs.readFileSync('messages/es.json', 'utf8');
    JSON.parse(content);
    console.log('es.json is valid');
} catch (e) {
    console.error('Error in es.json:', e.message);
}

try {
    const content = fs.readFileSync('messages/en.json', 'utf8');
    JSON.parse(content);
    console.log('en.json is valid');
} catch (e) {
    console.error('Error in en.json:', e.message);
}
