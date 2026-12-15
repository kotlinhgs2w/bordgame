import {io,type Socket} from 'socket.io-client';
import {getToken} from './api';
export function connectRealtime():Socket{
 const url=import.meta.env.VITE_SOCKET_URL||window.location.origin;
 return io(url,{path:'/socket.io',auth:{token:getToken()},transports:['websocket','polling']});
}
