// StamChatten realtime server skeleton (Node + ws). Backend moves to X280 later.
import { WebSocketServer } from 'ws';
import { parseChatInput } from '../../shared/protocol.js';
const port = Number(process.env.PORT || 8787);
const wss = new WebSocketServer({ port });
const clients = new Map(); let seq = 0;
wss.on('connection', (ws) => {
  const id = ++seq; const name = `Gæst${id}`;
  clients.set(ws, { id, name, x: 0, z: 0 });
  ws.send(JSON.stringify({ type: 'welcome', id, name }));
  broadcast({ type: 'join', id, name });
  ws.on('message', (raw) => {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    const me = clients.get(ws); if (!me) return;
    if (msg.type === 'move') { me.x = msg.x; me.z = msg.z; broadcast({ type: 'move', id, x: me.x, z: me.z }, ws); }
    if (msg.type === 'chat') { const p = parseChatInput(msg.text); if (p) broadcast({ ...p, from: me.name, id }); }
  });
  ws.on('close', () => { clients.delete(ws); broadcast({ type: 'leave', id }); });
});
function broadcast(obj, except) { const s = JSON.stringify(obj); for (const c of wss.clients) if (c !== except && c.readyState === 1) c.send(s); }
console.log(`StamChatten server listening on ws://localhost:${port}`);
