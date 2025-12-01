const fs = require('fs');
let content = fs.readFileSync('messages/es.json', 'utf8');

// Remove the last 2 closing braces (and whitespace)
// We saw 6 braces at the end. We want 4.
// The last 200 chars showed:
// }
//                     }
//                 }
//             }
//         }
//     }

// We want to remove the last 2 lines essentially.
// Find the last index of '}'
const lastIndex = content.lastIndexOf('}');
const secondLastIndex = content.lastIndexOf('}', lastIndex - 1);
const thirdLastIndex = content.lastIndexOf('}', secondLastIndex - 1);

// We want to keep up to thirdLastIndex (inclusive) ?
// No, we want to keep 4 braces.
// 1. feature }
// 2. Future }
// 3. Landing }
// 4. Root }

// Currently we have 6.
// So we want to remove the last 2.

content = content.substring(0, secondLastIndex);
// Add one closing brace back (because substring is exclusive of end? No, substring(0, index) excludes index)
// So we removed the last 2 braces.
// Wait, lastIndex is the 6th. secondLastIndex is the 5th.
// If we substring(0, secondLastIndex), we remove 5th and 6th.
// So we are left with 4.
// But we need to make sure we didn't cut off the 4th one.
// The 4th one is at thirdLastIndex? No.

// Let's just find the last occurrence of "compliance" and rebuild the end.
const complianceIndex = content.lastIndexOf('"compliance"');
if (complianceIndex === -1) {
    console.error('Could not find compliance');
    process.exit(1);
}

// Find the next } after compliance
const featureClose = content.indexOf('}', complianceIndex);
const futureClose = content.indexOf('}', featureClose + 1);
const landingClose = content.indexOf('}', futureClose + 1);
const rootClose = content.indexOf('}', landingClose + 1);

// We want to keep everything up to rootClose + 1.
if (rootClose !== -1) {
    content = content.substring(0, rootClose + 1);
    fs.writeFileSync('messages/es.json', content);
    console.log('Fixed es.json');
} else {
    console.error('Could not find root close');
    // If we can't find 4 braces, maybe we don't have enough?
    // But we saw 6.
    // So indexOf should find them.
}
