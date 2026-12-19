// 시험용 가짜 재미나이 API: 어떤 요청에도 argv[2] 그림을 돌려주고, 받은 프롬프트는 argv[3] 에 적는다. 포트 argv[4]
import { createServer } from 'node:http'; import { readFileSync, writeFileSync } from 'node:fs';
const [pic, asked, port] = process.argv.slice(2);
createServer((q, r) => { let b = ''; q.on('data', (d) => (b += d)); q.on('end', () => {
  writeFileSync(asked, JSON.parse(b).contents[0].parts[0].text);
  r.setHeader('Content-Type', 'application/json');
  r.end(JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: readFileSync(pic).toString('base64') } }] } }] }));
}); }).listen(+port, '127.0.0.1', () => console.log('ready'));
