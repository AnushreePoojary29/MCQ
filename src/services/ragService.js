const axios = require('axios');
const textUtils = require('../utils/textUtils');
const db = require('../utils/db');

// We'll talk to an ollama server; default to localhost:11434
const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434';

async function embedText(text) {
  const resp = await axios.post(
    `${OLLAMA_HOST}/v1/embeddings`,
    {
      model: process.env.EMBEDDING_MODEL || 'multi-embed-small',
      input: text,
    },
    { headers: { 'Content-Type': 'application/json' } }
  );
  return resp.data.data[0].embedding;
}

async function processTextContent(content) {
  // split into chunks and create embeddings
  const chunks = textUtils.chunkText(content);
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const embedding = await embedText(chunk);
    db.addEmbedding(`${Date.now()}-${i}`, embedding, chunk);
  }
}

async function generateMCQs(questionCount = 5, subject = 'general', tone = 'neutral') {
  const context = db.queryEmbedding([], 10).map(c => c.text).join('\n');
  const fullPrompt = `Text: ${context}

You are an expert MCQ maker. 
Given the above text, it is your job to create a quiz of 
${questionCount} multiple choice questions for ${subject} students 
where the tone and difficulty is ${tone}.

Make sure the questions are not repeated and check all the 
questions to be conforming to the text as well.

Make sure to format your response like RESPONSE_JSON below 
and use it as a guide.

Ensure to make ${questionCount} MCQs.

### RESPONSE_JSON
{
    "1": {
        "mcq": "multiple choice question",
        "options": {
            "a": "choice here",
            "b": "choice here",
            "c": "choice here",
            "d": "choice here"
        },
        "correct": "correct answer"
    },
    "2": {
        "mcq": "multiple choice question",
        "options": {
            "a": "choice here",
            "b": "choice here",
            "c": "choice here",
            "d": "choice here"
        },
        "correct": "correct answer"
    }
}`;

  const resp = await axios.post(
    `${OLLAMA_HOST}/api/generate`,
    {
      model: process.env.GENERATION_MODEL || 'gpt-4o-mini',
      prompt: fullPrompt,
      stream: false,
      format: 'json',
      options: {
        num_predict: 1000,
        temperature: 0.7,
      }
    },
    { headers: { 'Content-Type': 'application/json' } }
  );

  return resp.data.response;
}

async function searchAndGenerate(query, questionCount = 5, subject = 'general', tone = 'neutral') {
  const qVec = await embedText(query);
  const nearest = db.queryEmbedding(qVec, 5);
  const context = nearest.map(n => n.text).join('\n');
  const fullPrompt = `Text: ${context}

You are an expert MCQ maker. 
Given the above text, it is your job to create a quiz of 
${questionCount} multiple choice questions about "${query}" for ${subject} students 
where the tone and difficulty is ${tone}.

Make sure the questions are not repeated and check all the 
questions to be conforming to the text as well.

Make sure to format your response like RESPONSE_JSON below 
and use it as a guide.

Ensure to make ${questionCount} MCQs.

### RESPONSE_JSON
{
    "1": {
        "mcq": "multiple choice question",
        "options": {
            "a": "choice here",
            "b": "choice here",
            "c": "choice here",
            "d": "choice here"
        },
        "correct": "correct answer"
    },
    "2": {
        "mcq": "multiple choice question",
        "options": {
            "a": "choice here",
            "b": "choice here",
            "c": "choice here",
            "d": "choice here"
        },
        "correct": "correct answer"
    }
}`;
  const resp = await axios.post(
    `${OLLAMA_HOST}/api/generate`,
    {
      model: process.env.GENERATION_MODEL || 'gpt-4o-mini',
      prompt: fullPrompt,
      stream: false,
      format: 'json',
      options: {
        num_predict: 1000,
        temperature: 0.7,
      }
    },
    { headers: { 'Content-Type': 'application/json' } }
  );
  return resp.data.response;
}

module.exports = {
  processTextContent,
  generateMCQs,
  searchAndGenerate,
};
