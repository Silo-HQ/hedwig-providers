import fs from 'node:fs';
import path from 'node:path';

const providersDir = path.resolve(process.cwd(), 'providers');

if (!fs.existsSync(providersDir)) {
  console.error('Missing providers/ directory.');
  process.exit(1);
}

const entries = fs.readdirSync(providersDir).sort();
const jsonFiles = entries.filter((name) => name.endsWith('.json'));

if (entries.length !== jsonFiles.length) {
  const nonJson = entries.filter((name) => !name.endsWith('.json'));
  console.error(`Non-JSON files found in providers/: ${nonJson.join(', ')}`);
  process.exit(1);
}

if (jsonFiles.length === 0) {
  console.error('No provider JSON files found in providers/.');
  process.exit(1);
}

const REQUIRED_KEYS = [
  'name',
  'envVar',
  'color',
  'validationUrl',
  'headerName',
  'headerPrefix',
  'expectedStatus',
  'docsUrl',
];

const seenNames = new Map();
const seenEnvVars = new Map();
const seenUrls = new Map();

let hasError = false;

function fail(file, msg) {
  console.error(`[${file}] ${msg}`);
  hasError = true;
}

for (const file of jsonFiles) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/.test(file)) {
    fail(file, 'Filename must be lowercase kebab-case ending in .json (e.g. together-ai.json).');
  }

  const fullPath = path.join(providersDir, file);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    fail(file, `Invalid JSON: ${err.message}`);
    continue;
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    fail(file, 'Root value must be a JSON object.');
    continue;
  }

  for (const key of REQUIRED_KEYS) {
    if (!(key in data)) {
      fail(file, `Missing required field "${key}".`);
    }
  }

  const extraKeys = Object.keys(data).filter((k) => !REQUIRED_KEYS.includes(k));
  if (extraKeys.length > 0) {
    fail(file, `Unexpected field(s): ${extraKeys.join(', ')}`);
  }

  if (typeof data.name !== 'string' || data.name.trim().length === 0) {
    fail(file, '"name" must be a non-empty string.');
  } else {
    const norm = data.name.trim().toLowerCase();
    if (seenNames.has(norm)) {
      fail(file, `Duplicate provider name "${data.name}" (already in ${seenNames.get(norm)}).`);
    } else {
      seenNames.set(norm, file);
    }
  }

  if (typeof data.envVar !== 'string' || !/^[A-Z][A-Z0-9_]*$/.test(data.envVar)) {
    fail(file, '"envVar" must match ^[A-Z][A-Z0-9_]*$ (e.g. OPENAI_API_KEY).');
  } else if (seenEnvVars.has(data.envVar)) {
    fail(file, `Duplicate envVar "${data.envVar}" (already in ${seenEnvVars.get(data.envVar)}).`);
  } else {
    seenEnvVars.set(data.envVar, file);
  }

  if (typeof data.color !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(data.color)) {
    fail(file, '"color" must be a 6-digit hex color like "#10A37F".');
  }

  if (typeof data.headerName !== 'string' || data.headerName.trim().length === 0) {
    fail(file, '"headerName" must be a non-empty HTTP header name.');
  }

  if (typeof data.headerPrefix !== 'string') {
    fail(file, '"headerPrefix" must be a string (use "" if no prefix).');
  }

  if (!Number.isInteger(data.expectedStatus) || data.expectedStatus < 200 || data.expectedStatus > 299) {
    fail(file, '"expectedStatus" must be a 2xx integer (e.g. 200).');
  }

  for (const urlField of ['validationUrl', 'docsUrl']) {
    if (typeof data[urlField] !== 'string') {
      fail(file, `"${urlField}" must be a string.`);
      continue;
    }
    let parsed;
    try {
      parsed = new URL(data[urlField]);
    } catch {
      fail(file, `"${urlField}" is not a valid URL.`);
      continue;
    }
    if (parsed.protocol !== 'https:') {
      fail(file, `"${urlField}" must use https://.`);
    }
    if (parsed.username || parsed.password) {
      fail(file, `"${urlField}" must not contain embedded credentials.`);
    }
    if (urlField === 'validationUrl') {
      if (parsed.search) {
        fail(file, '"validationUrl" must not contain query parameters; send keys in headers.');
      }
      const normUrl = parsed.origin + parsed.pathname;
      if (seenUrls.has(normUrl)) {
        fail(file, `Duplicate validationUrl "${normUrl}" (already in ${seenUrls.get(normUrl)}).`);
      } else {
        seenUrls.set(normUrl, file);
      }
    }
  }
}

if (hasError) {
  process.exit(1);
}

console.log(`Validated ${jsonFiles.length} provider file(s) successfully.`);
