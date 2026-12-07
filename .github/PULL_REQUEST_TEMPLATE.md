## Provider Addition / Update

- **Provider name:**
- **Official API docs URL:**

### Security & Format Checklist
- [ ] Single JSON file in `providers/<slug>.json` (no code changes)
- [ ] `validationUrl` domain matches the provider's official API documentation
- [ ] Endpoint is `GET`-only and lightweight (non-inference)
- [ ] Secret is sent in `headerName` / `headerPrefix` — **never** in the URL or query string
- [ ] `validationUrl` and `docsUrl` use `https://`
- [ ] No real API keys, tokens, or sensitive screenshots are included in this PR
- [ ] I tested this live with a real key *(optional — helps us apply `Live tested`)*
