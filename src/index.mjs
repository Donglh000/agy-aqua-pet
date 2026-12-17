import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INJECT_PAYLOAD, REMOVE_PAYLOAD, PAYLOAD_VERSION } from './payload.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PID_FILE = join(HERE, '..', 'watch.pid');

function isProcessAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function readRunningWatchPid() {
  try {
    if (!existsSync(PID_FILE)) return null;
    const pid = Number(readFileSync(PID_FILE, 'utf8').trim());
    return isProcessAlive(pid) ? pid : null;
  } catch {
    return null;
  }
}

function findCdpPort() {
  const candidates = [
    join(process.env.APPDATA || '', 'Antigravity', 'DevToolsActivePort'),
    join(process.env.LOCALAPPDATA || '', 'Antigravity', 'DevToolsActivePort'),
    join(process.env.USERPROFILE || '', '.gemini', 'antigravity', 'DevToolsActivePort')
  ];
  for (const p of candidates) {
    if (p && existsSync(p)) {
      const lines = readFileSync(p, 'utf8').trim().split(/\r?\n/);
      const port = Number(lines[0]);
      if (Number.isInteger(port) && port > 0 && port < 65536) return port;
    }
  }
  return null;
}

async function listPageTargets(port) {
  const res = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const targets = await res.json();
  return targets.filter(t => t.type === 'page' && t.webSocketDebuggerUrl && /^https?:\/\/(?:127\.0\.0\.1|localhost):/i.test(String(t.url || '')));
}

function evalInTarget(wsUrl, expression) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const timer = setTimeout(() => {
      try { ws.close(); } catch {}
      reject(new Error('CDP evaluate timeout'));
    }, 4000);
    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: { expression, returnByValue: true }
      }));
    });
    ws.addEventListener('message', (ev) => {
      try {
        const msg = JSON.parse(String(ev.data));
        if (msg.id === 1) {
          clearTimeout(timer);
          const done = () => {
            if (msg.result?.exceptionDetails) {
              reject(new Error(msg.result.exceptionDetails.text || 'Eval exception'));
            } else {
              resolve(msg.result?.result?.value);
            }
          };
          ws.addEventListener('close', done, { once: true });
          ws.close();
        }
      } catch {}
    });
    ws.addEventListener('error', (err) => {
      clearTimeout(timer);
      reject(err?.error || new Error('WebSocket error'));
    });
  });
}

const PROBE_EXPR = '(globalThis.__agyTypingFx && globalThis.__agyTypingFx.alive) ? globalThis.__agyTypingFx.version : null';

async function runOnce(mode, quiet = false, probeFirst = false) {
  const port = findCdpPort();
  if (!port) {
    if (!quiet) console.error('[agy-typing-fx] 未检测到 Antigravity DevToolsActivePort，请确认 Antigravity 正在运行。');
    return { ok: false, count: 0 };
  }
  const targets = await listPageTargets(port);
  const expr = mode === 'remove' ? REMOVE_PAYLOAD : INJECT_PAYLOAD;
  const results = [];
  for (const t of targets) {
    try {
      if (probeFirst && mode === 'inject') {
        const curVer = await evalInTarget(t.webSocketDebuggerUrl, PROBE_EXPR);
        if (curVer === PAYLOAD_VERSION) {
          results.push({ title: t.title, url: t.url, result: { status: 'already-active', version: curVer } });
          continue;
        }
      }
      const val = await evalInTarget(t.webSocketDebuggerUrl, expr);
      results.push({ title: t.title, url: t.url, result: val });
    } catch (err) {
      results.push({ title: t.title, error: err?.message || String(err) });
    }
  }
  return { ok: true, port, count: targets.length, results };
}

const cmd = process.argv[2] || 'inject';

if (cmd === 'inject' || cmd === 'remove') {
  const out = await runOnce(cmd, false);
  console.log(JSON.stringify(out, null, 2));
  if (!out.ok) process.exitCode = 1;
} else if (cmd === 'stop') {
  const pid = readRunningWatchPid();
  if (pid) {
    try {
      process.kill(pid);
      console.log(`[agy-typing-fx] 已停止后台守护进程 (PID ${pid})`);
    } catch (err) {
      console.error(`[agy-typing-fx] 停止进程失败: ${err?.message || err}`);
    }
  } else {
    console.log('[agy-typing-fx] 当前没有运行中的后台守护进程');
  }
  try { unlinkSync(PID_FILE); } catch {}
} else if (cmd === 'watch') {
  const existing = readRunningWatchPid();
  if (existing && existing !== process.pid) {
    console.log(`[agy-typing-fx] 后台守护已在运行 (PID ${existing})，跳过重复启动。`);
  } else {
    writeFileSync(PID_FILE, String(process.pid), 'utf8');
    const cleanupPid = () => {
      try {
        if (existsSync(PID_FILE) && Number(readFileSync(PID_FILE, 'utf8').trim()) === process.pid) {
          unlinkSync(PID_FILE);
        }
      } catch {}
    };
    process.on('exit', cleanupPid);
    process.on('SIGINT', () => { cleanupPid(); process.exit(0); });
    process.on('SIGTERM', () => { cleanupPid(); process.exit(0); });

    console.log(`[agy-typing-fx v${PAYLOAD_VERSION}] 常驻守护已启动 (PID ${process.pid})，每 3 秒自动检测 Antigravity...`);
    let ticking = false;
    const tick = async () => {
      if (ticking) return;
      ticking = true;
      try {
        const out = await runOnce('inject', true, true);
        if (out.ok) {
          const newly = out.results.filter(r => r.result?.status === 'injected').length;
          if (newly > 0) console.log(`[${new Date().toLocaleTimeString()}] 已注入 ${newly} 个窗口 (端口 ${out.port})`);
        }
      } catch {} finally {
        ticking = false;
      }
    };
    await tick();
    setInterval(tick, 3000);
  }
} else {
  console.log('Usage: node index.mjs [inject | watch | stop | remove]');
}
