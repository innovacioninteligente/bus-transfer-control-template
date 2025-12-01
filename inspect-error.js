const fs = require('fs');
const content = fs.readFileSync('messages/es.json', 'utf8');
const pos = 34267;
const start = Math.max(0, pos - 100);
const end = Math.min(content.length, pos + 20);
console.log('Context around error:');
console.log(content.substring(start, end));
console.log('---');
console.log('Error char:', content[pos]);
