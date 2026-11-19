#!/usr/bin/env node
/**
 * `npm run dev` launcher — keeps exactly one dev server (and its helper processes) alive.
 *
 * Why: Next/Turbopack starts several Node processes (the server plus PostCSS workers). On
 * Windows, when a run doesn't end cleanly (terminal killed, crash, VS Code "kill terminal"),
 * those children are left running with no parent. Every new `next dev` adds more, until memory
 * fills up (hundreds were found once).
 *
 * What it does:
 *   1. Stops any dev-server processes of THIS project still running from earlier runs
 *      (other projects, and builds/scripts in this one, are not touched).
 *   2. Starts `next dev` (extra arguments are passed through, e.g. `npm run dev -- -p 3001`).
 *   3. On Ctrl+C / closing the terminal / exit, kills the whole process tree it started.
 *
 * `npm run dev:stop` (this script with --stop) only does step 1.
 */
import { spawn, spawnSync, execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWindows = process.platform === "win32";
const stopOnly = process.argv.includes("--stop");
const passThrough = process.argv.slice(2).filter((arg) => arg !== "--stop");

const normalize = (s) => s.toLowerCase().replace(/[\\/]+/g, "/");

/**
 * Is this command line part of a dev server for THIS project? Three kinds of process make one up:
 *   …/node_modules/.bin/../next/dist/bin/next" dev     the `next dev` launcher
 *   …/node_modules/next/dist/server/lib/start-server.js the server itself
 *   …/.next/dev/build/postcss.js <port>                CSS workers
 * A `next build`, `tsc` or anything else in the folder is left alone.
 */
function isDevServerProcess(cmd) {
  const c = normalize(cmd);
  return (
    c.includes(normalize(projectDir)) &&
    (/next["']?\s+dev\b/.test(c) || c.includes("/next/dist/server/lib/start-server.js") || c.includes("/.next/dev/"))
  );
}

/** This project's dev-server processes (never this script itself). */
function projectProcesses() {
  let rows = [];
  try {
    if (isWindows) {
      const json = execFileSync(
        "powershell.exe",
        [
          "-NoProfile",
          "-NonInteractive",
          "-Command",
          "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Select-Object ProcessId,CommandLine | ConvertTo-Json -Compress",
        ],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true },
      ).trim();
      const parsed = json ? JSON.parse(json) : [];
      rows = (Array.isArray(parsed) ? parsed : [parsed]).map((p) => ({ pid: p.ProcessId, cmd: p.CommandLine || "" }));
    } else {
      const out = execFileSync("ps", ["-eo", "pid=,args="], { encoding: "utf8" });
      rows = out
        .split("\n")
        .map((line) => line.trim().match(/^(\d+)\s+(.*)$/))
        .filter(Boolean)
        .map(([, pid, cmd]) => ({ pid: Number(pid), cmd }))
        .filter(({ cmd }) => /\bnode\b/.test(cmd));
    }
  } catch {
    return []; // listing failed — just start normally
  }
  return rows.filter(({ pid, cmd }) => pid !== process.pid && pid !== process.ppid && isDevServerProcess(cmd));
}

function killTree(pid) {
  try {
    if (isWindows) spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
    else process.kill(pid, "SIGKILL");
  } catch {
    // already gone
  }
}

function stopLeftovers() {
  const leftovers = projectProcesses();
  for (const { pid } of leftovers) killTree(pid);
  if (leftovers.length) {
    console.log(`[dev] Stopped ${leftovers.length} leftover Node process${leftovers.length === 1 ? "" : "es"} from an earlier run.`);
  }
  return leftovers.length;
}

const stopped = stopLeftovers();
if (stopOnly) {
  if (!stopped) console.log("[dev] No dev server processes were running for this project.");
  process.exit(0);
}

const nextBin = path.join(projectDir, "node_modules", "next", "dist", "bin", "next");
const child = spawn(process.execPath, [nextBin, "dev", ...passThrough], {
  cwd: projectDir,
  stdio: "inherit",
  env: process.env,
});

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  if (child.exitCode === null) killTree(child.pid);
  process.exit(code);
}

child.on("exit", (code) => {
  // Next has exited on its own — make sure none of its helpers outlive it.
  if (!shuttingDown) {
    shuttingDown = true;
    stopLeftovers();
    process.exit(code ?? 0);
  }
});

// Ctrl+C, terminal closed (SIGHUP on Windows too), or a normal kill.
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"]) {
  process.on(signal, () => shutdown(0));
}
process.on("exit", () => {
  if (child.exitCode === null) killTree(child.pid);
});
