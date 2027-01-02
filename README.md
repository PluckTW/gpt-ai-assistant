# GPT AI Assistant

<div align="center">

[![license](https://img.shields.io/pypi/l/ansicolortags.svg)](LICENSE) [![Release](https://img.shields.io/github/release/memochou1993/gpt-ai-assistant)](https://GitHub.com/memochou1993/gpt-ai-assistant/releases/)

</div>

GPT AI Assistant is an application that is implemented using the OpenAI API and LINE Messaging API. Through the installation process, you can start chatting with your own AI assistant using the LINE mobile app.

## News

- 2023-03-05: The `4.1` version now support the audio message of LINE and  `whisper-1` language model of OpenAI. :fire:
- 2023-03-02: The `4.0` version now support `gpt-3.5-turbo` language model of OpenAI. :fire:

## Documentations

- <a href="https://memochou1993.github.io/gpt-ai-assistant-docs/" target="_blank">中文</a>
- <a href="https://memochou1993.github.io/gpt-ai-assistant-docs/en" target="_blank">English</a>

## Model migration (`gpt-6-luna`)

The default `OPENAI_COMPLETION_MODEL` is now `gpt-6-luna`, called only through Chat Completions (`/v1/chat/completions`) with `messages`, `max_completion_tokens` and, for Luna models, `reasoning_effort: "none"`. The legacy `/v1/completions` path and the `max_tokens`, `temperature`, `frequency_penalty`, `presence_penalty` and `stop` parameters are no longer sent.

Migration for existing deployments:

- If your environment sets `OPENAI_COMPLETION_MODEL` (e.g. `gpt-3.5-turbo`), that override still wins. Remove it to use Luna.
- `OPENAI_COMPLETION_TEMPERATURE`, `OPENAI_COMPLETION_FREQUENCY_PENALTY` and `OPENAI_COMPLETION_PRESENCE_PENALTY` are ignored; delete them.
- `OPENAI_COMPLETION_MAX_TOKENS` now maps to `max_completion_tokens` (default 160). Truncated replies (`finish_reason: length`) still offer the "continue" action.
- Non-Luna model overrides use the same payload without `reasoning_effort`. Text-completion-only models are no longer supported.

## Credits

- [jayer95](https://github.com/jayer95) - Debugging and testing
- [kkdai](https://github.com/kkdai) - Idea of `sum` command
- [Dayu0815](https://github.com/Dayu0815) - Idea of `search` command
- [mics8128](https://github.com/mics8128) - Implementing new features
- [All other contributors](https://github.com/memochou1993/gpt-ai-assistant/graphs/contributors)

## Contact

If there is any question, please contact me at memochou1993@gmail.com. Thank you.

## Changelog

Detailed changes for each release are documented in the [release notes](https://github.com/memochou1993/gpt-ai-assistant/releases).

## License

[MIT](LICENSE)
