import {joinRoom as nostr,getRelaySockets as ns} from 'trystero';
import {joinRoom as mqtt,getRelaySockets as ms} from '@trystero-p2p/mqtt';
export const strategies=[{join:nostr,sockets:ns,config:{}},{join:mqtt,sockets:ms,config:{}}];
