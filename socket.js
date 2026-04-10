import { io } from 'socket.io-client';

const socket = io('/', {
    path: '/socket.io',
    autoConnect: true,
    reconnection: true,
});

export default socket;
