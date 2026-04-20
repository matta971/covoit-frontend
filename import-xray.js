const fs = require('fs');
const path = require('path');
const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

const reportFile = path.resolve(
  process.cwd(),
  process.env.XRAY_REPORT_FILE || 'test-results/xray-report.xml',
);

const clientId = process.env.XRAY_CLIENT_ID;
const clientSecret = process.env.XRAY_CLIENT_SECRET;
const projectKey = process.env.XRAY_PROJECT_KEY;
const testExecKey = process.env.XRAY_TEST_EXECUTION_KEY;
const testPlanKey = process.env.XRAY_TEST_PLAN_KEY;
const testEnvironments = process.env.XRAY_TEST_ENVIRONMENTS;
const revision = process.env.XRAY_REVISION;
const fixVersion = process.env.XRAY_FIX_VERSION;

const authUrl =
  process.env.XRAY_AUTH_URL || 'https://xray.cloud.getxray.app/api/v2/authenticate';
const importUrl =
  process.env.XRAY_IMPORT_URL || 'https://xray.cloud.getxray.app/api/v2/import/execution/junit';

function log(message) {
  process.stdout.write(`${message}\n`);
}

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

if (!fs.existsSync(reportFile)) {
  fail(`[xray] Report file not found: ${reportFile}`);
}

if (!clientId || !clientSecret) {
  log('[xray] XRAY_CLIENT_ID / XRAY_CLIENT_SECRET not set. Skipping Xray import.');
  process.exit(0);
}

if (!projectKey && !testExecKey) {
  log('[xray] XRAY_PROJECT_KEY or XRAY_TEST_EXECUTION_KEY is required. Skipping Xray import.');
  process.exit(0);
}

async function authenticate() {
  const response = await axios.post(
    authUrl,
    {
      client_id: clientId,
      client_secret: clientSecret,
    },
    {
      headers: { 'Content-Type': 'application/json' },
    },
  );

  if (typeof response.data === 'string') {
    return response.data.replace(/^"|"$/g, '');
  }

  return response.data;
}

async function importResults(token, xmlPayload) {
  const params = new URLSearchParams();

  if (projectKey) params.set('projectKey', projectKey);
  if (testExecKey) params.set('testExecKey', testExecKey);
  if (testPlanKey) params.set('testPlanKey', testPlanKey);
  if (testEnvironments) params.set('testEnvironments', testEnvironments);
  if (revision) params.set('revision', revision);
  if (fixVersion) params.set('fixVersion', fixVersion);

  const url = params.size ? `${importUrl}?${params.toString()}` : importUrl;

  return axios.post(url, xmlPayload, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'text/xml',
    },
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
  });
}

async function main() {
  const xmlPayload = fs.readFileSync(reportFile, 'utf8');
  log(`[xray] Using report: ${reportFile}`);

  const token = await authenticate();
  log('[xray] Authenticated with Xray Cloud.');

  const response = await importResults(token, xmlPayload);
  log(`[xray] Import completed with status ${response.status}.`);

  if (response.data) {
    if (typeof response.data === 'string') {
      log(response.data);
    } else {
      log(JSON.stringify(response.data, null, 2));
    }
  }
}

main().catch((error) => {
  if (error.response) {
    const body =
      typeof error.response.data === 'string'
        ? error.response.data
        : JSON.stringify(error.response.data, null, 2);
    fail(`[xray] Import failed: ${error.response.status}\n${body}`);
  }

  fail(`[xray] Import failed: ${error.message}`);
});
