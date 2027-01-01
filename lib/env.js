import "server-only"; // a client component importing this file fails the build
// Server-only helper: read a required env var or fail with a clear message.
export function requireEnv(name) {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(
      `Missing environment variable ${name}. Add it to .env (see .env.example) and restart \`npm run dev\`.`
    );
  }
  return value.trim();
}
