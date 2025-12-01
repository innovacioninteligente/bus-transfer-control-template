const fs = require('fs');
const content = fs.readFileSync('messages/es.json', 'utf8');
console.log('Last 200 chars:');
console.log(content.slice(-200));
console.log('---');
console.log('Total length:', content.length);
