const ragService = require('../services/ragService');

async function generateHandler(req, res) {
  try {
    const { text, title, count, difficulty } = req.body;
    
    // If text is provided directly (e.g. from Text Input tab), process it first
    if (text) {
      await ragService.processTextContent(text);
    }

    const query = title || 'general';
    console.log(`Generating MCQs for query: "${query}", count: ${count}, difficulty: ${difficulty}`);
    
    const result = await ragService.searchAndGenerate(query, count || 5, 'general', difficulty || 'Medium');
    
    // The result from Ollama is a stringified JSON. Parse it if it's a string.
    let mcqs = result;
    if (typeof result === 'string') {
      try {
        // Remove any thinking or markdown blocks if present
        const jsonMatch = result.match(/\{[\s\S]*\}/);
        const jsonString = jsonMatch ? jsonMatch[0] : result;
        mcqs = JSON.parse(jsonString);
      } catch (e) {
        console.error('Failed to parse result from AI. Original result:', result);
        console.error('Parse error:', e);
        return res.status(500).json({ error: 'AI returned invalid JSON' });
      }
    }

    res.json({ mcqs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Generation failed' });
  }
}

let cachedMCQs = [];
function cacheHandler(req, res) {
  res.json(cachedMCQs);
}

module.exports = {
  generateHandler,
  cacheHandler,
};
