const path = require('path');
const fs = require('fs');
const filePath = path.join(__dirname, '../src/lib/logosBase64.ts');
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes(':')) {
    console.log(idx + 1, l.slice(0, 40));
  }
});
