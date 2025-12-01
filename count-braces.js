const fs = require('fs');
const content = fs.readFileSync('messages/es.json', 'utf8');
let open = 0;
let close = 0;
for (let char of content) {
    if (char === '{') open++;
    if (char === '}') close++;
}
console.log('Open:', open);
console.log('Close:', close);
console.log('Diff:', open - close);
