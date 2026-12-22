import {joinRoom,getRelaySockets} from '@trystero-p2p/ws-relay';
export const strategies=[{join:joinRoom,sockets:getRelaySockets,config:{relayConfig:{urls:['ws://localhost:8787']}}}];
