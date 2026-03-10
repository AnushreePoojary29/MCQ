const pdf = require('pdf-parse');

// simple splitter by sentences/chunks for demonstration
function chunkText(text, maxChars = 1000) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + maxChars, text.length);
    chunks.push(text.slice(start, end));
    start = end;
  }
  return chunks;
}

async function parsePDF(buffer) {
  const data = await pdf(buffer);
  return data.text;
}

module.exports = {
  chunkText,
  parsePDF,
};
