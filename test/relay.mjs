import {Aedes} from 'aedes';import {WebSocketServer,createWebSocketStream} from 'ws';import http from 'http';import fs from 'fs';
const ae=await Aedes.createBroker();new WebSocketServer({port:8787}).on('connection',(w,q)=>ae.handle(createWebSocketStream(w),q));const LAG=+process.env.LAG||0;if(LAG)ae.authorizePublish=(c,p,cb)=>setTimeout(()=>cb(null),LAG+Math.random()*LAG*.5);
const ty={html:'text/html',css:"text/css",js:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2',webmanifest:'application/manifest+json'};
http.createServer((q,r)=>{const p='dist-test'+(q.url.split('?')[0].replace(/\/$/,'/index.html'));if(!fs.existsSync(p)){r.writeHead(404);return r.end()}const b=fs.readFileSync(p);r.writeHead(200,{'content-type':ty[p.split('.').pop()]||'text/plain'});r.end(b)}).listen(8080)
