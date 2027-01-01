import {
  afterEach, expect, jest, test,
} from '@jest/globals';
import { getPrompt, handleEvents, removePrompt } from '../app/index.js';
import { COMMAND_SYS_VERSION } from '../app/commands/index.js';
import { t } from '../locales/index.js';
import { fetchVersion, getVersion } from '../utils/index.js';
import { createEvents, MOCK_USER_01, TIMEOUT } from './utils.js';

jest.mock('../utils/fetch-version.js', () => jest.fn());

afterEach(() => {
  removePrompt(MOCK_USER_01);
});

test.each([true, false])('COMMAND_SYS_VERSION current=%s', async (isLatest) => {
  const current = getVersion();
  const latest = isLatest ? current : '99.0.0';
  fetchVersion.mockResolvedValue(latest);
  const events = [
    ...createEvents([COMMAND_SYS_VERSION.text]),
  ];
  const results = await handleEvents(events);
  expect(getPrompt(MOCK_USER_01).messages.length).toEqual(3);
  const replies = results.map(({ messages }) => messages.map(({ text }) => text));
  const expected = [t('__COMMAND_SYS_VERSION_REPLY')(current, isLatest)];
  if (!isLatest) expected.push(t('__MESSAGE_NEW_VERSION_AVAILABLE')(latest));
  expect(replies).toEqual([expected]);
}, TIMEOUT);
