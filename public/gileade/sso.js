// Login único com a conta Gileade Games (PKCE S256), o mesmo dos outros jogos da plataforma.
import { PORTAL } from './nucleo.js';

export const JOGO_SLUG = 'noe-a-grande-missao';
const ESTADO = 'gge_sso_state';
const SEGREDO = 'gge_sso_verifier';

// O endereço da volta traz um código de uso único: sai da barra e do histórico assim que a página abre
export const PASSO = location.pathname.startsWith('/sso/') ? location.pathname.slice(5) : '';
const busca = PASSO ? location.search : '';
if (PASSO) history.replaceState(null, '', '/');

const base64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const aleatorio = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
const retorno = () => `${location.origin}/sso/retorno`;

/** Vai ao portal pedir a entrada. A página do jogo sai da tela. */
export async function irAoPortal() {
  const state = aleatorio();
  const verifier = aleatorio();
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  sessionStorage.setItem(ESTADO, state);
  sessionStorage.setItem(SEGREDO, verifier);
  const q = new URLSearchParams({ game: JOGO_SLUG, redirect_uri: retorno(), state, code_challenge: base64url(new Uint8Array(hash)), code_challenge_method: 'S256' });
  location.replace(`${PORTAL}/api/sso/authorize?${q}`);
}

/** Volta do portal: troca o código, que vale uma vez, pela entrada na conta. Rejeita se algo não confere. */
export async function receberVolta(entrarComToken) {
  const q = new URLSearchParams(busca);
  const esperado = sessionStorage.getItem(ESTADO);
  const verifier = sessionStorage.getItem(SEGREDO);
  sessionStorage.removeItem(ESTADO);
  sessionStorage.removeItem(SEGREDO);
  const code = q.get('code');
  if (!code || !verifier || !esperado || q.get('state') !== esperado) throw new Error('volta inválida');
  const r = await fetch(`${PORTAL}/api/sso/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, code_verifier: verifier, game: JOGO_SLUG, redirect_uri: retorno() })
  });
  const { customToken } = r.ok ? await r.json() : {};
  if (!customToken) throw new Error('entrada recusada');
  await entrarComToken(customToken);
}
