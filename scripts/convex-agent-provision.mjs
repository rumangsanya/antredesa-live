// Official Convex agent flow (https://convex.dev/auth.md):
// register anonymous -> exchange assertion -> provision project -> deploy key.
// Secrets are stored in ~/.config/convex-agent/ (0600), never printed or committed.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const dir = join(homedir(), ".config", "convex-agent");
mkdirSync(dir, { recursive: true, mode: 0o700 });
const regPath = join(dir, "registration.json");
const keyPath = join(dir, "deploy-key.txt");
const infoPath = join(dir, "provision.json");

async function req(url, opts = {}) {
  const r = await fetch(url, opts);
  const text = await r.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  if (!r.ok) throw new Error(`${url} -> ${r.status} ${JSON.stringify(json).slice(0, 300)}`);
  return json;
}

let reg;
if (existsSync(regPath)) {
  reg = JSON.parse(readFileSync(regPath, "utf8"));
  console.log("registration: reusing stored anonymous registration");
} else {
  reg = await req("https://auth.convex.dev/agent/identity", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "anonymous" }),
  });
  writeFileSync(regPath, JSON.stringify(reg), { mode: 0o600 });
  console.log("registration: created anonymous agent identity");
}

const assertion = reg.identity?.assertion;
if (!assertion) throw new Error("no identity.assertion in registration");

const cred = await req("https://auth.convex.dev/oauth2/token", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  }),
});
const token = cred.access_token;
if (!token) throw new Error("no access_token in exchange response");
const auth = { Authorization: `Bearer ${token}` };

const provision = await req("https://api.convex.dev/api/agents/provision", {
  method: "POST",
  headers: auth,
});
const deployment = provision.deployment;
console.log("project:", JSON.stringify(provision.project));
console.log("deployment:", deployment.name, deployment.deploymentUrl);
console.log("expiresAt:", new Date(deployment.expiresAt).toISOString());
writeFileSync(infoPath, JSON.stringify(provision, null, 2), { mode: 0o600 });

const key = await req(
  `https://api.convex.dev/v1/deployments/${deployment.name}/create_deploy_key`,
  {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "agent",
      allowedActions: ["deployment:deploy", "deployment:env:view", "deployment:env:write", "deployment:functions:runInternalQueries", "deployment:functions:runInternalMutations", "deployment:functions:runInternalActions"],
    }),
  }
);
if (!key.deployKey) throw new Error("no deployKey in response: " + JSON.stringify(key).slice(0, 200));
writeFileSync(keyPath, key.deployKey, { mode: 0o600 });
console.log("deploy key: stored (1h lifetime), not printed");
console.log("DEPLOYMENT_URL=" + deployment.deploymentUrl);
console.log("DEPLOYMENT_NAME=" + deployment.name);
