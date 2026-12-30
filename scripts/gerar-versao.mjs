// Grava public/versao.json no build: commit (7 letras), data da publicação e ambiente.
import { writeFileSync } from 'node:fs';
const versao = (process.env.VERCEL_GIT_COMMIT_SHA || 'local').slice(0, 7);
const dados = { versao, data: new Date().toISOString(), ambiente: process.env.VERCEL_ENV || 'local' };
writeFileSync(new URL('../public/versao.json', import.meta.url), JSON.stringify(dados));
console.log('versao.json', dados);
