import {
  afterAll, beforeAll, describe, expect, it, jest,
} from '@jest/globals';

describe('generateCompletion (production path, offline)', () => {
  const originalEnv = { ...process.env };
  let requests;
  let nextResponse;
  let generateCompletion;
  let Prompt;

  beforeAll(async () => {
    jest.resetModules();
    process.env.NODE_ENV = 'production';
    delete process.env.OPENAI_COMPLETION_MODEL;
    delete process.env.OPENAI_COMPLETION_MAX_TOKENS;
    process.env.OPENAI_API_KEY = 'test-key';
    const { default: axios } = await import('axios');
    requests = [];
    axios.defaults.adapter = async (cfg) => {
      requests.push(cfg);
      return {
        data: nextResponse, status: 200, statusText: 'OK', headers: {}, config: cfg,
      };
    };
    ({ default: generateCompletion } = await import('../utils/generate-completion.js'));
    ({ default: Prompt } = await import('../app/prompt/prompt.js'));
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  const respond = (content, finishReason) => {
    nextResponse = { choices: [{ message: { content }, finish_reason: finishReason }] };
  };

  it('posts Luna chat payload without legacy params and returns stop result', async () => {
    respond('  hello  ', 'stop');
    requests.length = 0;
    const prompt = new Prompt();
    const result = await generateCompletion({ prompt });
    expect(requests).toHaveLength(1);
    const [req] = requests;
    expect(req.baseURL).toBe('https://api.openai.com');
    expect(req.url).toBe('/v1/chat/completions');
    expect(req.headers.Authorization).toBe('Bearer test-key');
    const body = JSON.parse(req.data);
    expect(body.model).toBe('gpt-6-luna');
    expect(body.reasoning_effort).toBe('none');
    expect(body.max_completion_tokens).toBe(160);
    expect(body.messages).toHaveLength(prompt.messages.length);
    ['max_tokens', 'temperature', 'frequency_penalty', 'presence_penalty', 'stop', 'prompt']
      .forEach((k) => expect(body).not.toHaveProperty(k));
    expect(result.text).toBe('hello');
    expect(result.isFinishReasonStop).toBe(true);
  });

  it('returns truncated result when finish_reason is length', async () => {
    respond('partial answer', 'length');
    const result = await generateCompletion({ prompt: new Prompt() });
    expect(result.text).toBe('partial answer');
    expect(result.finishReason).toBe('length');
    expect(result.isFinishReasonStop).toBe(false);
  });
});
