import axios from 'axios';
import FormData from 'form-data';
import config from '../config/index.js';
import { handleFulfilled, handleRejected, handleRequest } from './utils/index.js';

export const ROLE_SYSTEM = 'system';
export const ROLE_AI = 'assistant';
export const ROLE_HUMAN = 'user';

export const FINISH_REASON_STOP = 'stop';
export const FINISH_REASON_LENGTH = 'length';

export const IMAGE_SIZE_256 = '256x256';
export const IMAGE_SIZE_512 = '512x512';
export const IMAGE_SIZE_1024 = '1024x1024';

export const MODEL_GPT_6_LUNA = 'gpt-6-luna';
export const REASONING_EFFORT_NONE = 'none';
export const MODEL_WHISPER_1 = 'whisper-1';

const client = axios.create({
  baseURL: 'https://api.openai.com',
  timeout: config.OPENAI_TIMEOUT,
  headers: {
    'Accept-Encoding': 'gzip, deflate, compress',
  },
});

client.interceptors.request.use((c) => {
  c.headers.Authorization = `Bearer ${config.OPENAI_API_KEY}`;
  return handleRequest(c);
});

client.interceptors.response.use(handleFulfilled, (err) => {
  if (err.response?.data?.error?.message) {
    err.message = err.response.data.error.message;
  }
  return handleRejected(err);
});

const isLunaModel = (model) => String(model).includes(MODEL_GPT_6_LUNA);

// Chat Completions only. Legacy params (max_tokens, temperature, penalties, stop) are omitted.
const createChatCompletion = ({
  model = config.OPENAI_COMPLETION_MODEL,
  messages,
  maxCompletionTokens = config.OPENAI_COMPLETION_MAX_TOKENS,
}) => client.post('/v1/chat/completions', {
  model,
  messages,
  max_completion_tokens: maxCompletionTokens,
  ...(isLunaModel(model) ? { reasoning_effort: REASONING_EFFORT_NONE } : {}),
});

const createImage = ({
  prompt,
  n = 1,
  size = IMAGE_SIZE_256,
}) => client.post('/v1/images/generations', {
  prompt,
  n,
  size,
});

const createAudioTranscriptions = ({
  buffer,
  file,
  model = MODEL_WHISPER_1,
}) => {
  const formData = new FormData();
  formData.append('file', buffer, file);
  formData.append('model', model);
  return client.post('/v1/audio/transcriptions', formData.getBuffer(), {
    headers: formData.getHeaders(),
  });
};

export {
  createChatCompletion,
  createImage,
  createAudioTranscriptions,
};
