import { WebSocketServer, WebSocket } from 'ws';
import { MATCH_ID, ballsAfter, onBall } from './sim/match.js';

export function attachWebSocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 1024 });

  wss.on('connection', (socket, req) => {
    socket.on('error', () => {});
    const params = new URL(req.url, 'http://localhost').searchParams;
    if (params.get('matchId') !== MATCH_ID) return socket.close(1008, 'Unknown match');

    socket.isAlive = true;
    socket.on('pong', () => {
      socket.isAlive = true;
    });

    const since = Number(params.get('since'));
    if (params.has('since') && Number.isInteger(since)) {
      for (const ball of ballsAfter(since)) socket.send(JSON.stringify(ball));
    }
  });

  onBall((ball) => {
    const text = JSON.stringify(ball);
    for (const socket of wss.clients) {
      if (socket.readyState !== WebSocket.OPEN) continue;
      if (socket.bufferedAmount > 1_000_000) socket.terminate();
      else socket.send(text);
    }
  });

  setInterval(() => {
    for (const socket of wss.clients) {
      if (!socket.isAlive) {
        socket.terminate();
        continue;
      }
      socket.isAlive = false;
      socket.ping();
    }
  }, 30_000);
}