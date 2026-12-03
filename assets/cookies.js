/* Clínica Dental One · consentimiento de cookies.
   Mismo archivo en la web y en las dos landings: si se cambia uno, copiar a los otros.

   - La elección se guarda en localStorage (do_cookies_v1) y se vuelve a pedir a los 12 meses.
   - Mapas: Google Maps solo se carga con consentimiento. Sin él, #mapBox muestra el
     botón #mapBtn, que pide permiso solo para el mapa.
   - Analítica y marketing: preparados para GA4 y el Pixel de Meta. Cuando se instalen,
     poner su categoría a true en ACTIVAS y escuchar DOCookies.on(estado => ...). */
(() => {
  'use strict';

  const KEY = 'do_cookies_v1';
  const VIGENCIA = 365 * 24 * 60 * 60 * 1000;
  const ACTIVAS = { analitica: false, marketing: false };
  const MAPA = 'https://www.google.com/maps?q=Calle%20Aviador%20Zorita%205,%2028020%20Madrid&output=embed';

  const CATS = [
    { id: 'mapas', t: 'Mapas', d: 'Google Maps, para ver dónde está la clínica. Google puede instalar cookies.' },
    { id: 'analitica', t: 'Analítica', d: 'Google Analytics, para saber cuántas personas visitan la web y qué páginas funcionan mejor.' },
    { id: 'marketing', t: 'Marketing', d: 'Pixel de Meta, para medir los anuncios de Facebook e Instagram.' },
  ].filter(c => c.id === 'mapas' || ACTIVAS[c.id]);

  let estado = null;
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Date.now() - new Date(s.fecha).getTime() < VIGENCIA) estado = s;
  } catch (e) { /* sin almacenamiento: se vuelve a preguntar */ }

  const oyentes = [];
  const guardar = elegido => {
    estado = { mapas: false, analitica: false, marketing: false, ...elegido, fecha: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch (e) { /* solo para esta visita */ }
    cerrar();
    aplicar();
    oyentes.forEach(f => f(estado));
  };

  /* ── Mapa ── */
  const cargarMapa = () => {
    const box = document.getElementById('mapBox');
    if (!box || box.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.title = 'Ubicación de Clínica Dental One en Calle Aviador Zorita 5, Madrid';
    f.src = MAPA;
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    box.replaceChildren(f);
  };
  const aplicar = () => { if (estado && estado.mapas) cargarMapa(); };

  /* ── Estilos (propios, para funcionar igual en las tres webs) ── */
  const css = `
.ck{position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:1000;display:flex;justify-content:center;pointer-events:none;font-family:'DM Sans',system-ui,-apple-system,'Segoe UI',sans-serif}
.ck__box{pointer-events:auto;width:min(620px,100%);background:#fff;color:#1A1A1A;border:1px solid #E8E8E8;border-radius:18px;box-shadow:0 18px 50px rgba(26,26,26,.18);padding:1.3rem 1.4rem;max-height:calc(100vh - 2rem);overflow:auto}
.ck__t{font-weight:700;font-size:1.02rem;margin:0 0 .4rem}
.ck__p{font-size:.9rem;line-height:1.55;color:#5C5C5C;margin:0}
.ck__p a{color:#C44E1F;font-weight:700;text-decoration:underline}
.ck__cats{display:grid;gap:.6rem;margin:1rem 0 0}
.ck__cat{display:flex;gap:.75rem;align-items:flex-start;padding:.75rem .85rem;border:1px solid #E8E8E8;border-radius:12px;font-size:.88rem;color:#5C5C5C;cursor:pointer}
.ck__cat b{display:block;color:#1A1A1A;font-size:.92rem}
.ck__cat input{margin-top:.2rem;width:18px;height:18px;accent-color:#C44E1F;flex-shrink:0}
.ck__btns{display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem;margin-top:1.1rem}
.ck__btn{font:inherit;font-weight:700;font-size:.9rem;padding:.75rem .5rem;border-radius:999px;border:1.5px solid #C44E1F;background:#fff;color:#C44E1F;cursor:pointer}
.ck__btn:hover{background:#FFF0EB}
.ck__btn:focus-visible{outline:3px solid #C44E1F;outline-offset:2px}
.ck[hidden],.ck [hidden]{display:none!important}
@media (max-width:520px){.ck{left:.6rem;right:.6rem;bottom:.6rem}.ck__btns{grid-template-columns:1fr}}`;

  let raiz = null;
  const crear = () => {
    if (raiz) return raiz;
    const st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    raiz = document.createElement('div');
    raiz.className = 'ck';
    raiz.innerHTML = `
      <div class="ck__box" role="dialog" aria-modal="false" aria-labelledby="ck-t">
        <p class="ck__t" id="ck-t">Tu privacidad</p>
        <p class="ck__p">Usamos cookies de terceros para mostrarte el mapa de la clínica${ACTIVAS.analitica || ACTIVAS.marketing ? ' y, si lo aceptas, para medir las visitas y nuestros anuncios' : ''}. Puedes aceptarlas, rechazarlas o elegir cuáles. <a href="politica-cookies.html">Más información</a></p>
        <div class="ck__cats" hidden>
          <label class="ck__cat"><input type="checkbox" checked disabled><span><b>Necesarias</b>Guardan tu elección sobre las cookies. Siempre activas.</span></label>
          ${CATS.map(c => `<label class="ck__cat"><input type="checkbox" data-cat="${c.id}"><span><b>${c.t}</b>${c.d}</span></label>`).join('')}
        </div>
        <div class="ck__btns">
          <button type="button" class="ck__btn" data-ck="rechazar">Rechazar</button>
          <button type="button" class="ck__btn" data-ck="configurar">Configurar</button>
          <button type="button" class="ck__btn" data-ck="aceptar">Aceptar</button>
        </div>
      </div>`;
    raiz.addEventListener('click', e => {
      const b = e.target.closest('[data-ck]');
      if (!b) return;
      const accion = b.dataset.ck;
      if (accion === 'aceptar') guardar(Object.fromEntries(CATS.map(c => [c.id, true])));
      else if (accion === 'rechazar') guardar({});
      else if (accion === 'configurar') {
        raiz.querySelector('.ck__cats').hidden = false;
        b.dataset.ck = 'guardar';
        b.textContent = 'Guardar selección';
      } else if (accion === 'guardar') {
        guardar(Object.fromEntries([...raiz.querySelectorAll('[data-cat]')].map(i => [i.dataset.cat, i.checked])));
      }
    });
    document.body.appendChild(raiz);
    return raiz;
  };

  const abrir = (configurar = false) => {
    const r = crear();
    r.hidden = false;
    r.querySelectorAll('[data-cat]').forEach(i => { i.checked = !!(estado && estado[i.dataset.cat]); });
    const cats = r.querySelector('.ck__cats');
    const btn = r.querySelector('[data-ck="configurar"],[data-ck="guardar"]');
    cats.hidden = !configurar;
    btn.dataset.ck = configurar ? 'guardar' : 'configurar';
    btn.textContent = configurar ? 'Guardar selección' : 'Configurar';
    r.querySelector('.ck__btn').focus({ preventScroll: true });
  };
  const cerrar = () => { if (raiz) raiz.hidden = true; };

  /* ── Enlaces y botones de la página ── */
  document.addEventListener('click', e => {
    if (e.target.closest('#mapBtn')) {
      e.preventDefault();
      guardar({ ...(estado || {}), mapas: true });
    } else if (e.target.closest('[data-cookies]')) {
      e.preventDefault();
      abrir(true);
    }
  });

  window.DOCookies = {
    estado: () => estado,
    on: f => { oyentes.push(f); if (estado) f(estado); },
    abrir: () => abrir(true),
  };

  const iniciar = () => { aplicar(); if (!estado) abrir(false); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
