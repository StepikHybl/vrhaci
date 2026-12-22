import {createWsRelayServer} from '@trystero-p2p/ws-relay/server';import http from 'http';import fs from 'fs';
createWsRelayServer({port:8787});
const ty={html:'text/html',css:"text/css",js:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2',webmanifest:'application/manifest+json'};
http.createServer((q,r)=>{const p='dist-test'+(q.url.split('?')[0].replace(/\/$/,'/index.html'));if(!fs.existsSync(p)){r.writeHead(404);return r.end()}const b=fs.readFileSync(p);r.writeHead(200,{'content-type':ty[p.split('.').pop()]||'text/plain'});r.end(b)}).listen(8080)
