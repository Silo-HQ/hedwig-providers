# Hedwig Providers

Community-contributed API provider definitions for [Hedwig](https://hedwig.silohq.tech/), the native macOS API key vault and lightweight endpoint health monitor by **Silo HQ**.

- **Need a provider added?** Open an [issue](https://github.com/Silo-HQ/hedwig-providers/issues/new?template=request-provider.yml) (`"please add X"`). React with 👍 on existing requests to help set priority.
- **Want to add one yourself?** Open a PR (`"here is X"`) with a single JSON file in `providers/`.

> [!CAUTION]
> **Never paste real API keys, tokens, or credentials** in issues, PRs, commit messages, or screenshots.

---

## How It Works

1. **One JSON file per provider** in `providers/<slug>.json` — data only, no executable code.
2. **CI validates** JSON structure, HTTPS-only URLs, header-based auth, and duplicates.
3. **Maintainers review & merge** after verifying the endpoint against the provider's official API documentation.
4. **Bundled at release time:** Approved definitions ship bundled inside Hedwig releases. Hedwig **never fetches provider definitions at runtime**, preserving its local-first guarantee.

The same JSON schema is also used for **shareable custom provider files** in Hedwig.

---

## Provider File Format

Create `providers/<slug>.json` (lowercase alphanumeric + hyphens, e.g. `providers/together-ai.json`):

```json
{
  "name": "OpenAI",
  "envVar": "OPENAI_API_KEY",
  "color": "#10A37F",
  "validationUrl": "https://api.openai.com/v1/models",
  "headerName": "Authorization",
  "headerPrefix": "Bearer ",
  "expectedStatus": 200,
  "docsUrl": "https://platform.openai.com/docs/api-reference/models/list"
}
```

| Field | Required | Rules |
| :--- | :--- | :--- |
| `name` | Yes | Human-readable provider name (unique across `providers/`). |
| `envVar` | Yes | Default environment variable name (`^[A-Z][A-Z0-9_]*$`). |
| `color` | Yes | 6-digit hex brand color (`^#[0-9A-Fa-f]{6}$`). |
| `validationUrl` | Yes | Official `https://` `GET` endpoint (no query string, no embedded keys). |
| `headerName` | Yes | HTTP header used to send the key (e.g. `Authorization`, `x-api-key`). |
| `headerPrefix` | Yes | Prefix before the key value (e.g. `"Bearer "`, or `""` if none). |
| `expectedStatus` | Yes | Expected HTTP status code for a valid key (e.g. `200`). |
| `docsUrl` | Yes | Official `https://` API documentation URL proving the endpoint & domain. |

---

## Security Rules

Because a provider definition determines where a user's API key is sent, every PR is strictly checked against these rules:

- **Official domain only:** `validationUrl` must use the provider's official API domain matching `docsUrl`. Lookalike or third-party proxy domains are rejected.
- **`GET` only, header auth only:** Endpoints must be lightweight non-inference `GET` requests with the key sent in an HTTP header — never in the URL or query string.
- **No cross-host redirects:** Hedwig's validator blocks redirects to different hosts.
- **No real keys anywhere:** Never include real API keys in issues, PRs, tests, or screenshots.

---

## Verification Labels

- `Docs checked` — Maintainer verified the endpoint, header format, and domain against the official API docs.
- `Live tested` — Maintainer or contributor verified the endpoint against the live API using a real key (without sharing the key).

---

## Contributors & Sponsorships

Contributors who add or verify providers are credited in Hedwig release notes. Listed providers may later sponsor the project, though sponsorship never affects security review or inclusion.
