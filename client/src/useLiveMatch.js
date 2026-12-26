import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';

const addMessage = (list, message) =>
  list.some((m) => m.id === message.id) ? list : [...list, message].slice(-50);

export function useLiveMatch() {
  const [balls, setBalls] = useState([]);
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('connecting');
  const lastSeq = useRef(0);

  useEffect(() => {
    let socket;
    let timer;
    let stopped = false;

    function connect() {
      const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
      socket = new WebSocket(`${protocol}://${location.host}/ws?matchId=demo&since=${lastSeq.current}`);

      socket.onopen = () => {
        setStatus('live');
        api('/matches/demo/chat')
          .then((data) => setMessages((list) => data.messages.reduce(addMessage, list)))
          .catch(() => {});
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'chat') setMessages((list) => addMessage(list, data));
        if (data.type === 'ball' && data.seq > lastSeq.current) {
          lastSeq.current = data.seq;
          setBalls((list) => [...list, data].slice(-60));
        }
      };

      socket.onclose = () => {
        if (stopped) return;
        setStatus('reconnecting');
        timer = setTimeout(connect, 1500);
      };
    }

    connect();
    return () => {
      stopped = true;
      clearTimeout(timer);
      socket.close();
    };
  }, []);

  return { balls, messages, status };
}