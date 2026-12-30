import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STITCH_DIR = path.join(__dirname, 'stitch_no_a_grande');

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const ROUTES = {
  '/arca-hub/TelaDaArca.html': 'tela_da_arca_centro_de_jornada_e_animais_resgatados/code.html',
  '/mapa-mundos/MapaDeMundos.html': 'mapa_de_mundos_sele_o_de_fases/code.html',
  '/mundo-1-mapas/MapasMundo1.html': 'mundo_1_mapas_das_fases_1_1_a_1_5/code.html',
  '/mundo-2-mapas/MapasMundo2.html': 'mundo_2_mapas_das_fases_2_1_a_2_5/code.html',
  '/mundo-3-mapas/MapasMundo3.html': 'mundo_3_mapas_das_fases_3_1_a_3_5/code.html',
  '/mundo-4-mapas/MapasMundo4.html': 'mundo_4_mapas_das_fases_4_1_a_4_5/code.html',
  '/mundo-5-mapas/MapasMundo5.html': 'mundo_5_mapas_das_fases_5_1_a_5_5/code.html',
  '/fase-1-floresta/Fase1AFloresta.html': 'fase_1_a_floresta_jog_vel/code.html',
  '/fase-1-2-macaco/Fase1_2Macaco.html': 'fase_1_2_o_macaco_jog_vel/code.html',
  '/fase-1-3-onca/Fase1_3Onca.html': 'fase_1_3_a_on_a_jog_vel/code.html',
  '/fase-1-4-preguica/Fase1_4Preguica.html': 'fase_1_4_a_pregui_a_jog_vel/code.html',
  '/fase-1-5-arara/Fase1_5Arara.html': 'fase_1_5_a_arara_e_o_javali_alfa_jog_vel/code.html',
  '/fase-2-deserto/Fase2ODeserto.html': 'mundo_2_o_deserto_2_1_a_2_5_jog_vel/code.html',
  '/fase-2-2-escorpiao/Fase2_2Escorpiao.html': 'fase_2_2_o_escorpi_o_na_caverna_jog_vel/code.html',
  '/fase-2-3-lagarto/Fase2_3Lagarto.html': 'fase_2_3_o_lagarto_das_dunas_jog_vel/code.html',
  '/fase-2-4-suricato/Fase2_4Suricato.html': 'fase_2_4_o_suricato_dos_t_neis_jog_vel/code.html',
  '/fase-2-5-raposa/Fase2_5Raposa.html': 'fase_2_5_a_raposa_e_o_escorpi_o_gigante_jog_vel/code.html',
  '/fase-3-montanhas/Fase3AsMontanhas.html': 'mundo_3_as_montanhas_3_1_a_3_5_jog_vel/code.html',
  '/fase-3-2-cabra/Fase3_2Cabra.html': 'fase_3_2_a_cabra_mont_s_e_os_abismos_jog_vel/code.html',
  '/fase-3-3-carneiro/Fase3_3Carneiro.html': 'fase_3_3_o_carneiro_e_os_ventos_fortes_jog_vel/code.html',
  '/fase-3-4-puma/Fase3_4Puma.html': 'fase_3_4_o_puma_das_cavernas_jog_vel/code.html',
  '/fase-3-5-condor/Fase3_5Condor.html': 'fase_3_5_o_condor_e_a_guia_gigante_jog_vel/code.html',
  '/fase-4-neve/Fase4ANeve.html': 'mundo_4_a_neve_4_1_urso_polar_jog_vel/code.html',
  '/fase-4-2-raposa-artico/Fase4_2RaposaArtico.html': 'fase_4_2_a_raposa_do_rtico_e_a_nevasca_jog_vel/code.html',
  '/fase-4-3-lobo/Fase4_3Lobo.html': 'fase_4_3_o_lobo_das_cavernas_geladas_jog_vel/code.html',
  '/fase-4-4-foca/Fase4_4Foca.html': 'fase_4_4_a_foca_e_o_mar_congelado_jog_vel/code.html',
  '/fase-4-5-pinguim/Fase4_5Pinguim.html': 'fase_4_5_o_pinguim_e_o_guardi_o_do_gelo_jog_vel/code.html',
  '/fase-5-oceano/Fase5OOceano.html': 'fase_5_1_o_oceano_tartaruga_marinha/code.html',
  '/fase-5-2-golfinho/Fase5_2Golfinho.html': 'fase_5_2_o_golfinho_das_correntes/code.html',
  '/fase-5-3-cavalo-marinho/Fase5_3CavaloMarinho.html': 'fase_5_3_o_cavalo_marinho_do_jardim_de_corais/code.html',
  '/fase-5-4-polvo/Fase5_4Polvo.html': 'fase_5_4_o_polvo_das_cavernas_profundas/code.html',
  '/fase-5-5-baleia/Fase5_5Baleia.html': 'fase_5_5_a_baleia_e_o_guardi_o_do_oceano/code.html',
};

const app = express();
app.disable('x-powered-by');

// Versão publicada, para "Procurar atualizações". No build, scripts/gerar-versao.mjs grava public/versao.json.
app.get('/versao.json', (_req, res) => {
  const arquivo = path.join(__dirname, 'public', 'versao.json');
  res.setHeader('Cache-Control', 'no-store');
  if (fs.existsSync(arquivo)) res.sendFile(arquivo);
  else res.json({ versao: 'local', data: null, ambiente: 'local' });
});

// Bancada de teste (tamanhos de tela, toque e controle simulados): nunca em produção.
if (process.env.VERCEL_ENV !== 'production') {
  app.get('/bancada', (_req, res) => res.sendFile(path.join(__dirname, 'tools', 'bancada.html')));
}

app.get('/manifest.webmanifest', (_req, res) => {
  res.type('application/manifest+json');
  res.sendFile(path.join(__dirname, 'public', 'manifest.webmanifest'));
});
app.get('/sw.js', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Service-Worker-Allowed', '/');
  res.sendFile(path.join(__dirname, 'public', 'sw.js'));
});
app.use(express.static(path.join(__dirname, 'public')));
app.use('/stitch_no_a_grande', express.static(STITCH_DIR));
app.use('/src/assets/images', express.static(path.join(__dirname, 'src', 'assets', 'images')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'shell.html'));
});

// Ida e volta do login da conta Gileade Games: a mesma casca, que lê o endereço (public/gileade/conta.js)
app.get(['/sso/iniciar', '/sso/retorno'], (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.sendFile(path.join(__dirname, 'public', 'shell.html'));
});

for (const [routePath, relativeFile] of Object.entries(ROUTES)) {
  const fullPath = path.join(STITCH_DIR, relativeFile);
  if (fs.existsSync(fullPath)) {
    app.get(routePath, (_req, res) => {
      res.sendFile(fullPath);
    });
  }
}

for (const code of ['1-S', '2-S', '3-S', '4-S', '5-S']) {
  app.get(`/sub-fase/${code}`, (_req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'substage.html'));
  });
}

app.use((_req, res) => {
  res.redirect('/');
});

app.listen(PORT, HOST, () => {
  console.log(`Noé: A Grande Missão server listening on http://${HOST}:${PORT}`);
});
