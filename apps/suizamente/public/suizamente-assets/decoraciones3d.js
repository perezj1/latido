// Referencia de las decoraciones low poly de «Decora tu Suiza» (MEJORAS.md, sección 4). Propuesta pendiente de
// aprobar por Latido: no se usa en juego.html ni cambia nada de mapa3d.js.
/* Suizamente · decoraciones del mapa 3D.
   Necesita THREE (r128) cargado antes, como mapa3d.js. Mismo estilo que la maqueta: geometrías simples,
   flatShading, sombras y los colores de Latido con los naturales de la maqueta.
   API:
     Decoraciones3D.TIPOS                 → [{ k, nombre, coleccion, hueco }] (hueco: 'tierra' | 'agua' | 'aire')
     Decoraciones3D.modelo(k)             → THREE.Group del elemento, a escala 1 (se escala con escala · can.u)
     Decoraciones3D.colocar(escena, h, ancla, u) → pone el elemento del hueco h en la escena:
         posición = ancla + (dx, dy, dz) · u, tamaño = escala · u, giro = giro (radianes, eje Y).
         ancla: el centro del cantón (centroMundo(can) en mapa3d.js) o, para 'agua', el centro de la parte de
         arriba de su lago (Box3 de can.agua); u: can.u (la medida del cantón en mapa3d.js).
     Decoraciones3D.foto(k, { ancho })    → dataURL PNG del elemento sobre su losa hexagonal, con fondo
         transparente y recortado (las miniaturas de disenos/decoraciones/ salen de aquí)
     Decoraciones3D.EJEMPLO               → los 5 huecos de la isla de ejemplo de mejoras.html (#MapaDecorar) */
(function (G) {
'use strict';
const T = () => G.THREE;

/* ---------- Colores ---------- */
const AZ = '#4A76EF', RO = '#FA2F35', NA = '#F9A719', CE = '#24BFE2', B = '#FFFFFF';
const HIERBA = '#97C95A', TIERRA = '#8C5E3C', AGUA = '#55B8EA', AGUA_LADO = '#3E9BD0';

/* ---------- Piezas ---------- */
const mats = {};
const mat = (c, x = {}) => { const k = c + JSON.stringify(x); return mats[k] || (mats[k] = new (T().MeshStandardMaterial)({ color: c, roughness: 0.85, metalness: 0, flatShading: true, ...x })); };
const m = (geo, c, x = 0, y = 0, z = 0, x2) => { const o = new (T().Mesh)(geo, mat(c, x2)); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
const Bx = (w, h, d) => new (T().BoxGeometry)(w, h, d);
const Cy = (a, b, h, s = 8) => new (T().CylinderGeometry)(a, b, h, s);
const Co = (r, h, s = 6) => new (T().ConeGeometry)(r, h, s);
const Ic = (r, d = 0) => new (T().IcosahedronGeometry)(r, d);
const grupo = () => new (T().Group)();

// Losa hexagonal como las de la maqueta (solo para las miniaturas)
const losa = (arriba = HIERBA, lado = TIERRA, r = 1.9) => { const g = grupo(); g.add(m(Cy(r, r, 0.45, 6), lado, 0, -0.32, 0)); g.add(m(Cy(r, r, 0.12, 6), arriba, 0, -0.04, 0)); return g; };

const vaca = (col = B, mancha = TIERRA, patas = '#8A94A6', x2) => {
  const g = grupo();
  g.add(m(Bx(0.9, 0.48, 0.44), col, 0, 0.52, 0, x2)); g.add(m(Bx(0.34, 0.32, 0.32), col, 0.56, 0.64, 0, x2));
  g.add(m(Bx(0.3, 0.05, 0.4), mancha, -0.12, 0.765, 0, x2)); g.add(m(Bx(0.22, 0.2, 0.05), mancha, 0.12, 0.55, 0.225, x2));
  g.add(m(Bx(0.1, 0.1, 0.34), x2 ? mancha : '#F3A296', 0.73, 0.56, 0, x2));
  for (const z of [0.12, -0.12]) g.add(m(Co(0.035, 0.14, 4), x2 ? mancha : '#F4F7FB', 0.52, 0.86, z, x2));
  for (const [x, z] of [[0.3, 0.14], [0.3, -0.14], [-0.3, 0.14], [-0.3, -0.14]]) g.add(m(Bx(0.1, 0.3, 0.1), patas, x, 0.15, z, x2));
  g.add(m(Co(0.07, 0.12, 6), NA, 0.56, 0.42, 0, x2)); // el cencerro
  return g;
};

/* ---------- Los elementos ---------- */
const MODELOS = {
  tren() {
    const g = grupo();
    for (const z of [0.22, -0.22]) g.add(m(Bx(4.2, 0.06, 0.06), '#8A94A6', 0, 0.06, z));
    for (let i = 0; i < 9; i++) g.add(m(Bx(0.12, 0.05, 0.7), '#7A5236', -1.9 + i * 0.475, 0.02, 0));
    for (let i = 0; i < 3; i++) {
      const c = grupo();
      c.add(m(Bx(1.1, 0.62, 0.62), RO, 0, 0.5, 0)); c.add(m(Bx(1.12, 0.1, 0.64), '#F4F7FB', 0, 0.86, 0)); c.add(m(Bx(0.86, 0.18, 0.64), B, 0, 0.6, 0));
      for (const wx of [-0.35, 0.35]) for (const wz of [0.27, -0.27]) { const w = m(Cy(0.11, 0.11, 0.06, 8), '#3D4757', wx, 0.17, wz); w.rotation.x = Math.PI / 2; c.add(w); }
      if (i === 2) { c.add(m(Bx(0.3, 0.42, 0.6), RO, 0.62, 0.42, 0)); c.add(m(Bx(0.06, 0.16, 0.5), B, 0.78, 0.62, 0)); }
      c.position.x = -1.25 + i * 1.25; g.add(c);
    }
    return g;
  },
  vacas() {
    const g = grupo();
    const a = vaca(); a.position.set(-0.55, 0, 0.3); a.rotation.y = -0.7; g.add(a);
    const b = vaca(B, '#3D4757'); b.position.set(0.55, 0, -0.4); b.rotation.y = -1.9; g.add(b);
    for (const [x, z] of [[1.1, 0.6], [-1.1, -0.6], [0.2, 0.95]]) g.add(m(Ic(0.18), '#68B04A', x, 0.12, z));
    return g;
  },
  globo() {
    const g = grupo();
    const tela = m(new (T().SphereGeometry)(1, 8, 6), RO, 0, 2.6, 0); tela.scale.y = 1.12; g.add(tela);
    g.add(m(Cy(1.02, 1.02, 0.28, 8), NA, 0, 2.55, 0));
    const abajo = m(Co(0.62, 0.7, 8), RO, 0, 1.45, 0); abajo.rotation.x = Math.PI; g.add(abajo);
    g.add(m(Bx(0.46, 0.34, 0.46), '#A36B42', 0, 0.62, 0));
    for (const [x, z] of [[0.2, 0.2], [0.2, -0.2], [-0.2, 0.2], [-0.2, -0.2]]) g.add(m(Cy(0.015, 0.015, 0.5, 4), '#3D4757', x, 1.0, z));
    return g;
  },
  teleferico() {
    const g = grupo();
    g.add(m(Co(1.05, 2.2, 7), '#E4E8ED', 0.9, 1.1, -0.4)); g.add(m(Co(0.42, 0.7, 7), B, 0.9, 1.95, -0.4));
    const pilar = (x, h) => { const p = grupo(); p.add(m(Bx(0.12, h, 0.12), '#A9B2BE', 0, h / 2, 0)); p.add(m(Bx(0.6, 0.08, 0.1), '#A9B2BE', 0, h, 0)); p.position.x = x; return p; };
    g.add(pilar(-1.4, 1.2)); g.add(pilar(0.55, 2.1));
    const V = T().Vector3, abajo = new V(-1.4, 1.2, 0), arriba = new V(0.55, 2.1, 0), medio = abajo.clone().add(arriba).multiplyScalar(0.5);
    const cable = m(Cy(0.018, 0.018, abajo.distanceTo(arriba), 4), '#3D4757', medio.x, medio.y, 0);
    cable.rotation.z = Math.atan2(arriba.y - abajo.y, arriba.x - abajo.x) - Math.PI / 2; g.add(cable);
    const cabina = grupo(); cabina.add(m(Bx(0.42, 0.36, 0.34), RO, 0, 0, 0)); cabina.add(m(Bx(0.44, 0.12, 0.36), B, 0, 0.05, 0)); cabina.add(m(Cy(0.015, 0.015, 0.24, 4), '#3D4757', 0, 0.3, 0));
    cabina.position.set(-0.45, 1.32, 0); g.add(cabina);
    for (const [x, z] of [[-1.1, 0.7], [-0.3, 0.8]]) { const a = grupo(); a.add(m(Cy(0.05, 0.07, 0.25, 5), '#7A5236', 0, 0.12, 0)); a.add(m(Co(0.28, 0.6, 6), '#3E9A4E', 0, 0.5, 0)); a.position.set(x, 0, z); g.add(a); }
    return g;
  },
  barco() {
    const g = grupo();
    g.add(m(Bx(2.0, 0.36, 0.72), B, -0.1, 0.18, 0));
    const proa = m(Bx(0.51, 0.36, 0.51), B, 0.9, 0.18, 0); proa.rotation.y = Math.PI / 4; g.add(proa);
    g.add(m(Bx(2.02, 0.08, 0.74), AZ, -0.1, 0.1, 0)); g.add(m(Bx(1.2, 0.34, 0.56), B, -0.25, 0.53, 0)); g.add(m(Bx(1.24, 0.06, 0.6), '#F4F7FB', -0.25, 0.73, 0));
    for (let i = 0; i < 4; i++) g.add(m(Bx(0.14, 0.12, 0.58), CE, -0.65 + i * 0.27, 0.56, 0)); // ventanas
    g.add(m(Cy(0.13, 0.13, 0.55, 8), NA, 0.05, 1.0, 0)); g.add(m(Cy(0.14, 0.14, 0.1, 8), '#3D4757', 0.05, 1.27, 0)); // chimenea
    for (const z of [0.4, -0.4]) { const r = m(Cy(0.22, 0.22, 0.1, 8), RO, -0.35, 0.3, z); r.rotation.x = Math.PI / 2; g.add(r); } // ruedas de palas
    return g;
  },
  torre() {
    const g = grupo();
    g.add(m(Bx(0.9, 2.4, 0.9), '#F8F5EE', 0, 1.2, 0)); g.add(m(Bx(1.0, 0.16, 1.0), AZ, 0, 1.75, 0)); g.add(m(Bx(1.04, 0.3, 1.04), '#E4E8EF', 0, 0.15, 0));
    const tejado = m(Co(0.78, 0.9, 4), RO, 0, 2.85, 0); tejado.rotation.y = Math.PI / 4; g.add(tejado);
    const esfera = m(Cy(0.3, 0.3, 0.06, 12), B, 0, 2.05, 0.47); esfera.rotation.x = Math.PI / 2; g.add(esfera);
    g.add(m(new (T().TorusGeometry)(0.3, 0.04, 4, 12), NA, 0, 2.05, 0.5));
    g.add(m(Bx(0.04, 0.2, 0.02), '#0F1A2B', 0, 2.12, 0.51)); g.add(m(Bx(0.15, 0.04, 0.02), '#0F1A2B', 0.06, 2.05, 0.51)); // agujas
    g.add(m(Bx(0.3, 0.5, 0.06), AZ, 0, 0.55, 0.46)); // puerta
    return g;
  },
  vacaOro() {
    const g = grupo();
    g.add(m(Bx(1.3, 0.5, 0.9), '#F4F7FB', 0, 0.25, 0)); g.add(m(Bx(1.4, 0.1, 1.0), AZ, 0, 0.52, 0)); // pedestal
    const v = vaca(NA, '#FCD38C', NA, { metalness: 0.15, roughness: 0.5 }); v.scale.setScalar(1.25); v.position.set(-0.1, 0.57, 0); v.rotation.y = -0.9; g.add(v);
    return g;
  },
  abeto() {
    const g = grupo();
    g.add(m(Cy(0.12, 0.16, 0.4, 6), '#7A5236', 0, 0.2, 0));
    [[1.05, 1.0, 0.75], [0.82, 0.9, 1.3], [0.58, 0.8, 1.8]].forEach(([r, h, y]) => g.add(m(Co(r, h, 7), '#2F8A47', 0, y, 0)));
    for (const [x, y, z, c] of [[0.6, 0.62, 0.3, RO], [-0.45, 0.75, 0.45, NA], [0.15, 1.2, 0.55, AZ], [-0.3, 1.45, -0.35, RO], [0.38, 1.0, -0.5, CE], [-0.62, 0.62, -0.25, CE], [0.05, 1.7, 0.3, NA]]) g.add(m(Ic(0.09), c, x, y, z));
    g.add(m(new (T().OctahedronGeometry)(0.2), NA, 0, 2.3, 0)); // la estrella
    return g;
  },

  /* ---------- Las 14 nuevas ---------- */
  chalet() {
    const g = grupo();
    g.add(m(Bx(1.7, 0.3, 1.3), '#B8C0CC', 0, 0.15, 0)); // zócalo de piedra
    g.add(m(Bx(1.5, 0.95, 1.1), '#A36B42', 0, 0.77, 0));
    for (const s of [1, -1]) { const t = m(Bx(2.0, 0.09, 0.86), '#5A6577', 0, 1.47, s * 0.34); t.rotation.x = s * 0.62; g.add(t); } // tejado a dos aguas
    g.add(m(Bx(1.5, 0.5, 0.06), '#A36B42', 0, 1.45, 0.55)); // el hastial
    g.add(m(Bx(1.56, 0.07, 0.28), '#7A5236', 0, 0.78, 0.67)); g.add(m(Bx(1.56, 0.22, 0.04), '#7A5236', 0, 0.9, 0.8)); // balcón
    for (let i = 0; i < 6; i++) g.add(m(Ic(0.07), i % 2 ? RO : '#E83A5A', -0.62 + i * 0.25, 1.06, 0.78)); // geranios
    for (const x of [-0.45, 0.45]) g.add(m(Bx(0.28, 0.26, 0.04), CE, x, 1.2, 0.57));
    g.add(m(Bx(0.32, 0.5, 0.04), '#7A5236', 0, 0.55, 0.57));
    g.add(m(Bx(0.18, 0.5, 0.18), '#B8C0CC', 0.5, 1.85, -0.2)); // chimenea
    return g;
  },
  sanBernardo() {
    const g = grupo(), MAR = '#A36B42';
    g.add(m(Bx(0.9, 0.42, 0.4), B, 0, 0.55, 0)); g.add(m(Bx(0.5, 0.43, 0.41), MAR, -0.15, 0.56, 0));
    g.add(m(Bx(0.36, 0.34, 0.34), MAR, 0.58, 0.82, 0)); g.add(m(Bx(0.2, 0.16, 0.24), B, 0.8, 0.74, 0)); g.add(m(Bx(0.06, 0.06, 0.08), '#3D4757', 0.92, 0.79, 0));
    for (const z of [0.18, -0.18]) g.add(m(Bx(0.1, 0.22, 0.06), '#7A5236', 0.5, 0.74, z)); // orejas
    for (const [x, z] of [[0.32, 0.13], [0.32, -0.13], [-0.32, 0.13], [-0.32, -0.13]]) g.add(m(Bx(0.12, 0.36, 0.12), B, x, 0.18, z));
    const cola = m(Bx(0.32, 0.09, 0.09), MAR, -0.58, 0.68, 0); cola.rotation.z = 0.6; g.add(cola);
    const barril = m(Cy(0.11, 0.11, 0.26, 8), '#A36B42', 0.5, 0.52, 0); barril.rotation.x = Math.PI / 2; g.add(barril); // el barrilito
    for (const z of [0.08, -0.08]) { const a = m(Cy(0.115, 0.115, 0.03, 8), NA, 0.5, 0.52, z); a.rotation.x = Math.PI / 2; g.add(a); }
    g.scale.setScalar(1.7); g.position.set(0.2, 0, 0.35);
    const todo = grupo(); todo.add(g);
    // Su caseta de madera, detrás
    const caseta = grupo();
    caseta.add(m(Bx(0.9, 0.6, 0.8), '#A36B42', 0, 0.3, 0)); caseta.add(m(Bx(0.36, 0.4, 0.04), '#3D4757', 0.0, 0.22, 0.41));
    for (const s of [1, -1]) { const t = m(Bx(1.05, 0.06, 0.55), RO, 0, 0.78, s * 0.22); t.rotation.x = s * 0.75; caseta.add(t); }
    caseta.position.set(-0.6, 0, -0.55); todo.add(caseta);
    return todo;
  },
  ibices() {
    const g = grupo(), PEL = '#8C6A4A', CUE = '#5A4636';
    g.add(m(Co(1.1, 1.0, 6), '#8A94A6', 0, 0.5, 0)); g.add(m(Co(0.6, 0.5, 6), '#A9B2BE', 0.5, 0.25, 0.6)); g.add(m(Ic(0.28), '#A9B2BE', -0.8, 0.15, 0.55));
    const ibice = (s) => {
      const c = grupo();
      c.add(m(Bx(0.62, 0.3, 0.26), PEL, 0, 0.42, 0)); c.add(m(Bx(0.22, 0.24, 0.2), PEL, 0.36, 0.6, 0)); c.add(m(Bx(0.08, 0.1, 0.1), '#E8DCC8', 0.48, 0.52, 0));
      for (const [x, z] of [[0.22, 0.09], [0.22, -0.09], [-0.22, 0.09], [-0.22, -0.09]]) c.add(m(Bx(0.07, 0.3, 0.07), CUE, x, 0.15, z));
      for (const z of [0.06, -0.06]) { const h = m(new (T().TorusGeometry)(0.22, 0.035, 4, 8, Math.PI * 0.9), CUE, 0.2, 0.82, z); h.rotation.y = Math.PI / 2; h.rotation.x = -0.3; c.add(h); } // cuernos
      c.scale.setScalar(s); return c;
    };
    const a = ibice(1.1); a.position.set(-0.1, 0.95, 0); a.rotation.y = 0.4; g.add(a);
    const b = ibice(0.8); b.position.set(0.7, 0.45, 0.55); b.rotation.y = -0.6; g.add(b);
    return g;
  },
  cuernoAlpino() {
    const g = grupo(), PIEL = '#F2C9A0';
    const p = grupo();
    p.add(m(Bx(0.32, 0.5, 0.22), B, 0, 0.75, 0)); p.add(m(Bx(0.34, 0.3, 0.24), RO, 0, 0.82, 0)); // camisa y chaleco
    for (const z of [0.07, -0.07]) p.add(m(Bx(0.1, 0.5, 0.1), '#5A6577', 0, 0.25, z));
    p.add(m(Ic(0.14, 1), PIEL, 0, 1.13, 0)); p.add(m(Cy(0.17, 0.17, 0.05, 8), '#3D4757', 0, 1.24, 0)); p.add(m(Cy(0.1, 0.12, 0.14, 8), '#3D4757', 0, 1.32, 0)); // sombrero
    p.position.set(-0.75, 0, 0); g.add(p);
    const largo = 2.2, cuerno = m(Cy(0.03, 0.06, largo, 6), '#A36B42', 0.3, 0.6, 0); cuerno.rotation.z = Math.PI / 2 - 0.38; g.add(cuerno); // la trompa alpina
    const boca = m(Co(0.2, 0.32, 8), '#A36B42', 1.37, 0.2, 0); boca.rotation.z = -Math.PI / 2 + 0.6; g.add(boca);
    g.add(m(Cy(0.07, 0.07, 0.05, 6), NA, 1.25, 0.24, 0));
    for (const [x, z] of [[0.4, 0.7], [-1.1, 0.5], [1.0, -0.6]]) g.add(m(Ic(0.13), '#68B04A', x, 0.08, z));
    return g;
  },
  fondue() {
    const g = grupo();
    g.add(m(Cy(1.05, 1.05, 0.08, 10), '#A36B42', 0, 0.04, 0)); // tabla de madera
    for (let i = 0; i < 3; i++) { const a = i * 2.09, l = m(Cy(0.03, 0.03, 1.1, 4), '#3D4757', Math.cos(a) * 0.32, 0.55, Math.sin(a) * 0.32); l.rotation.z = Math.cos(a) * 0.32; l.rotation.x = -Math.sin(a) * 0.32; g.add(l); } // trípode
    g.add(m(Co(0.18, 0.3, 6), NA, 0, 0.25, 0)); g.add(m(Co(0.1, 0.22, 6), RO, 0.06, 0.24, 0.04)); // el fuego
    g.add(m(Cy(0.42, 0.3, 0.38, 10), RO, 0, 0.72, 0)); g.add(m(Cy(0.43, 0.43, 0.05, 10), B, 0, 0.9, 0)); // el caquelon
    g.add(m(Cy(0.38, 0.38, 0.04, 10), '#FCD38C', 0, 0.92, 0)); // el queso
    for (const [x, z, r] of [[0.15, 0.1, 0.4], [-0.12, -0.1, -0.5], [0.0, -0.18, 0.2]]) { const f = m(Cy(0.012, 0.012, 0.8, 4), '#A9B2BE', x, 1.2, z); f.rotation.z = r; g.add(f); } // tenedores
    for (const [x, z] of [[0.75, 0.2], [0.65, -0.45], [-0.7, 0.4], [-0.6, -0.5], [0.1, 0.8], [-0.2, -0.85]]) g.add(m(Bx(0.16, 0.14, 0.16), '#D9A05B', x, 0.15, z)); // pan
    return g;
  },
  vinedo() {
    const g = grupo(), MURO = '#C9B79C', UVA = '#7B4B94';
    [[0, 1.6, 0.25], [0.55, 1.4, 0.55], [1.1, 1.2, 0.85]].forEach(([z, w, h], i) => {
      g.add(m(Bx(w + 0.6, h, 0.6), i ? '#97C95A' : '#8CC64F', 0, h / 2, -z + 0.5));
      g.add(m(Bx(w + 0.62, h, 0.06), MURO, 0, h / 2, -z + 0.8));
      for (let k = 0; k < 4; k++) { const x = -w / 2 + k * (w / 3); g.add(m(Cy(0.03, 0.03, 0.3, 4), '#7A5236', x, h + 0.15, -z + 0.55)); g.add(m(Ic(0.13), '#3E9A4E', x, h + 0.33, -z + 0.55)); g.add(m(Ic(0.06), UVA, x + 0.07, h + 0.24, -z + 0.65)); }
    });
    return g;
  },
  colmenas() {
    const g = grupo();
    [[-0.6, NA], [0, CE], [0.6, B]].forEach(([x, c], i) => {
      g.add(m(Bx(0.08, 0.3, 0.08), '#7A5236', x - 0.15, 0.15, 0.1)); g.add(m(Bx(0.08, 0.3, 0.08), '#7A5236', x + 0.15, 0.15, 0.1));
      g.add(m(Bx(0.44, 0.24, 0.4), c, x, 0.42, 0.1)); g.add(m(Bx(0.44, 0.24, 0.4), c, x, 0.67, 0.1)); g.add(m(Bx(0.46, 0.03, 0.42), '#3D4757', x, 0.55, 0.1));
      const t = m(Co(0.36, 0.22, 4), '#5A6577', x, 0.9, 0.1); t.rotation.y = Math.PI / 4; g.add(t);
      g.add(m(Bx(0.12, 0.04, 0.02), '#3D4757', x, 0.36, 0.31));
    });
    for (const [x, z, c] of [[-0.9, 0.7, RO], [-0.4, 0.8, NA], [0.2, 0.75, B], [0.7, 0.7, RO], [1.0, 0.3, NA], [-1.0, -0.3, B], [0.9, -0.4, RO]]) { g.add(m(Cy(0.015, 0.015, 0.22, 4), '#3E9A4E', x, 0.11, z)); g.add(m(Ic(0.07), c, x, 0.24, z)); }
    return g;
  },
  velero() {
    const g = grupo();
    g.add(m(Bx(1.5, 0.26, 0.55), B, 0, 0.13, 0)); const proa = m(Bx(0.39, 0.26, 0.39), B, 0.75, 0.13, 0); proa.rotation.y = Math.PI / 4; g.add(proa);
    g.add(m(Bx(1.52, 0.06, 0.57), AZ, 0, 0.06, 0));
    g.add(m(Cy(0.03, 0.03, 2.0, 6), '#A9B2BE', 0.1, 1.2, 0));
    const vela = (pts, c, z) => { const s = new (T().Shape)(); s.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => s.lineTo(p[0], p[1])); const geo = new (T().ExtrudeGeometry)(s, { depth: 0.03, bevelEnabled: false }); return m(geo, c, 0, 0, z); };
    g.add(vela([[0.14, 0.35], [0.14, 2.1], [-0.75, 0.35]], B, -0.015)); // mayor
    g.add(vela([[0.18, 0.4], [0.18, 1.85], [0.85, 0.32]], RO, -0.015)); // foque
    return g;
  },
  cisnes() {
    const g = grupo();
    const cisne = () => {
      const c = grupo();
      const cuerpo = m(Ic(0.32, 1), B, 0, 0.22, 0); cuerpo.scale.set(1.35, 0.7, 0.85); c.add(cuerpo);
      const cola = m(Co(0.14, 0.3, 5), B, -0.42, 0.34, 0); cola.rotation.z = 1.9; c.add(cola);
      const cuello = m(Cy(0.06, 0.08, 0.55, 6), B, 0.28, 0.55, 0); cuello.rotation.z = -0.25; c.add(cuello);
      c.add(m(Ic(0.1, 1), B, 0.36, 0.83, 0)); const pico = m(Co(0.05, 0.16, 5), NA, 0.48, 0.8, 0); pico.rotation.z = -Math.PI / 2 + 0.3; c.add(pico);
      return c;
    };
    const a = cisne(); a.position.set(-0.35, 0, 0.2); a.rotation.y = 0.4; g.add(a);
    const b = cisne(); b.position.set(0.45, 0, -0.25); b.rotation.y = -0.5; b.scale.setScalar(0.85); g.add(b);
    return g;
  },
  parapente() {
    const g = grupo(), COLS = [RO, NA, B, AZ, CE, RO, NA];
    COLS.forEach((c, i) => { const a = (i - 3) * 0.24, p = m(Bx(0.36, 0.06, 0.62), c, Math.sin(a) * 1.4, 2.55 + Math.cos(a) * 0.45, 0); p.rotation.z = -a; g.add(p); }); // el ala
    for (const x of [-1.1, -0.5, 0.5, 1.1]) { const top = new (T().Vector3)(x, 2.45 + Math.cos(x * 0.6) * 0.42, 0), bot = new (T().Vector3)(0, 1.0, 0), mid = top.clone().add(bot).multiplyScalar(0.5); const l = m(Cy(0.008, 0.008, top.distanceTo(bot), 3), '#3D4757', mid.x, mid.y, 0); l.rotation.z = Math.atan2(top.y - bot.y, top.x - bot.x) - Math.PI / 2; g.add(l); }
    g.add(m(Bx(0.22, 0.3, 0.18), AZ, 0, 0.82, 0)); g.add(m(Ic(0.1, 1), '#F2C9A0', 0, 1.06, 0)); g.add(m(Ic(0.11, 0), RO, 0, 1.12, 0)); // la persona y su casco
    for (const z of [0.05, -0.05]) g.add(m(Bx(0.07, 0.3, 0.07), '#5A6577', 0.08, 0.6, z));
    return g;
  },
  hoguera() {
    const g = grupo();
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, l = m(Cy(0.06, 0.08, 1.1, 5), '#7A5236', Math.cos(a) * 0.22, 0.45, Math.sin(a) * 0.22); l.rotation.z = Math.cos(a) * 0.4; l.rotation.x = -Math.sin(a) * 0.4; g.add(l); }
    g.add(m(Co(0.42, 0.95, 6), NA, 0, 0.78, 0)); g.add(m(Co(0.28, 0.75, 6), RO, 0.05, 0.92, 0.03)); g.add(m(Co(0.14, 0.45, 5), '#FCD38C', -0.04, 1.2, -0.03)); // las llamas
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(m(Ic(0.12), '#A9B2BE', Math.cos(a) * 0.62, 0.06, Math.sin(a) * 0.62)); } // piedras
    for (const x of [-1.2, 1.2]) g.add(m(Cy(0.03, 0.03, 1.5, 4), '#7A5236', x, 0.75, -0.7)); // farolillos entre dos palos
    for (let i = 0; i < 7; i++) { const x = -1.0 + i * 0.33, y = 1.42 - Math.sin(i / 6 * Math.PI) * 0.28; g.add(m(Cy(0.08, 0.08, 0.16, 8), i % 2 ? B : RO, x, y, -0.7)); }
    return g;
  },
  cremallera() {
    const g = grupo(), L = 3.0, H = 1.1, ANG = Math.atan2(H, L);
    // La ladera: una cuña de hierba con su lado de roca
    const s = new (T().Shape)(); s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, H); s.lineTo(-L / 2, 0);
    const cuna = m(new (T().ExtrudeGeometry)(s, { depth: 1.1, bevelEnabled: false }), '#97C95A', 0, 0, -0.55); g.add(cuna);
    g.add(m(Bx(0.08, H, 1.1), '#A9B2BE', L / 2 - 0.04, H / 2, 0));
    // La vía sobre la ladera, con la cremallera en medio, y el tren rojo subiendo
    const via = grupo();
    via.add(m(Bx(L * 1.02, 0.05, 0.62), '#7A5236', 0, 0.03, 0));
    for (const z of [0.2, -0.2]) via.add(m(Bx(L * 1.02, 0.05, 0.05), '#8A94A6', 0, 0.08, z));
    via.add(m(Bx(L * 1.02, 0.07, 0.07), '#5A6577', 0, 0.09, 0));
    const tren = grupo(); tren.add(m(Bx(1.1, 0.6, 0.62), RO, 0, 0.42, 0)); tren.add(m(Bx(1.12, 0.08, 0.64), B, 0, 0.75, 0));
    for (let i = 0; i < 3; i++) tren.add(m(Bx(0.2, 0.2, 0.64), CE, -0.32 + i * 0.32, 0.5, 0));
    tren.position.x = 0.15; via.add(tren);
    via.rotation.z = ANG; via.position.set(0, H / 2, 0); g.add(via);
    return g;
  },
  buho() {
    const g = grupo(), PLU = '#8C6A4A';
    g.add(m(Cy(0.38, 0.45, 0.6, 8), '#7A5236', 0, 0.3, 0)); g.add(m(Cy(0.36, 0.36, 0.04, 8), '#C9A27A', 0, 0.61, 0)); // el tocón
    const cuerpo = m(Ic(0.42, 1), PLU, 0, 1.0, 0); cuerpo.scale.set(0.9, 1.1, 0.85); g.add(cuerpo);
    const panza = m(Ic(0.3, 1), '#E8DCC8', 0.02, 0.95, 0.16); panza.scale.set(0.8, 1.0, 0.6); g.add(panza);
    for (const x of [-0.15, 0.15]) { const o = m(Cy(0.12, 0.12, 0.04, 10), B, x, 1.25, 0.32); o.rotation.x = Math.PI / 2; g.add(o); const p = m(Cy(0.055, 0.055, 0.05, 8), '#3D4757', x, 1.25, 0.34); p.rotation.x = Math.PI / 2; g.add(p); g.add(m(Co(0.06, 0.18, 4), PLU, x * 1.5, 1.52, 0)); }
    const pico = m(Co(0.045, 0.12, 4), NA, 0, 1.15, 0.36); pico.rotation.x = Math.PI / 2 + 0.6; g.add(pico);
    return g;
  },
  fuente() {
    const g = grupo();
    g.add(m(Cy(1.0, 1.05, 0.4, 8), '#B8C0CC', 0, 0.2, 0)); g.add(m(Cy(0.86, 0.86, 0.04, 8), '#55B8EA', 0, 0.36, 0)); // la pila con agua
    g.add(m(Cy(0.14, 0.18, 1.4, 8), '#DCE2EA', 0, 0.9, 0)); g.add(m(Cy(0.26, 0.26, 0.1, 8), '#DCE2EA', 0, 1.62, 0));
    const fig = grupo(); fig.add(m(Bx(0.22, 0.34, 0.16), RO, 0, 0.17, 0)); fig.add(m(Bx(0.24, 0.12, 0.18), NA, 0, 0.3, 0)); fig.add(m(Ic(0.09, 1), '#F2C9A0', 0, 0.45, 0)); fig.add(m(Co(0.1, 0.16, 6), AZ, 0, 0.57, 0));
    fig.position.y = 1.67; g.add(fig); // la figura de colores, como en las fuentes de los pueblos
    for (const s of [1, -1]) { const ch = m(Cy(0.025, 0.025, 0.5, 4), '#55B8EA', s * 0.38, 0.75, 0); ch.rotation.z = s * 0.9; g.add(ch); } // los chorros
    for (const [x, z, c] of [[1.1, 0.5, RO], [-1.1, 0.45, NA], [0.6, -1.0, RO]]) { g.add(m(Cy(0.14, 0.11, 0.2, 6), '#A36B42', x, 0.1, z)); g.add(m(Ic(0.12), c, x, 0.28, z)); }
    return g;
  },
};

// Qué es cada uno y en qué hueco va. Nombres y colecciones: ejemplos pendientes de aprobar por Latido.
const TIPOS = [
  { k: 'tren', nombre: 'Tren regional', coleccion: 'Trenes', hueco: 'tierra' },
  { k: 'vacas', nombre: 'Vacas con cencerro', coleccion: 'Animales', hueco: 'tierra' },
  { k: 'globo', nombre: 'Globo', coleccion: 'Aire', hueco: 'aire' },
  { k: 'teleferico', nombre: 'Teleférico', coleccion: 'Montaña', hueco: 'tierra' },
  { k: 'barco', nombre: 'Barco de vapor', coleccion: 'Agua', hueco: 'agua' },
  { k: 'torre', nombre: 'Torre del reloj', coleccion: 'Monumentos', hueco: 'tierra' },
  { k: 'vacaOro', nombre: 'Vaca de oro', coleccion: 'Prestigio', hueco: 'tierra' },
  { k: 'abeto', nombre: 'Abeto de Navidad', coleccion: 'Fiestas', hueco: 'tierra' },
  // Las 14 nuevas
  { k: 'cremallera', nombre: 'Tren de cremallera', coleccion: 'Trenes', hueco: 'tierra' },
  { k: 'sanBernardo', nombre: 'Perro San Bernardo', coleccion: 'Animales', hueco: 'tierra' },
  { k: 'ibices', nombre: 'Íbices en la roca', coleccion: 'Animales', hueco: 'tierra' },
  { k: 'colmenas', nombre: 'Colmenas y flores', coleccion: 'Animales', hueco: 'tierra' },
  { k: 'buho', nombre: 'Búho sabio', coleccion: 'Animales', hueco: 'tierra' },
  { k: 'cisnes', nombre: 'Cisnes del lago', coleccion: 'Animales', hueco: 'agua' },
  { k: 'parapente', nombre: 'Parapente', coleccion: 'Aire', hueco: 'aire' },
  { k: 'velero', nombre: 'Velero', coleccion: 'Agua', hueco: 'agua' },
  { k: 'chalet', nombre: 'Chalet con geranios', coleccion: 'Montaña', hueco: 'tierra' },
  { k: 'vinedo', nombre: 'Viñedo en terrazas', coleccion: 'Montaña', hueco: 'tierra' },
  { k: 'fuente', nombre: 'Fuente del pueblo', coleccion: 'Monumentos', hueco: 'tierra' },
  { k: 'cuernoAlpino', nombre: 'Trompa alpina', coleccion: 'Tradiciones', hueco: 'tierra' },
  { k: 'fondue', nombre: 'Fondue al fuego', coleccion: 'Tradiciones', hueco: 'tierra' },
  { k: 'hoguera', nombre: 'Hoguera del 1 de agosto', coleccion: 'Fiestas', hueco: 'tierra' },
];

// Los 5 huecos ocupados de la isla de ejemplo (Suiza central, mejoras.html #MapaDecorar).
// dx, dy, dz: desde el ancla, en unidades del cantón (can.u). El globo flota (dy 3.2); el barco va en el lago.
const EJEMPLO = [
  { canton: 'LU', k: 'tren', dx: 0.6, dy: 0, dz: 2.6, escala: 0.7, giro: 0.2 },
  { canton: 'UR', k: 'vacas', dx: -1.6, dy: 0, dz: 1.8, escala: 0.8, giro: 0.1 },
  { canton: 'SZ', k: 'globo', dx: 0.4, dy: 3.2, dz: -0.8, escala: 0.95, giro: 0 },
  { canton: 'UR', k: 'teleferico', dx: 1.6, dy: 0, dz: -2.6, escala: 0.8, giro: 0.3 },
  { canton: 'LU', k: 'barco', dx: 0.6, dy: 0, dz: 0.1, escala: 0.6, giro: 0.6 },
];

const modelo = k => { if (!MODELOS[k]) throw new Error('Decoración desconocida: ' + k); return MODELOS[k](); };

function colocar(escena, h, ancla, u) {
  const g = modelo(h.k);
  g.scale.setScalar((h.escala || 1) * u);
  g.position.set(ancla.x + (h.dx || 0) * u, ancla.y + 0.02 + (h.dy || 0) * u, ancla.z + (h.dz || 0) * u);
  g.rotation.y = h.giro || 0;
  g.userData.decoracion = h.k;
  escena.add(g);
  return g;
}

// Miniatura: escena propia con la misma luz que la maqueta, fondo transparente y recortada al dibujo
function foto(k, op = {}) {
  const THREE = T(), lado = op.ancho || 360;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(2); r.setSize(lado, lado, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const e = new THREE.Scene();
  e.add(new THREE.HemisphereLight('#FFFFFF', '#B49A7A', 0.6));
  const sol = new THREE.DirectionalLight('#FFF4E0', 0.72); sol.position.set(6, 10, 5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); e.add(sol);
  e.add(new THREE.AmbientLight('#FFFFFF', 0.25));
  const tipo = (TIPOS.find(t => t.k === k) || {}).hueco;
  const g = modelo(k); g.add(tipo === 'agua' ? losa(AGUA, AGUA_LADO) : k === 'abeto' ? losa(B, TIERRA) : losa()); e.add(g);
  const caja = new THREE.Box3().setFromObject(g), c = caja.getCenter(new THREE.Vector3()), s = caja.getSize(new THREE.Vector3());
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  cam.position.copy(new THREE.Vector3().setFromSphericalCoords(Math.max(s.x, s.y, s.z) * 2.3, 1.05, 0.6).add(c)); cam.lookAt(c);
  r.render(e, cam);
  const cv = document.createElement('canvas'); cv.width = r.domElement.width; cv.height = r.domElement.height;
  const x = cv.getContext('2d'); x.drawImage(r.domElement, 0, 0);
  const d = x.getImageData(0, 0, cv.width, cv.height).data; let x0 = cv.width, y0 = cv.height, x1 = 0, y1 = 0;
  for (let yy = 0; yy < cv.height; yy++) for (let xx = 0; xx < cv.width; xx++) if (d[(yy * cv.width + xx) * 4 + 3] > 8) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
  const mg = 10, w = Math.max(x1 - x0, y1 - y0) + mg * 2, o = document.createElement('canvas'); o.width = w; o.height = w;
  o.getContext('2d').drawImage(cv, x0 - mg - (w - mg * 2 - (x1 - x0)) / 2, y0 - mg - (w - mg * 2 - (y1 - y0)) / 2, w, w, 0, 0, w, w);
  r.dispose();
  return o.toDataURL('image/png');
}

G.Decoraciones3D = { TIPOS, EJEMPLO, modelo, colocar, foto };
})(typeof window !== 'undefined' ? window : this);
