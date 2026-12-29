'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

const WHATSAPP_NUMERO = '5492304302622';
const WHATSAPP_VISIBLE = '+54 9 2304 30-2622';
const CORREO = 'adm.npsolutions@gmail.com';
const LIMITE_MB = 4;
const LIMITE_BYTES = LIMITE_MB * 1024 * 1024;
const EXTENSIONES = ['.pdf', '.dxf', '.dwg', '.step', '.stp', '.png', '.jpg', '.jpeg'];

/*
- LOGO
- Exportá solo el símbolo "NP" (sin el texto de abajo) en PNG con fondo transparente
- y guardalo como public/logo-np.png. Mientras no exista, se muestra un "NP" con los colores del logo.
 */
const LOGO = '/logo-np.png';

/*
- VIDEO DE PORTADA
- Si grabás un clip propio (10 a 20 s, MP4, 720p, sin audio, menos de 5 MB),
- subilo a public/videos/ y escribí la ruta acá. Ejemplo: hero: '/videos/taller.mp4'
- Si queda vacío (''), se muestra la simulación (husillo CNC en piedra / láser celeste en acero).
 */
const VIDEOS = {
  hero: '',
};

/*
- FOTOS
- Guardá las fotos que creamos en public/fotos/ y escribí acá la ruta exacta.
- Ejemplo:
-   negroBrasil: '/fotos/negro-brasil.jpg',
-   carrara: '/fotos/carrara.jpg',
-   grisMara: '/fotos/gris-mara.jpg',
-   inox: '/fotos/inox.jpg',
-   color: '/fotos/color.jpg',
-   anodizado: '/fotos/anodizado.jpg',
-   frentes: '/fotos/frentes.jpg',
- Si un campo queda vacío (''), se muestra la muestra gráfica realista del material.
 */
const FOTOS = {
  negroBrasil: '/fotos/negro-brasil.jpg',
  carrara: '/fotos/carrara.jpg',
  grisMara: '/fotos/gris-mara.jpg',
  inox: '/fotos/inox.jpg',
  color: '/fotos/color.jpg',
  anodizado: '/fotos/anodizado.jpg',
  frentes: '/fotos/anodizado.jpg',
};

type EstadoEnvio = 'idle' | 'enviando' | 'ok' | 'error';
type TipoMuestra = 'negroBrasil' | 'carrara' | 'grisMara' | 'inox' | 'color' | 'anodizado';
type EstadoTablero = 'detenido' | 'marcha' | 'alarma';
type VariedadPiedra = 'negroBrasil' | 'carrara' | 'grisMara';
type MedidaPiedra = '20x30' | '30x40' | '40x60' | 'custom';

const ENLACES: Array<{ href: string; texto: string; soloMovil?: boolean }> = [
  { href: '#piedra', texto: 'Mármoles y granitos' },
  { href: '#materiales', texto: 'Materiales' },
  { href: '#metales', texto: 'Acero y metales' },
  { href: '#servicios', texto: 'Servicios' },
  { href: '#industrias', texto: 'Industrias' },
  { href: '#proceso', texto: 'Cómo trabajamos', soloMovil: true },
];

const SECCIONES_OBSERVADAS = ['inicio', ...ENLACES.map((e) => e.href.slice(1)), 'cotizar'];

const DATOS_CLAVE: Array<{
  texto: string;
  valor?: string;
  numero?: number;
  desde?: number;
  decimales?: number;
  prefijo?: string;
  sufijo?: string;
}> = [
  { valor: 'Piedra y Acero', texto: 'Marmolería CNC y grabado láser MOPA en taller propio' },
  { prefijo: '±', numero: 0.1, desde: 2, decimales: 1, sufijo: ' mm', texto: 'Precisión en mecanizado de piedra y metal' },
  { valor: 'Apto exterior', texto: 'Bajo relieve con relleno epoxi liso y recocido inoxidable' },
  { valor: 'Pilar, Bs. As.', texto: 'Producción unitaria y en serie con envíos al país' },
];

const VARIEDADES_PIEDRA: Record<
  VariedadPiedra,
  { etiqueta: string; muestra: TipoMuestra; nota: string; espesor: string }
> = {
  negroBrasil: {
    etiqueta: 'Granito Negro Brasil',
    muestra: 'negroBrasil',
    espesor: '2 cm',
    nota: 'Contraste máximo con relleno dorado, blanco o plateado. Alta durabilidad a la intemperie.',
  },
  carrara: {
    etiqueta: 'Mármol Carrara',
    muestra: 'carrara',
    espesor: '2 cm',
    nota: 'Estética clásica con vetas naturales y bajo relieve oscuro liso con relleno epoxi.',
  },
  grisMara: {
    etiqueta: 'Granito Gris Mara',
    muestra: 'grisMara',
    espesor: '2 cm',
    nota: 'Granito nacional parejo y muy resistente, ideal para placas en serie y señalética.',
  },
};

const MEDIDAS_PIEDRA: Record<
  MedidaPiedra,
  { etiqueta: string; subtitulo: string; uso: string; proporcion: string }
> = {
  '20x30': {
    etiqueta: '20 × 30 cm',
    subtitulo: 'Estándar compacta',
    uso: 'Nichos, columbarios y placas recordatorias',
    proporcion: 'aspect-[3/2]',
  },
  '30x40': {
    etiqueta: '30 × 40 cm',
    subtitulo: 'Estándar mediana',
    uso: 'Lápidas, homenajes y placas institucionales',
    proporcion: 'aspect-[4/3]',
  },
  '40x60': {
    etiqueta: '40 × 60 cm',
    subtitulo: 'Estándar grande',
    uso: 'Señalética arquitectónica, frentes y cartelería',
    proporcion: 'aspect-[3/2]',
  },
  custom: {
    etiqueta: 'A medida',
    subtitulo: 'Según tu plano',
    uso: 'Proyectos especiales y series para marmolerías',
    proporcion: 'aspect-[4/3]',
  },
};

const FICHA_PIEDRA: Array<[string, string]> = [
  ['Piedras', 'Granito Negro Brasil, Mármol Carrara y Granito Gris Mara'],
  ['Grabado', 'Mecanizado CNC en bajo relieve con fresa de punta diamantada'],
  ['Terminación', 'Relleno epoxi liso con pintura apta para sol, lluvia y exterior'],
  ['Aplicaciones', 'Lápidas, nichos, placas conmemorativas, cartelería y tercerización'],
];

const FICHA_ACEROS: Array<[string, string]> = [
  ['Materiales', 'Acero inoxidable AISI 304 / 316L, aluminio anodizado y chapa pintada'],
  ['Técnica', 'Láser fibra MOPA (recocido negro en frío, color y grabado profundo) + CNC'],
  ['Tolerancia', '±0,1 mm en perforado y alineación de frentes de tablero'],
  ['Complementos', 'Corte láser de chapa, plegado, torneado y pintura industrial'],
];

const SERVICIOS_PIEDRA = [
  {
    titulo: 'Grabado CNC en mármol y granito',
    texto: 'Letras, fechas, escudos y diseños complejos mecanizados en bajo relieve con fresa diamantada sobre piedra natural.',
  },
  {
    titulo: 'Relleno epoxi liso de exterior',
    texto: 'Base lisa y relleno de alta adherencia en negro, dorado, blanco o plateado, pensado para resistir años a la intemperie.',
  },
  {
    titulo: 'Placas funerarias y conmemorativas',
    texto: 'Lápidas, placas para nichos y columbarios, señalética para cementerios parque y tercerización para marmolerías.',
  },
  {
    titulo: 'Señalética arquitectónica',
    texto: 'Placas institucionales, numeración exterior y cartelería sobria en piedra natural, unitarias o en serie.',
  },
];

const SERVICIOS_ACERO = [
  {
    titulo: 'Grabado láser MOPA en inoxidable',
    texto: 'Recocido negro en frío sin bajo relieve o grabado profundo en AISI 304 y 316L. Textos, logos, series, QR y DataMatrix.',
  },
  {
    titulo: 'Color por oxidación controlada',
    texto: 'Tonos dorados, azules, violetas y turquesas directamente sobre el acero inoxidable, sin tintas ni solventes.',
  },
  {
    titulo: 'Frentes de tablero mecanizados',
    texto: 'Ruteado CNC y rotulación láser en la misma pieza: cada texto queda exactamente alineado con su orificio.',
  },
  {
    titulo: 'Fabricación metálica integral',
    texto: 'Corte láser de chapa, plegado, torneado y pintura industrial para entregar el conjunto listo para montar.',
  },
];

const MATERIALES_PIEDRA: Array<{
  muestra: TipoMuestra;
  foto: string;
  nombre: string;
  resultado: string;
  descripcion: string;
  usos: string;
}> = [
  {
    muestra: 'negroBrasil',
    foto: FOTOS.negroBrasil,
    nombre: 'Granito Negro Brasil',
    resultado: 'Máximo contraste en bajo relieve',
    descripcion:
      'Piedra oscura de grano fino y pulido espejo que resalta tipografías y símbolos mecanizados con relleno dorado, blanco o plateado.',
    usos: 'Lápidas, placas conmemorativas, cartelería exterior',
  },
  {
    muestra: 'carrara',
    foto: FOTOS.carrara,
    nombre: 'Mármol Carrara',
    resultado: 'Bajo relieve clásico y elegante',
    descripcion:
      'Mecanizado CNC de trazo limpio con relleno epoxi liso oscuro, conservando la elegancia de las vetas naturales.',
    usos: 'Placas institucionales, nichos, placas recordatorias',
  },
  {
    muestra: 'grisMara',
    foto: FOTOS.grisMara,
    nombre: 'Granito Gris Mara',
    resultado: 'Resistencia y uniformidad en serie',
    descripcion:
      'Granito gris de excelente comportamiento a la intemperie, muy elegido para cementerios parque y señalética en cantidad.',
    usos: 'Cementerios, señalética urbana, placas estándar',
  },
];

const MATERIALES_ACERO: Array<{
  muestra: TipoMuestra;
  foto: string;
  nombre: string;
  resultado: string;
  descripcion: string;
  usos: string;
}> = [
  {
    muestra: 'inox',
    foto: FOTOS.inox,
    nombre: 'Acero inoxidable',
    resultado: 'Recocido negro sin bajo relieve',
    descripcion:
      'Marcado en frío con láser fibra MOPA sin quitar material, o grabado con surco para piezas expuestas a abrasión severa.',
    usos: 'Placas técnicas, señalética inoxidable, trazabilidad',
  },
  {
    muestra: 'color',
    foto: FOTOS.color,
    nombre: 'Color sobre inoxidable',
    resultado: 'Oxidación controlada sin tintas',
    descripcion:
      'Logramos dorados, azules, violetas y turquesas mediante control preciso de pulso láser directamente sobre el metal.',
    usos: 'Logos corporativos, identificación visual, piezas especiales',
  },
  {
    muestra: 'anodizado',
    foto: FOTOS.anodizado,
    nombre: 'Aluminio anodizado y chapa',
    resultado: 'Alto contraste, lectura a distancia',
    descripcion:
      'Rotulación permanente en aluminio anodizado y grabado que descubre el metal brillante sobre chapa pintada.',
    usos: 'Frentes de tablero, gabinetes, escalas y carcasas',
  },
];

type MaterialItem = (typeof MATERIALES_PIEDRA)[number];

const INDUSTRIAS = [
  {
    titulo: 'Marmolerías y funeraria',
    texto: 'Lápidas, placas para nichos, columbarios y tercerización de grabado CNC en granito Negro Brasil, Gris Mara y Carrara.',
  },
  {
    titulo: 'Arquitectura y señalética',
    texto: 'Placas institucionales, numeración exterior y cartelería permanente combinando piedra natural y acero inoxidable.',
  },
  {
    titulo: 'Tableristas y energía',
    texto: 'Frentes de tablero mecanizados y rotulados en aluminio anodizado, acero inoxidable o chapa pintada.',
  },
  {
    titulo: 'Oil & Gas y minería',
    texto: 'Identificación de válvulas, bridas y equipos en acero inoxidable con grabado profundo resistente a abrasión.',
  },
  {
    titulo: 'Farmacéutica y alimentaria',
    texto: 'Marcado por recocido en frío sobre inoxidable para trazabilidad sin cavidades ni desprendimiento de material.',
  },
  {
    titulo: 'Fabricantes de equipos',
    texto: 'Placas de características, códigos QR, números de serie y piezas mecanizadas para producción en serie.',
  },
];

const PASOS = [
  {
    numero: '01',
    titulo: 'Elegís piedra o metal',
    texto: 'Indicás el material, la medida (estándar o especial) y el texto o plano (DXF, DWG, PDF o foto con cotas).',
  },
  {
    numero: '02',
    titulo: 'Cotización clara',
    texto: 'Te enviamos un presupuesto formal con plazo de entrega, terminación de grabado y condiciones comerciales.',
  },
  {
    numero: '03',
    titulo: 'Fabricación en taller',
    texto: 'Mecanizamos la piedra con fresa diamantada y relleno epoxi liso, o grabamos el metal con láser fibra MOPA en Pilar.',
  },
  {
    numero: '04',
    titulo: 'Entrega lista para colocar',
    texto: 'Retirás en el taller o coordinamos el envío a todo el país con embalaje protector.',
  },
];

const MARQUESINA = [
  'Granito Negro Brasil',
  'Mármol Carrara',
  'Granito Gris Mara',
  'Bajo relieve CNC',
  'Relleno epoxi liso',
  'Placas 20×30 · 30×40 · 40×60',
  'Acero inoxidable AISI 304',
  'Láser fibra MOPA',
  'Grabado en color',
  'Frentes de tablero',
  'Aluminio anodizado',
  'Códigos QR y DataMatrix',
];

const ORIFICIOS = ['MARCHA', 'PARADA', 'RESET', 'AUTO', 'MANUAL', 'ALARMA'] as const;
type Orificio = (typeof ORIFICIOS)[number];

const DURACION_CICLO = 4800;

const CLASE_CAMPO =
  'w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-amber-700 focus:outline-none focus:ring-4 focus:ring-amber-700/15';
const CLASE_ETIQUETA = 'mb-2 block text-sm font-medium text-stone-700';

function formatearPeso(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

function esArchivoValido(archivo: File) {
  const nombre = archivo.name.toLowerCase();
  return EXTENSIONES.some((ext) => nombre.endsWith(ext));
}

/* ───────────────────────── PÁGINA ───────────────────────── */

export default function Home() {
  const [preseleccion, setPreseleccion] = useState<{
    servicio: string;
    material: string;
    detalle: string;
  } | null>(null);

  function cotizarPiedra(piedra: VariedadPiedra, medida: MedidaPiedra) {
    setPreseleccion({
      servicio: 'Grabado y mecanizado CNC en piedra',
      material: `${VARIEDADES_PIEDRA[piedra].etiqueta} · ${MEDIDAS_PIEDRA[medida].etiqueta}`,
      detalle: `Consulta por placa en ${VARIEDADES_PIEDRA[piedra].etiqueta}, medida ${MEDIDAS_PIEDRA[medida].etiqueta}, bajo relieve CNC con relleno epoxi liso.`,
    });
    document.getElementById('cotizar')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="np-pagina flex min-h-screen flex-col bg-white font-sans text-stone-900 antialiased selection:bg-amber-200">
      <style dangerouslySetInnerHTML={{ __html: ESTILOS }} />
      <Encabezado />
      <main>
        <Hero />
        <Marquesina />
        <SeccionPiedra onCotizar={cotizarPiedra} />
        <SeccionMateriales />
        <SeccionAceros />
        <SeccionServicios />
        <SeccionIndustrias />
        <SeccionProceso />
        <SeccionCotizacion preseleccion={preseleccion} />
      </main>
      <PiePagina />
      <WhatsAppWidget />
    </div>
  );
}

/* ───────────────────────── 1. ENCABEZADO ───────────────────────── */

function Encabezado() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [conSombra, setConSombra] = useState(false);
  const [activa, setActiva] = useState('');
  const barraRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const actualizar = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const avance = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (barraRef.current) barraRef.current.style.transform = `scaleX(${avance})`;
      setConSombra(window.scrollY > 8);
    };
    const alDesplazar = () => {
      if (!frame) frame = window.requestAnimationFrame(actualizar);
    };
    alDesplazar();
    window.addEventListener('scroll', alDesplazar, { passive: true });
    window.addEventListener('resize', alDesplazar);
    return () => {
      window.removeEventListener('scroll', alDesplazar);
      window.removeEventListener('resize', alDesplazar);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) setActiva(entrada.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    SECCIONES_OBSERVADAS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observador.observe(el);
    });
    return () => observador.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-white/92 backdrop-blur-md transition-shadow duration-300 ${
        conSombra ? 'border-stone-200 shadow-[0_10px_30px_-18px_rgba(28,25,23,0.28)]' : 'border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Principal" className="hidden items-center gap-6 text-sm font-medium text-stone-600 lg:flex">
          {ENLACES.filter((e) => !e.soloMovil).map((e) => {
            const esActiva = activa === e.href.slice(1);
            return (
              <a
                key={e.href}
                href={e.href}
                aria-current={esActiva ? 'true' : undefined}
                className={`group relative py-1 transition-colors hover:text-stone-900 ${esActiva ? 'text-stone-950 font-semibold' : ''}`}
              >
                {e.texto}
                <span
                  className={`np-grad-piedra absolute -bottom-0.5 left-0 h-0.5 w-full origin-left rounded-full transition-transform duration-300 ${
                    esActiva ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
          <a href="#cotizar" className="np-btn-piedra rounded-lg px-5 py-2.5 font-semibold text-white">
            Cotizar placa
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-900 hover:text-stone-950 lg:hidden"
        >
          {menuOpen ? 'Cerrar' : 'Menú'}
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            {menuOpen ? (
              <path strokeLinecap="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeWidth="1.5" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="np-caer border-t border-stone-200 bg-white px-4 pb-6 pt-2 lg:hidden">
          {ENLACES.map((e) => (
            <a
              key={e.href}
              href={e.href}
              onClick={() => setMenuOpen(false)}
              className={`block border-b border-stone-100 py-3 text-base transition-colors hover:text-amber-800 ${
                activa === e.href.slice(1) ? 'font-semibold text-stone-950' : 'text-stone-700'
              }`}
            >
              {e.texto}
            </a>
          ))}
          <a
            href="#cotizar"
            onClick={() => setMenuOpen(false)}
            className="np-btn-piedra mt-4 block rounded-lg px-4 py-3 text-center font-semibold text-white"
          >
            Cotizar placa
          </a>
        </div>
      )}

      <div
        ref={barraRef}
        aria-hidden="true"
        className="np-grad-piedra absolute inset-x-0 -bottom-px h-0.5 origin-left"
        style={{ transform: 'scaleX(0)' }}
      />
    </header>
  );
}

/* ───────────────────────── 2. PORTADA (ESTILO MARMOLERÍA INTERNACIONAL) ───────────────────────── */

function Hero() {
  function moverFoco(e: ReactPointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  }

  return (
    <section id="inicio" onPointerMove={moverFoco} className="relative isolate overflow-hidden bg-[#141210] text-stone-50">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="np-textura-basalto absolute inset-0" />
        <div className="np-orbe absolute -left-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-amber-700/15 blur-3xl" />
        <div className="np-orbe np-orbe-lento absolute -bottom-48 -right-32 hidden h-[28rem] w-[28rem] rounded-full bg-stone-500/20 blur-3xl sm:block" />
        <div className="np-foco-calido absolute inset-0" />
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-6">
          <p className="np-entrada flex items-center gap-3 text-sm font-medium tracking-wide text-amber-300">
            <span className="h-px w-8 bg-amber-400/80" />
            Marmolería CNC &amp; Grabado en Acero · Pilar, Bs. As.
          </p>
          <h1
            className="np-entrada mt-5 font-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]"
            style={{ animationDelay: '100ms' }}
          >
            Mármoles, granitos y <span className="np-texto-bronce">acero inoxidable</span> grabados a medida
          </h1>
          <p
            className="np-entrada mt-6 max-w-xl text-lg leading-relaxed text-stone-300"
            style={{ animationDelay: '200ms' }}
          >
            Especialistas en placas de piedra natural mecanizadas en bajo relieve CNC con relleno epoxi liso para
            exterior, y en grabado láser fibra MOPA sobre acero inoxidable, aluminio y frentes de tablero.
          </p>
          <div className="np-entrada mt-10 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '300ms' }}>
            <a
              href="#piedra"
              className="np-btn-piedra group inline-flex items-center justify-center gap-2 rounded-lg px-6 py-4 text-sm font-semibold text-white"
            >
              Ver mármoles y granitos
              <Flecha />
            </a>
            <a
              href="#metales"
              className="group inline-flex items-center justify-center gap-2 rounded-lg border border-stone-500/50 bg-white/[0.04] px-6 py-4 text-sm font-semibold text-stone-100 transition-colors hover:border-cyan-400/70 hover:bg-white/[0.08]"
            >
              Ver acero y láser MOPA
              <Flecha />
            </a>
          </div>
        </div>

        <div className="np-entrada relative lg:col-span-6" style={{ animationDelay: '250ms' }}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-stone-500/30 bg-stone-900 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]">
            <VideoFondo src={VIDEOS.hero} className="h-full w-full object-cover" respaldo={<GrabadoDemo />} />
          </div>
          <span className="np-flotar absolute -left-4 top-14 hidden rounded-lg border border-amber-400/30 bg-stone-950/90 px-3 py-2 font-mono text-xs text-amber-200 shadow-xl backdrop-blur sm:block">
            Fresa diamantada CNC
          </span>
          <span className="np-flotar np-flotar-2 absolute -right-3 bottom-20 hidden rounded-lg border border-cyan-400/30 bg-slate-950/90 px-3 py-2 font-mono text-xs text-cyan-200 shadow-xl backdrop-blur sm:block">
            Láser fibra MOPA
          </span>
        </div>
      </div>

      <div className="border-t border-white/10 bg-black/25">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {DATOS_CLAVE.map((d, i) => (
            <div key={d.texto} className="np-entrada py-6 pr-6" style={{ animationDelay: `${450 + i * 100}ms` }}>
              <p className="font-mono text-lg font-semibold tabular-nums text-stone-100">
                {d.numero !== undefined ? (
                  <>
                    {d.prefijo}
                    <Contador hasta={d.numero} desde={d.desde} decimales={d.decimales} />
                    {d.sufijo}
                  </>
                ) : (
                  d.valor
                )}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone-400">{d.texto}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Marquesina() {
  return (
    <div className="np-marquesina-wrap relative overflow-hidden border-b border-stone-200 bg-stone-50 py-5">
      <div className="np-marquesina flex w-max">
        {[0, 1].map((copia) => (
          <ul key={copia} aria-hidden={copia === 1 ? true : undefined} className="flex shrink-0 items-center">
            {MARQUESINA.map((t) => (
              <li
                key={t}
                className="flex items-center gap-6 whitespace-nowrap pr-6 text-sm font-medium uppercase tracking-[0.2em] text-stone-500"
              >
                <span className="h-1.5 w-1.5 rotate-45 bg-amber-700/80" />
                {t}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── 3. MÁRMOLES Y GRANITOS (PRIMER LUGAR + MEDIDAS ESTÁNDAR) ───────────────────────── */

function SeccionPiedra({
  onCotizar,
}: {
  onCotizar: (piedra: VariedadPiedra, medida: MedidaPiedra) => void;
}) {
  const [variedad, setVariedad] = useState<VariedadPiedra>('negroBrasil');
  const [medida, setMedida] = useState<MedidaPiedra>('30x40');

  const actual = VARIEDADES_PIEDRA[variedad];
  const dim = MEDIDAS_PIEDRA[medida];
  const fotoVariedad = FOTOS[variedad];

  return (
    <section id="piedra" className="border-b border-stone-200 bg-stone-50 py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <Revelar className="lg:col-span-6">
          <EncabezadoSeccion
            tono="piedra"
            antetitulo="División principal · Marmolería CNC"
            titulo="Mármoles y granitos grabados en bajo relieve"
            texto="Trabajamos para cementerios parque, marmolerías, casas velatorias y proyectos arquitectónicos. Mecanizamos con fresa de punta diamantada y aplicamos relleno epoxi liso de alta durabilidad para exterior."
          />

          {/* Selector de piedra */}
          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
              1. Elegí el tipo de piedra
            </p>
            <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Variedades de piedra">
              {(Object.keys(VARIEDADES_PIEDRA) as VariedadPiedra[]).map((k) => {
                const activo = k === variedad;
                return (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={activo}
                    onClick={() => setVariedad(k)}
                    className={`rounded-lg border px-4 py-2.5 text-xs font-semibold transition-all ${
                      activo
                        ? 'border-stone-900 bg-stone-900 text-amber-200 shadow-sm'
                        : 'border-stone-300 bg-white text-stone-700 hover:border-stone-600'
                    }`}
                  >
                    {VARIEDADES_PIEDRA[k].etiqueta}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selector de medidas estándar */}
          <div className="mt-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
              2. Elegí la medida estándar
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4" role="radiogroup" aria-label="Medidas estándar de placa">
              {(Object.keys(MEDIDAS_PIEDRA) as MedidaPiedra[]).map((m) => {
                const activo = m === medida;
                const info = MEDIDAS_PIEDRA[m];
                return (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={activo}
                    onClick={() => setMedida(m)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      activo
                        ? 'border-amber-700 bg-amber-50/70 shadow-sm ring-1 ring-amber-700/30'
                        : 'border-stone-300 bg-white hover:border-stone-500'
                    }`}
                  >
                    <span className={`block font-mono text-sm font-bold ${activo ? 'text-stone-950' : 'text-stone-800'}`}>
                      {info.etiqueta}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-stone-500">{info.subtitulo}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-xs text-stone-600">
              <strong className="font-semibold text-stone-800">Uso habitual:</strong> {dim.uso}. Espesor estándar{' '}
              {actual.espesor}.
            </p>
          </div>

          <dl className="mt-8 divide-y divide-stone-200 border-y border-stone-200 text-sm">
            {FICHA_PIEDRA.map(([dato, valor]) => (
              <div key={dato} className="grid grid-cols-3 gap-4 py-3 transition-colors hover:bg-stone-100/70">
                <dt className="font-medium text-stone-900">{dato}</dt>
                <dd className="col-span-2 text-stone-600">{valor}</dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={() => onCotizar(variedad, medida)}
            className="np-btn-piedra group mt-8 inline-flex items-center gap-2 rounded-lg px-7 py-4 text-sm font-semibold text-white"
          >
            Cotizar {actual.etiqueta} ({dim.etiqueta})
            <Flecha />
          </button>
        </Revelar>

        <Revelar retraso={120} className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-stone-300 bg-white p-5 shadow-[0_30px_70px_-35px_rgba(28,25,23,0.4)]">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-semibold text-stone-900">{actual.etiqueta}</span>
              <span className="rounded-full bg-stone-100 px-3 py-1 font-mono font-medium text-stone-700">
                {dim.etiqueta} · {actual.espesor}
              </span>
            </div>

            <div className={`group relative ${dim.proporcion} overflow-hidden rounded-xl border border-stone-300 bg-stone-200`}>
              <Foto
                src={fotoVariedad}
                alt={`Placa en ${actual.etiqueta} de ${dim.etiqueta}`}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                respaldo={<Muestra tipo={actual.muestra} medida={dim.etiqueta} />}
              />
            </div>

            <p className="mt-4 border-l-2 border-amber-700 pl-3 text-xs leading-relaxed text-stone-600">
              {actual.nota}
            </p>
          </div>
        </Revelar>
      </div>
    </section>
  );
}

/* ───────────────────────── 4. MATERIALES ORDENADOS (SIN MEZCLAR) ───────────────────────── */

function SeccionMateriales() {
  return (
    <section id="materiales" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion
            tono="piedra"
            antetitulo="Catálogo ordenado"
            titulo="Materiales y terminaciones"
            texto="Separamos claramente nuestra línea de marmolería CNC de la línea de metales con láser fibra MOPA para que encuentres rápido el acabado que necesitás."
          />
        </Revelar>

        {/* Bloque 1: Mármoles y Granitos */}
        <div className="mt-14">
          <Revelar>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-stone-200 pb-3">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-stone-900">1. Mármoles y granitos</h3>
                <p className="mt-1 text-sm text-stone-600">Mecanizado CNC en bajo relieve con relleno epoxi liso.</p>
              </div>
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                Línea piedra natural
              </span>
            </div>
          </Revelar>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MATERIALES_PIEDRA.map((m, i) => (
              <Revelar key={m.nombre} retraso={i * 90} className="h-full">
                <TarjetaMaterial material={m} tono="piedra" />
              </Revelar>
            ))}
          </div>
        </div>

        {/* Bloque 2: Aceros y Metales */}
        <div className="mt-16">
          <Revelar>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-slate-900">2. Aceros y metales técnicos</h3>
                <p className="mt-1 text-sm text-slate-600">Láser fibra MOPA, recocido en frío, color y frentes de tablero.</p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                Línea metal y láser
              </span>
            </div>
          </Revelar>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MATERIALES_ACERO.map((m, i) => (
              <Revelar key={m.nombre} retraso={i * 90} className="h-full">
                <TarjetaMaterial material={m} tono="acero" />
              </Revelar>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TarjetaMaterial({ material: m, tono }: { material: MaterialItem; tono: 'piedra' | 'acero' }) {
  const ref = useRef<HTMLElement>(null);
  const esPiedra = tono === 'piedra';

  function alMover(e: ReactPointerEvent<HTMLElement>) {
    const el = ref.current;
    if (e.pointerType !== 'mouse' || !el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${((0.5 - y) * 6).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((x - 0.5) * 6).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
  }

  function alSalir() {
    ref.current?.style.setProperty('--rx', '0deg');
    ref.current?.style.setProperty('--ry', '0deg');
  }

  return (
    <article
      ref={ref}
      onPointerMove={alMover}
      onPointerLeave={alSalir}
      className={`np-tarjeta group relative flex h-full flex-col overflow-hidden rounded-xl border bg-white ${
        esPiedra ? 'border-stone-200 np-tarjeta-piedra' : 'border-slate-200'
      }`}
    >
      <div className="aspect-[4/3] overflow-hidden">
        <Foto
          src={m.foto}
          alt={m.nombre}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          respaldo={<Muestra tipo={m.muestra} />}
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h4 className="text-lg font-semibold text-stone-900">{m.nombre}</h4>
        <p className={`mt-1 text-sm font-medium ${esPiedra ? 'text-amber-800' : 'text-blue-700'}`}>{m.resultado}</p>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">{m.descripcion}</p>
        <p className="mt-5 border-t border-stone-100 pt-4 text-xs text-stone-500">{m.usos}</p>
      </div>
    </article>
  );
}

/* ───────────────────────── 5. DIVISIÓN ACEROS Y METALES ───────────────────────── */

function SeccionAceros() {
  return (
    <section id="metales" className="border-y border-slate-200 bg-slate-50 py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <Revelar className="lg:col-span-7">
          <EncabezadoSeccion
            tono="acero"
            antetitulo="Segunda división · Acero y metales"
            titulo="Grabado láser MOPA y frentes de tablero"
            texto="Marcamos acero inoxidable AISI 304 y 316L mediante recocido en frío (negro profundo, sin bajo relieve), color por oxidación controlada o grabado profundo. Además, mecanizamos y rotulamos frentes de tablero en aluminio anodizado y chapa pintada en la misma pieza."
          />
          <dl className="mt-8 divide-y divide-slate-200 border-y border-slate-200 text-sm">
            {FICHA_ACEROS.map(([dato, valor]) => (
              <div key={dato} className="grid grid-cols-3 gap-4 py-3 transition-colors hover:bg-white">
                <dt className="font-medium text-slate-900">{dato}</dt>
                <dd className="col-span-2 text-slate-600">{valor}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 border-l-2 border-blue-600 pl-4 text-sm leading-relaxed text-slate-600">
            Ideal para placas técnicas, trazabilidad industrial, señalética inoxidable y tableristas que buscan entregar
            el frente listo para montar.
          </p>
          <a
            href="#cotizar"
            className="np-btn group mt-8 inline-flex items-center gap-2 rounded-lg px-7 py-4 text-sm font-semibold text-white"
          >
            Cotizar trabajo en acero
            <Flecha />
          </a>
        </Revelar>

        <Revelar retraso={150} className="lg:col-span-5">
          <div className="aspect-square min-h-[22rem] overflow-hidden rounded-2xl border border-slate-200 shadow-[0_30px_60px_-30px_rgba(2,6,23,0.5)] sm:aspect-[4/3]">
            <PanelFrente />
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
            <span className="np-parpadeo h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
            Probá los pulsadores: así queda cada rótulo alineado con su orificio.
          </p>
          {FOTOS.frentes && (
            <div className="mt-4 aspect-[16/9] overflow-hidden rounded-xl border border-slate-200">
              <Foto
                src={FOTOS.frentes}
                alt="Frente de tablero mecanizado y rotulado"
                className="h-full w-full object-cover"
                respaldo={null}
              />
            </div>
          )}
        </Revelar>
      </div>
    </section>
  );
}

/* ───────────────────────── 6. SERVICIOS ───────────────────────── */

function SeccionServicios() {
  return (
    <section id="servicios" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion
            tono="piedra"
            antetitulo="Qué hacemos"
            titulo="Marmolería de precisión y taller metalúrgico"
            texto="Dos procesos especializados bajo un mismo techo: fresa diamantada CNC para piedra natural y láser fibra MOPA para acero y metales técnicos."
          />
        </Revelar>
        <div className="mt-14 grid gap-12 lg:grid-cols-2">
          <GrupoServicios titulo="Mármoles y granitos" nota="Fresa diamantada CNC" tono="piedra" items={SERVICIOS_PIEDRA} />
          <GrupoServicios titulo="Acero y metales" nota="Láser fibra MOPA" tono="acero" items={SERVICIOS_ACERO} />
        </div>
      </div>
    </section>
  );
}

function GrupoServicios({
  titulo,
  nota,
  tono,
  items,
}: {
  titulo: string;
  nota: string;
  tono: 'piedra' | 'acero';
  items: Array<{ titulo: string; texto: string }>;
}) {
  const esPiedra = tono === 'piedra';
  return (
    <div>
      <Revelar>
        <div className="flex items-center justify-between gap-4 pb-3">
          <h3 className="font-serif text-xl font-semibold text-stone-900">{titulo}</h3>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              esPiedra ? 'bg-stone-200/80 text-stone-800' : 'bg-blue-50 text-blue-700'
            }`}
          >
            {nota}
          </span>
        </div>
        <div className={`h-0.5 rounded-full ${esPiedra ? 'np-grad-piedra' : 'np-grad'}`} />
      </Revelar>
      <ul className="divide-y divide-stone-200">
        {items.map((s, i) => (
          <li key={s.titulo}>
            <Revelar retraso={100 + i * 80}>
              <div className="group relative py-5 pl-6">
                <span className="absolute bottom-5 left-0 top-5 w-0.5 rounded-full bg-stone-200" />
                <span
                  className={`absolute bottom-5 left-0 top-5 w-0.5 origin-top scale-y-0 rounded-full transition-transform duration-300 group-hover:scale-y-100 ${
                    esPiedra ? 'bg-gradient-to-b from-stone-900 to-amber-700' : 'np-grad'
                  }`}
                />
                <h4
                  className={`font-semibold text-stone-900 transition-colors duration-300 ${
                    esPiedra ? 'group-hover:text-amber-800' : 'group-hover:text-blue-700'
                  }`}
                >
                  {s.titulo}
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{s.texto}</p>
              </div>
            </Revelar>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────────────────── 7. INDUSTRIAS ───────────────────────── */

function SeccionIndustrias() {
  return (
    <section id="industrias" className="border-t border-stone-200 bg-stone-50 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion tono="piedra" antetitulo="Sectores" titulo="A quiénes proveemos" />
        </Revelar>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIAS.map((ind, i) => (
            <Revelar key={ind.titulo} retraso={(i % 3) * 90} className="h-full">
              <div className="group relative h-full overflow-hidden rounded-xl border border-stone-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-amber-700/40 hover:shadow-[0_24px_48px_-28px_rgba(28,25,23,0.28)]">
                <span
                  aria-hidden="true"
                  className="np-grad-piedra absolute inset-x-0 top-0 h-0.5 origin-left scale-x-[0.18] transition-transform duration-500 group-hover:scale-x-100"
                />
                <span className="font-mono text-xs font-semibold text-amber-800">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-lg font-semibold text-stone-900">{ind.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{ind.texto}</p>
              </div>
            </Revelar>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 8. CÓMO TRABAJAMOS ───────────────────────── */

function SeccionProceso() {
  const [ref, visible] = useEnPantalla<HTMLOListElement>();
  const [activo, setActivo] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (!visible || pausado) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setActivo((a) => (a + 1) % PASOS.length), 2800);
    return () => window.clearInterval(t);
  }, [visible, pausado]);

  return (
    <section id="proceso" className="relative isolate overflow-hidden bg-[#141210] py-24 text-stone-50">
      <div aria-hidden="true" className="np-textura-basalto absolute inset-0 -z-10 opacity-70" />
      <div
        aria-hidden="true"
        className="np-orbe absolute -right-40 top-0 -z-10 h-96 w-96 rounded-full bg-amber-700/15 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion oscuro tono="piedra" antetitulo="Proceso" titulo="Cómo trabajamos" />
        </Revelar>

        <div className="mt-14 hidden h-px overflow-hidden rounded-full bg-white/10 lg:block">
          <div
            className="np-grad-piedra h-full transition-[width] duration-700 ease-out"
            style={{ width: visible ? `${((activo + 1) / PASOS.length) * 100}%` : '0%' }}
          />
        </div>

        <ol ref={ref} className="mt-14 grid gap-6 sm:grid-cols-2 lg:mt-6 lg:grid-cols-4">
          {PASOS.map((p, i) => {
            const esActivo = i === activo;
            return (
              <li
                key={p.numero}
                className="h-full"
                onMouseEnter={() => {
                  setActivo(i);
                  setPausado(true);
                }}
                onMouseLeave={() => setPausado(false)}
              >
                <Revelar retraso={i * 120} className="h-full">
                  <div
                    className={`h-full rounded-xl border p-6 transition-colors duration-500 ${
                      esActivo ? 'border-amber-400/50 bg-white/[0.08]' : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full font-mono text-sm font-semibold transition-all duration-500 ${
                        esActivo
                          ? 'np-grad-piedra text-white shadow-[0_0_24px_rgba(200,169,106,0.4)]'
                          : 'border border-white/20 text-amber-300'
                      }`}
                    >
                      {p.numero}
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-white">{p.titulo}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone-300">{p.texto}</p>
                  </div>
                </Revelar>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── 9. COTIZACIÓN ───────────────────────── */

function SeccionCotizacion({
  preseleccion,
}: {
  preseleccion: { servicio: string; material: string; detalle: string } | null;
}) {
  const [archivos, setArchivos] = useState<FileList | null>(null);
  const [estado, setEstado] = useState<EstadoEnvio>('idle');
  const [errorEnvio, setErrorEnvio] = useState('');
  const [arrastrando, setArrastrando] = useState(false);
  const [avisoArchivos, setAvisoArchivos] = useState('');
  const [servicio, setServicio] = useState('Grabado y mecanizado CNC en piedra');
  const [material, setMaterial] = useState('');
  const [mensaje, setMensaje] = useState('');
  const inputArchivosRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!preseleccion) return;
    setServicio(preseleccion.servicio);
    setMaterial(preseleccion.material);
    setMensaje(preseleccion.detalle);
  }, [preseleccion]);

  const listaArchivos = archivos ? Array.from(archivos) : [];
  const pesoArchivos = listaArchivos.reduce((total, a) => total + a.size, 0);
  const excedeLimite = pesoArchivos > LIMITE_BYTES;

  async function enviarFormulario(form: HTMLFormElement) {
    if (excedeLimite) {
      setEstado('error');
      setErrorEnvio(
        `Los archivos adjuntos superan los ${LIMITE_MB} MB. Quitá alguno o envialos directamente a ${CORREO}.`
      );
      return;
    }

    setEstado('enviando');
    setErrorEnvio('');

    try {
      const res = await fetch('/api/cotizacion', {
        method: 'POST',
        body: new FormData(form),
      });

      if (res.status === 413) {
        throw new Error(
          `Los archivos son demasiado pesados (máximo ${LIMITE_MB} MB en total). Envialos directamente a ${CORREO}.`
        );
      }

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error ?? 'No pudimos enviar la solicitud. Probá de nuevo en unos minutos.');
      }

      form.reset();
      setServicio('Grabado y mecanizado CNC en piedra');
      setMaterial('');
      setMensaje('');
      setArchivos(null);
      setAvisoArchivos('');
      setEstado('ok');
      document.getElementById('cotizar')?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      setEstado('error');
      setErrorEnvio(
        err instanceof Error && err.name !== 'TypeError'
          ? err.message
          : 'No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.'
      );
    }
  }

  function quitarArchivos() {
    if (inputArchivosRef.current) inputArchivosRef.current.value = '';
    setArchivos(null);
    setAvisoArchivos('');
  }

  function alSoltar(e: ReactDragEvent<HTMLDivElement>) {
    e.preventDefault();
    setArrastrando(false);
    const input = inputArchivosRef.current;
    const soltados = Array.from(e.dataTransfer.files);
    if (!input || soltados.length === 0) return;

    const validos = soltados.filter(esArchivoValido);
    if (validos.length === 0) {
      setAvisoArchivos('Formato no admitido. Usá PDF, DXF, DWG, STEP, JPG o PNG.');
      return;
    }

    try {
      const transferencia = new DataTransfer();
      validos.forEach((a) => transferencia.items.add(a));
      input.files = transferencia.files;
      setArchivos(input.files);
      setAvisoArchivos(
        validos.length < soltados.length ? 'Algunos archivos se omitieron por tener un formato no admitido.' : ''
      );
    } catch {
      setAvisoArchivos('Tu navegador no permite arrastrar archivos. Usá "Seleccionar archivos".');
    }
  }

  return (
    <section id="cotizar" className="bg-white py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <Revelar className="lg:col-span-4">
          <EncabezadoSeccion
            tono="piedra"
            antetitulo="Presupuestos"
            titulo="Cotizá tu placa en piedra o acero"
            texto="Adjuntá tu plano (PDF, DXF, DWG, STEP) o mandanos el texto, la medida y el material deseado."
          />
          <div className="mt-8 space-y-2 border-t border-stone-200 pt-6 text-sm text-stone-600">
            <ContactoItem icono={<IconoWhatsApp className="h-5 w-5" />} titulo="WhatsApp">
              <a
                href={`https://wa.me/${WHATSAPP_NUMERO}`}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-amber-800"
              >
                {WHATSAPP_VISIBLE}
              </a>
            </ContactoItem>
            <ContactoItem icono={<IconoCorreo />} titulo="Correo">
              <a href={`mailto:${CORREO}`} className="break-all transition-colors hover:text-amber-800">
                {CORREO}
              </a>
            </ContactoItem>
            <ContactoItem icono={<IconoReloj />} titulo="Horario">
              Lunes a viernes de 08:00 a 18:00 hs
            </ContactoItem>
          </div>
        </Revelar>

        <Revelar retraso={120} className="lg:col-span-8">
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-6 shadow-[0_30px_60px_-40px_rgba(28,25,23,0.3)] sm:p-10">
            {estado === 'ok' ? (
              <div role="status" className="np-entrada rounded-xl border border-emerald-500/60 bg-emerald-50 p-8 text-center">
                <svg viewBox="0 0 52 52" className="mx-auto h-14 w-14 text-emerald-600" aria-hidden="true">
                  <circle className="np-check-circulo" cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path
                    className="np-check-tilde"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 27l7 7 15-15"
                  />
                </svg>
                <h3 className="mt-4 text-xl font-semibold text-emerald-900">Solicitud enviada</h3>
                <p className="mt-2 text-sm text-emerald-800">
                  Recibimos tu solicitud. Te respondemos a la brevedad con una cotización formal.
                </p>
                <button
                  type="button"
                  onClick={() => setEstado('idle')}
                  className="mt-6 text-sm font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
                >
                  Enviar otra solicitud
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void enviarFormulario(e.currentTarget);
                }}
                className="space-y-6"
              >
                {/* Campo trampa anti-spam */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="f-website">No completar este campo</label>
                  <input type="text" id="f-website" name="website" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="f-nombre" className={CLASE_ETIQUETA}>
                      Nombre y apellido *
                    </label>
                    <input
                      type="text"
                      id="f-nombre"
                      name="nombre"
                      required
                      maxLength={120}
                      autoComplete="name"
                      placeholder="Tu nombre completo"
                      className={CLASE_CAMPO}
                    />
                  </div>

                  <div>
                    <label htmlFor="f-empresa" className={CLASE_ETIQUETA}>
                      Empresa / Marmolería / Particular *
                    </label>
                    <input
                      type="text"
                      id="f-empresa"
                      name="empresa"
                      required
                      maxLength={120}
                      autoComplete="organization"
                      placeholder="Razón social o particular"
                      className={CLASE_CAMPO}
                    />
                  </div>

                  <div>
                    <label htmlFor="f-cargo" className={CLASE_ETIQUETA}>
                      Cargo / área
                    </label>
                    <input
                      type="text"
                      id="f-cargo"
                      name="cargo"
                      maxLength={120}
                      autoComplete="organization-title"
                      placeholder="Ej: Compras, Marmolería, Ingeniería"
                      className={CLASE_CAMPO}
                    />
                  </div>

                  <div>
                    <label htmlFor="f-email" className={CLASE_ETIQUETA}>
                      Correo electrónico *
                    </label>
                    <input
                      type="email"
                      id="f-email"
                      name="email"
                      required
                      maxLength={160}
                      autoComplete="email"
                      placeholder="nombre@empresa.com"
                      className={CLASE_CAMPO}
                    />
                  </div>

                  <div>
                    <label htmlFor="f-telefono" className={CLASE_ETIQUETA}>
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      id="f-telefono"
                      name="telefono"
                      required
                      maxLength={60}
                      autoComplete="tel"
                      placeholder="+54 9 ..."
                      className={CLASE_CAMPO}
                    />
                  </div>

                  <div>
                    <label htmlFor="f-ubicacion" className={CLASE_ETIQUETA}>
                      Localidad / provincia *
                    </label>
                    <input
                      type="text"
                      id="f-ubicacion"
                      name="ubicacion"
                      required
                      maxLength={120}
                      defaultValue="Argentina"
                      className={CLASE_CAMPO}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div>
                    <label htmlFor="f-servicio" className={CLASE_ETIQUETA}>
                      Servicio *
                    </label>
                    <select
                      id="f-servicio"
                      name="servicio"
                      required
                      value={servicio}
                      onChange={(e) => setServicio(e.target.value)}
                      className={CLASE_CAMPO}
                    >
                      <option value="Grabado y mecanizado CNC en piedra">Mármoles y granitos (CNC)</option>
                      <option value="Industria funeraria (piedra y acero)">Industria funeraria (piedra y acero)</option>
                      <option value="Grabado láser en acero inoxidable">Grabado láser en acero inoxidable</option>
                      <option value="Frentes de tablero">Frentes de tablero</option>
                      <option value="Fabricación integral (corte, plegado, torneado, pintura)">
                        Fabricación integral
                      </option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="f-material" className={CLASE_ETIQUETA}>
                      Material y medida
                    </label>
                    <input
                      type="text"
                      id="f-material"
                      name="material"
                      maxLength={160}
                      value={material}
                      onChange={(e) => setMaterial(e.target.value)}
                      placeholder="Ej: Negro Brasil 30×40 o AISI 304"
                      className={CLASE_CAMPO}
                    />
                  </div>

                  <div>
                    <label htmlFor="f-cantidad" className={CLASE_ETIQUETA}>
                      Cantidad estimada
                    </label>
                    <input
                      type="text"
                      id="f-cantidad"
                      name="cantidad"
                      maxLength={160}
                      placeholder="Ej: 1 placa / 50 piezas"
                      className={CLASE_CAMPO}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="f-plazo" className={CLASE_ETIQUETA}>
                    Plazo deseado de entrega
                  </label>
                  <input
                    type="text"
                    id="f-plazo"
                    name="plazo"
                    maxLength={160}
                    placeholder="Ej: Urgente / 1 semana / sin apuro"
                    className={CLASE_CAMPO}
                  />
                </div>

                <div>
                  <span className={CLASE_ETIQUETA}>Plano, esquema o foto (PDF, DXF, DWG, STEP, JPG, PNG)</span>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (!arrastrando) setArrastrando(true);
                    }}
                    onDragLeave={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setArrastrando(false);
                    }}
                    onDrop={alSoltar}
                    className={`group rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                      arrastrando
                        ? 'border-amber-700 bg-amber-50'
                        : excedeLimite
                          ? 'border-red-300 bg-white'
                          : 'border-stone-300 bg-white hover:border-amber-700'
                    }`}
                  >
                    <input
                      ref={inputArchivosRef}
                      type="file"
                      id="file-upload"
                      name="archivos"
                      multiple
                      accept=".pdf,.dxf,.dwg,.step,.stp,.png,.jpg,.jpeg"
                      onChange={(e) => {
                        setArchivos(e.target.files);
                        setAvisoArchivos('');
                      }}
                      className="hidden"
                    />
                    <svg
                      className={`mx-auto h-8 w-8 text-amber-800 transition-transform duration-300 ${
                        arrastrando ? '-translate-y-1' : 'group-hover:-translate-y-1'
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
                      />
                    </svg>
                    <p className="mt-3 text-sm">
                      <label
                        htmlFor="file-upload"
                        className="cursor-pointer font-semibold text-amber-800 hover:text-amber-900"
                      >
                        Seleccionar archivos
                      </label>
                      <span className="text-stone-500"> o arrastralos acá</span>
                    </p>
                    <span className={`mt-2 block text-sm ${excedeLimite ? 'text-red-600' : 'text-stone-500'}`}>
                      {listaArchivos.length > 0
                        ? `${listaArchivos.length} archivo(s) seleccionado(s) · ${formatearPeso(pesoArchivos)}${
                            excedeLimite ? ` — supera el máximo de ${LIMITE_MB} MB` : ''
                          }`
                        : 'Planos 2D, modelos 3D o fotos con medidas'}
                    </span>
                    {listaArchivos.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                        {listaArchivos.map((a, i) => (
                          <span
                            key={`${a.name}-${i}`}
                            className="max-w-[14rem] truncate rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-700"
                          >
                            {a.name}
                          </span>
                        ))}
                        <button
                          type="button"
                          onClick={quitarArchivos}
                          className="text-xs font-medium text-stone-500 underline underline-offset-2 hover:text-red-600"
                        >
                          Quitar
                        </button>
                      </div>
                    )}
                    {avisoArchivos && <span className="mt-2 block text-xs text-amber-700">{avisoArchivos}</span>}
                    <span className="mt-2 block text-xs text-stone-400">
                      Máximo {LIMITE_MB} MB en total. Archivos más pesados: envialos a {CORREO}
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="f-mensaje" className={CLASE_ETIQUETA}>
                    Mensaje, texto a grabar o especificaciones
                  </label>
                  <textarea
                    id="f-mensaje"
                    name="mensaje"
                    rows={4}
                    maxLength={5000}
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    placeholder="Detallá el texto a grabar, color de relleno, medidas o requisitos técnicos..."
                    className={CLASE_CAMPO}
                  />
                </div>

                {estado === 'error' && errorEnvio && (
                  <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">
                    {errorEnvio}
                    <span className="mt-2 block text-red-700">
                      Si el problema sigue, escribinos por WhatsApp o a {CORREO}.
                    </span>
                  </div>
                )}

                <div className="flex flex-col items-center justify-between gap-4 border-t border-stone-200 pt-6 sm:flex-row">
                  <span className="text-xs text-stone-500">Respondemos con una cotización formal.</span>
                  <button
                    type="submit"
                    disabled={estado === 'enviando'}
                    className="np-btn-piedra group inline-flex w-full items-center justify-center gap-2 rounded-lg px-8 py-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {estado === 'enviando' ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        Enviar solicitud de cotización
                        <Flecha />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Revelar>
      </div>
    </section>
  );
}

/* ───────────────────────── 10. PIE DE PÁGINA ───────────────────────── */

function PiePagina() {
  return (
    <footer className="mt-auto bg-[#0c0a09] text-sm text-stone-400">
      <div aria-hidden="true" className="np-grad-piedra h-px w-full" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <Logo claro />
          <p className="mt-4 leading-relaxed">
            Marmolería CNC en bajo relieve y grabado láser fibra MOPA en acero y metales.
          </p>
          <p className="mt-4">
            CUIT <span className="text-stone-200">30-71924978-3</span>
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-white">Taller</h3>
          <p className="mt-3">Pilar, Buenos Aires, Argentina</p>
          <p className="mt-1">Lunes a viernes de 08:00 a 18:00 hs</p>
        </div>

        <div>
          <h3 className="font-semibold text-white">Contacto</h3>
          <p className="mt-3">
            WhatsApp:{' '}
            <a
              href={`https://wa.me/${WHATSAPP_NUMERO}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-200 transition-colors hover:text-amber-300"
            >
              {WHATSAPP_VISIBLE}
            </a>
          </p>
          <p className="mt-1 break-all">
            Correo:{' '}
            <a href={`mailto:${CORREO}`} className="text-stone-200 transition-colors hover:text-amber-300">
              {CORREO}
            </a>
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-white">Industrias</h3>
          <ul className="mt-3 space-y-1">
            {INDUSTRIAS.map((ind) => (
              <li key={ind.titulo}>{ind.titulo}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-stone-500 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>
            © <AnioActual /> NP Solutions. Todos los derechos reservados.
          </p>
          <p>Pilar · Buenos Aires · República Argentina</p>
        </div>
      </div>
    </footer>
  );
}

/* ───────────────────────── COMPONENTES ───────────────────────── */

function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <a href="#" className="group flex items-center gap-3">
      <span className={`flex h-10 items-center ${claro ? 'rounded-lg bg-white px-2 py-1.5' : ''}`}>
        <Foto
          src={LOGO}
          alt=""
          className="h-full w-auto transition-transform duration-300 group-hover:scale-105"
          respaldo={<span className="np-logo-np text-[1.75rem] font-black leading-none tracking-tighter">NP</span>}
        />
      </span>
      <span className="leading-tight">
        <span
          className={`block text-[15px] uppercase tracking-[0.14em] ${claro ? 'text-white' : 'text-stone-800'}`}
        >
          <span className="font-bold">NP</span> Solutions
        </span>
        <span className={`block text-xs ${claro ? 'text-stone-400' : 'text-stone-500'}`}>
          Mármol · Granito · Acero
        </span>
      </span>
    </a>
  );
}

function EncabezadoSeccion({
  antetitulo,
  titulo,
  texto,
  oscuro = false,
  tono = 'piedra',
}: {
  antetitulo: string;
  titulo: string;
  texto?: string;
  oscuro?: boolean;
  tono?: 'piedra' | 'acero';
}) {
  const esPiedra = tono === 'piedra';
  return (
    <div className="max-w-3xl">
      <p
        className={`flex items-center gap-3 text-sm font-semibold ${
          oscuro ? (esPiedra ? 'text-amber-300' : 'text-cyan-300') : esPiedra ? 'text-amber-800' : 'text-blue-700'
        }`}
      >
        <span className={`${esPiedra ? 'np-grad-piedra' : 'np-grad'} np-kicker h-0.5 w-8 rounded-full`} />
        {antetitulo}
      </p>
      <h2
        className={`mt-4 font-serif text-3xl font-semibold tracking-tight sm:text-4xl ${
          oscuro ? 'text-white' : 'text-stone-900'
        }`}
      >
        {titulo}
      </h2>
      {texto && (
        <p className={`mt-4 text-lg leading-relaxed ${oscuro ? 'text-stone-300' : 'text-stone-600'}`}>{texto}</p>
      )}
    </div>
  );
}

function ContactoItem({ icono, titulo, children }: { icono: ReactNode; titulo: string; children: ReactNode }) {
  return (
    <div className="group -mx-3 flex items-start gap-4 rounded-xl border border-transparent p-3 transition-colors hover:border-stone-200 hover:bg-stone-50">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stone-200/70 text-stone-800 transition-colors group-hover:bg-stone-900 group-hover:text-amber-200">
        {icono}
      </span>
      <div>
        <span className="block font-medium text-stone-900">{titulo}</span>
        {children}
      </div>
    </div>
  );
}

function Flecha() {
  return (
    <svg
      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

function IconoCorreo() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm0 1 8 6 8-6"
      />
    </svg>
  );
}

function IconoReloj() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <circle cx="12" cy="12" r="9" strokeWidth="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 7v5l3 2" />
    </svg>
  );
}

function IconoWhatsApp({ className = '' }: { className?: string }) {
  return (
    <svg className={`fill-current ${className}`} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
  );
}

function useEnPantalla<T extends Element>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada?.isIntersecting) {
          setVisible(true);
          observador.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return [ref, visible] as const;
}

function Revelar({ children, retraso = 0, className = '' }: { children: ReactNode; retraso?: number; className?: string }) {
  const [ref, visible] = useEnPantalla<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`np-revelar ${visible ? 'np-visible' : ''} ${className}`}
      style={{ transitionDelay: `${retraso}ms` }}
    >
      {children}
    </div>
  );
}

function Contador({ hasta, desde = 0, decimales = 0 }: { hasta: number; desde?: number; decimales?: number }) {
  const [ref, visible] = useEnPantalla<HTMLSpanElement>();
  const [valor, setValor] = useState(hasta);

  useEffect(() => {
    if (!visible || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const inicio = performance.now();
    const duracion = 1600;
    const avanzar = (ahora: number) => {
      const p = Math.max(0, Math.min(1, (ahora - inicio) / duracion));
      const suavizado = 1 - Math.pow(1 - p, 3);
      setValor(desde + (hasta - desde) * suavizado);
      if (p < 1) frame = window.requestAnimationFrame(avanzar);
    };
    frame = window.requestAnimationFrame(avanzar);
    return () => window.cancelAnimationFrame(frame);
  }, [visible, desde, hasta]);

  return <span ref={ref}>{valor.toFixed(decimales).replace('.', ',')}</span>;
}

function Foto({
  src,
  alt,
  className,
  respaldo,
}: {
  src: string;
  alt: string;
  className?: string;
  respaldo: ReactNode;
}) {
  const [fallo, setFallo] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setFallo(false);
  }, [src]);

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFallo(true);
  }, [src]);

  if (!src || fallo) return <>{respaldo}</>;

  return <img ref={ref} src={src} alt={alt} onError={() => setFallo(true)} className={className} />;
}

function VideoFondo({ src, className, respaldo }: { src: string; className?: string; respaldo: ReactNode }) {
  const [fallo, setFallo] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (video.error) {
      setFallo(true);
      return;
    }
    video.muted = true;
    video.play().catch(() => {});
  }, [src]);

  if (!src || fallo) return <>{respaldo}</>;

  return (
    <video
      ref={ref}
      src={src}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      onError={() => setFallo(true)}
      className={className}
    />
  );
}

const FONDO_INOX: CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(90deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 1px, rgba(0,0,0,0.04) 1px, rgba(0,0,0,0.04) 3px), linear-gradient(160deg, #e4e4e7 0%, #a1a1aa 40%, #d4d4d8 65%, #a1a1aa 100%)',
};

const FONDO_ANODIZADO: CSSProperties = {
  backgroundImage: 'linear-gradient(150deg, #3f3f46 0%, #18181b 55%, #27272a 100%)',
};

const FONDO_GRANITO: CSSProperties = {
  backgroundColor: '#1c1917',
  backgroundImage:
    'radial-gradient(rgba(255,255,255,0.22) 0.8px, transparent 1.3px), radial-gradient(rgba(214,211,209,0.14) 1px, transparent 1.7px), radial-gradient(rgba(120,113,108,0.4) 1.5px, transparent 2.6px), linear-gradient(150deg, #292524, #0c0a09)',
  backgroundSize: '9px 9px, 17px 17px, 23px 23px, 100% 100%',
  backgroundPosition: '0 0, 4px 7px, 11px 3px, 0 0',
};

const FONDO_CARRARA: CSSProperties = {
  backgroundColor: '#f5f5f4',
  backgroundImage:
    'linear-gradient(125deg, transparent 22%, rgba(120,113,108,0.18) 25%, transparent 28%), linear-gradient(142deg, transparent 54%, rgba(87,83,78,0.14) 57%, transparent 60%), linear-gradient(160deg, #fafaf9 0%, #e7e5e4 55%, #f5f5f4 100%)',
};

const FONDO_GRIS_MARA: CSSProperties = {
  backgroundColor: '#57534e',
  backgroundImage:
    'radial-gradient(rgba(255,255,255,0.32) 0.9px, transparent 1.4px), radial-gradient(rgba(28,25,23,0.36) 1.1px, transparent 1.8px), radial-gradient(rgba(168,162,158,0.35) 1px, transparent 2px), linear-gradient(150deg, #78716c, #44403c)',
  backgroundSize: '8px 8px, 14px 14px, 19px 19px, 100% 100%',
  backgroundPosition: '0 0, 3px 5px, 9px 2px, 0 0',
};

const TEXTO_COLOR: CSSProperties = {
  backgroundImage: 'linear-gradient(90deg, #b8860b, #9333ea, #2563eb, #0e7490, #b8860b)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

const GRABADOS: Array<{
  modo: 'cnc' | 'laser';
  etiqueta: string;
  material: string;
  texto: string;
  detalle: string;
  fondo: CSSProperties;
  claseTexto?: string;
  estiloTexto?: CSSProperties;
  claseDetalle: string;
}> = [
  {
    modo: 'cnc',
    etiqueta: 'HUSILLO CNC · FRESA DIAMANTADA',
    material: 'GRANITO NEGRO BRASIL',
    texto: 'In memoriam',
    detalle: '1948 — 2026 · BAJO RELIEVE EPOXI',
    fondo: FONDO_GRANITO,
    claseTexto: 'font-serif italic text-stone-100',
    claseDetalle: 'text-amber-300',
  },
  {
    modo: 'cnc',
    etiqueta: 'HUSILLO CNC · FRESA DIAMANTADA',
    material: 'MÁRMOL CARRARA',
    texto: 'NP SOLUTIONS',
    detalle: '30 × 40 CM · BAJO RELIEVE LISO',
    fondo: FONDO_CARRARA,
    claseTexto: 'font-serif tracking-[0.2em] text-stone-800',
    claseDetalle: 'text-stone-600',
  },
  {
    modo: 'laser',
    etiqueta: 'LÁSER FIBRA MOPA',
    material: 'ACERO INOXIDABLE',
    texto: 'AISI 304',
    detalle: 'S/N 0417-26 · RECOCIDO NEGRO',
    fondo: FONDO_INOX,
    claseTexto: 'font-mono text-slate-900',
    claseDetalle: 'text-slate-700',
  },
  {
    modo: 'cnc',
    etiqueta: 'HUSILLO CNC · FRESA DIAMANTADA',
    material: 'GRANITO GRIS MARA',
    texto: 'SECTOR NORTE',
    detalle: '40 × 60 CM · SEÑALÉTICA EXTERIOR',
    fondo: FONDO_GRIS_MARA,
    claseTexto: 'font-mono text-stone-50',
    claseDetalle: 'text-stone-200',
  },
  {
    modo: 'laser',
    etiqueta: 'LÁSER FIBRA MOPA',
    material: 'COLOR SOBRE INOX',
    texto: 'GRABADO COLOR',
    detalle: 'OXIDACIÓN CONTROLADA',
    fondo: FONDO_INOX,
    claseTexto: 'font-mono',
    estiloTexto: TEXTO_COLOR,
    claseDetalle: 'text-slate-700',
  },
];

const CHISPAS: CSSProperties[] = [
  ['-18px', '-14px', '0ms'],
  ['14px', '-18px', '120ms'],
  ['-10px', '16px', '240ms'],
  ['20px', '8px', '360ms'],
  ['4px', '-22px', '180ms'],
].map(([cx, cy, retraso]) => ({ '--cx': cx, '--cy': cy, animationDelay: retraso }) as CSSProperties);

const POLVO_PIEDRA: CSSProperties[] = [
  ['-14px', '-10px', '0ms'],
  ['12px', '-12px', '140ms'],
  ['-16px', '6px', '260ms'],
  ['16px', '8px', '340ms'],
  ['0px', '14px', '200ms'],
  ['8px', '-18px', '90ms'],
].map(([cx, cy, retraso]) => ({ '--cx': cx, '--cy': cy, animationDelay: retraso }) as CSSProperties);

// Simulación de portada: HUSILLO CNC CON FRESA DIAMANTADA en piedra / LÁSER CELESTE en acero.
function GrabadoDemo() {
  const [paso, setPaso] = useState(0);
  const indice = paso % GRABADOS.length;
  const g = GRABADOS[indice];
  const esCNC = g.modo === 'cnc';

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => setPaso((p) => p + 1), DURACION_CICLO);
    return () => window.clearTimeout(t);
  }, [paso]);

  function elegir(j: number) {
    setPaso((p) => {
      const total = GRABADOS.length;
      const delta = (j - (p % total) + total) % total;
      return p + (delta === 0 ? total : delta);
    });
  }

  return (
    <div className="relative h-full w-full select-none overflow-hidden">
      {GRABADOS.map((s, i) => (
        <div
          key={`${s.material}-${s.texto}`}
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-700"
          style={{ ...s.fondo, opacity: i === indice ? 1 : 0 }}
        />
      ))}
      <div aria-hidden="true" className="np-reflejo" />

      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-stone-950/75 px-4 py-2.5 font-mono text-[10px] tracking-[0.18em] backdrop-blur-sm">
        <span className={`flex items-center gap-2 ${esCNC ? 'text-amber-300' : 'text-cyan-200'}`}>
          <span className={`np-parpadeo h-1.5 w-1.5 rounded-full ${esCNC ? 'bg-amber-400' : 'bg-cyan-400'}`} />
          {g.etiqueta}
        </span>
        <span className="hidden text-stone-300 sm:inline">{g.material}</span>
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <div key={`t${paso}`} className="relative">
          <span
            className={`np-grabado block whitespace-nowrap text-2xl font-bold tracking-[0.14em] sm:text-4xl ${
              g.claseTexto ?? ''
            }`}
            style={g.estiloTexto}
          >
            {g.texto}
          </span>

          <span className="np-cabezal" aria-hidden="true">
            {esCNC ? (
              <>
                <span className="np-husillo">
                  <span className="np-husillo-cuerpo" />
                  <span className="np-husillo-cuello" />
                  <span className="np-husillo-porta" />
                  <span className="np-fresa-diamante" />
                </span>
                <span className="np-punto-cnc" />
                {POLVO_PIEDRA.map((estilo, i) => (
                  <span key={i} className="np-polvo" style={estilo} />
                ))}
              </>
            ) : (
              <>
                <span className="np-haz" />
                <span className="np-punto" />
                {CHISPAS.map((estilo, i) => (
                  <span key={i} className="np-chispa" style={estilo} />
                ))}
              </>
            )}
          </span>
        </div>

        <span key={`d${paso}`} className={`np-detalle font-mono text-[11px] tracking-[0.26em] ${g.claseDetalle}`}>
          {g.detalle}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 bg-stone-950/75 px-4 pb-3 pt-2.5 backdrop-blur-sm">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em]">
          <span key={`e${paso}`} className={`relative ${esCNC ? 'text-amber-200' : 'text-cyan-200'}`}>
            <span className="np-estado-a">{esCNC ? 'MECANIZANDO…' : 'GRABANDO…'}</span>
            <span className="np-estado-b absolute left-0 top-0 whitespace-nowrap text-emerald-300">✓ LISTO</span>
          </span>
          <div className="flex items-center">
            {GRABADOS.map((s, i) => (
              <button
                key={`${s.material}-${i}`}
                type="button"
                onClick={() => elegir(i)}
                aria-label={`Ver simulación en ${s.material.toLowerCase()}`}
                className="p-1.5"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    i === indice ? (s.modo === 'cnc' ? 'w-6 bg-amber-400' : 'w-6 bg-cyan-400') : 'w-1.5 bg-white/30'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="mt-1.5 h-0.5 overflow-hidden rounded-full bg-white/10">
          <div
            key={`p${paso}`}
            className={`np-progreso h-full ${esCNC ? 'np-progreso-piedra' : ''}`}
            style={{ animationDuration: `${DURACION_CICLO}ms` }}
          />
        </div>
      </div>
    </div>
  );
}

// Muestras gráficas del resultado sobre cada material.
function Muestra({ tipo, medida }: { tipo: TipoMuestra; medida?: string }) {
  const base = 'relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden p-6 text-center';
  const reflejo = <span aria-hidden="true" className="np-reflejo" />;

  if (tipo === 'inox') {
    return (
      <div className={base} style={FONDO_INOX}>
        {reflejo}
        <span className="font-mono text-xl font-bold tracking-[0.2em] text-zinc-900 sm:text-2xl">AISI 304</span>
        <span className="font-mono text-xs tracking-[0.3em] text-zinc-700">S/N 0417-26 · LOTE A12</span>
      </div>
    );
  }

  if (tipo === 'color') {
    return (
      <div className={base} style={FONDO_INOX}>
        {reflejo}
        <span className="np-color-vivo font-mono text-xl font-bold tracking-[0.2em] sm:text-2xl" style={TEXTO_COLOR}>
          GRABADO COLOR
        </span>
        <div className="flex gap-2">
          {['#b8860b', '#a16207', '#9333ea', '#2563eb', '#0e7490'].map((c) => (
            <span key={c} className="h-6 w-6 rounded-sm border border-black/10" style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
    );
  }

  if (tipo === 'anodizado') {
    return (
      <div className={base} style={FONDO_ANODIZADO}>
        {reflejo}
        <span className="font-mono text-xl font-bold tracking-[0.2em] text-zinc-100 sm:text-2xl">Q1 · ARRANQUE</span>
        <span className="font-mono text-xs tracking-[0.3em] text-zinc-300">BOMBA CENTRÍFUGA 7,5 kW</span>
      </div>
    );
  }

  if (tipo === 'carrara') {
    return (
      <div className={base} style={FONDO_CARRARA}>
        <span className="font-serif text-2xl font-semibold tracking-[0.18em] text-stone-800 sm:text-3xl">
          NP SOLUTIONS
        </span>
        <span className="font-serif text-xs tracking-[0.32em] text-stone-600">
          {medida ? `MÁRMOL CARRARA · ${medida}` : 'MÁRMOL CARRARA'}
        </span>
      </div>
    );
  }

  if (tipo === 'grisMara') {
    return (
      <div className={base} style={FONDO_GRIS_MARA}>
        <span className="font-mono text-xl font-bold tracking-[0.2em] text-stone-50 sm:text-2xl">SECTOR NORTE</span>
        <span className="font-mono text-xs tracking-[0.3em] text-stone-200">
          {medida ? `GRIS MARA · ${medida}` : 'GRANITO GRIS MARA'}
        </span>
      </div>
    );
  }

  return (
    <div className={base} style={FONDO_GRANITO}>
      <span className="font-serif text-3xl italic text-stone-100 sm:text-4xl">In memoriam</span>
      <span className="font-serif text-sm tracking-[0.35em]" style={{ color: '#c8a96a' }}>
        {medida ? `1948 — 2026 · ${medida}` : '1948 — 2026'}
      </span>
    </div>
  );
}

// Frente de tablero interactivo: los pulsadores encienden luces y cambian la pantalla.
function PanelFrente() {
  const [estado, setEstado] = useState<EstadoTablero>('detenido');
  const [modo, setModo] = useState<'AUTO' | 'MANUAL'>('AUTO');
  const [reset, setReset] = useState(false);

  useEffect(() => {
    if (!reset) return;
    const t = window.setTimeout(() => setReset(false), 450);
    return () => window.clearTimeout(t);
  }, [reset]);

  function pulsar(boton: Orificio) {
    if (boton === 'MARCHA' && estado !== 'alarma') setEstado('marcha');
    if (boton === 'PARADA' && estado !== 'alarma') setEstado('detenido');
    if (boton === 'ALARMA') setEstado('alarma');
    if (boton === 'AUTO' || boton === 'MANUAL') setModo(boton);
    if (boton === 'RESET') {
      setReset(true);
      if (estado === 'alarma') setEstado('detenido');
    }
  }

  const luces: Record<Orificio, string> = {
    MARCHA: estado === 'marcha' ? 'np-luz-verde' : '',
    PARADA: estado === 'detenido' ? 'np-luz-roja' : '',
    RESET: reset ? 'np-luz-blanca' : '',
    AUTO: modo === 'AUTO' ? 'np-luz-cian' : '',
    MANUAL: modo === 'MANUAL' ? 'np-luz-cian' : '',
    ALARMA: estado === 'alarma' ? 'np-luz-ambar np-titilar' : '',
  };

  const linea1 =
    estado === 'marcha' ? 'BOMBA 1 · EN MARCHA' : estado === 'alarma' ? 'ALARMA ACTIVA' : 'BOMBA 1 · DETENIDA';
  const linea2 = estado === 'alarma' ? 'PULSE RESET' : `MODO ${modo}`;
  const colorLinea1 =
    estado === 'alarma' ? 'text-amber-300' : estado === 'marcha' ? 'text-emerald-300' : 'text-cyan-200';

  return (
    <div className="relative flex h-full w-full flex-col justify-center gap-7 p-8 sm:p-10" style={FONDO_ANODIZADO}>
      {['left-3 top-3', 'right-3 top-3', 'bottom-3 left-3', 'bottom-3 right-3'].map((pos) => (
        <span
          key={pos}
          aria-hidden="true"
          className={`absolute ${pos} h-2.5 w-2.5 rounded-full border border-zinc-600 bg-zinc-800`}
        />
      ))}

      <div className="mx-auto w-full max-w-xs">
        <div className="mb-2 text-center font-mono text-[10px] font-bold tracking-[0.3em] text-zinc-100">PANTALLA</div>
        <div
          role="status"
          aria-live="polite"
          className="np-pantalla relative flex h-16 flex-col justify-center overflow-hidden border border-zinc-600 bg-zinc-950 px-3 font-mono text-[11px] tracking-[0.15em]"
        >
          <span className={colorLinea1}>{linea1}</span>
          <span className="mt-1 text-zinc-400">{linea2}</span>
          {estado === 'marcha' && <span aria-hidden="true" className="np-cinta absolute inset-x-0 bottom-0 h-0.5" />}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-y-6">
        {ORIFICIOS.map((t) => (
          <div key={t} className="flex flex-col items-center gap-2">
            <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-zinc-100">{t}</span>
            <button
              type="button"
              onClick={() => pulsar(t)}
              aria-label={`Pulsador ${t.toLowerCase()}`}
              className={`np-pulsador h-10 w-10 rounded-full border border-zinc-600 bg-zinc-950 ${luces[t]}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function WhatsAppWidget() {
  const [abierto, setAbierto] = useState(false);
  const [mensaje, setMensaje] = useState('Hola NP Solutions, quiero cotizar una placa.');

  useEffect(() => {
    if (!abierto) return;
    const alPresionarTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAbierto(false);
    };
    window.addEventListener('keydown', alPresionarTecla);
    return () => window.removeEventListener('keydown', alPresionarTecla);
  }, [abierto]);

  const textoLimpio = mensaje.trim();
  const enlace = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(textoLimpio)}`;

  return (
    <aside aria-label="Contacto directo por WhatsApp" className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {abierto && (
        <div
          id="panel-whatsapp"
          role="dialog"
          aria-label="Enviar mensaje por WhatsApp"
          className="np-emerger w-[calc(100vw-3rem)] max-w-sm overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-emerald-700 px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <IconoWhatsApp className="h-4 w-4" />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-emerald-700 bg-emerald-300" />
              </span>
              <div>
                <div className="text-sm font-semibold">NP Solutions</div>
                <div className="text-xs text-emerald-100">Lun a Vie · 08:00 a 18:00 hs</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              aria-label="Cerrar chat de WhatsApp"
              className="rounded-full p-1 text-emerald-100 transition-colors hover:bg-white/10 hover:text-white focus:outline-none"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-3 p-4">
            <div className="np-entrada rounded-2xl rounded-tl-sm bg-stone-100 p-3 text-sm leading-relaxed text-stone-700">
              Hola, ¿en qué te podemos ayudar? Contanos qué placa en piedra o acero necesitás y te respondemos por WhatsApp.
            </div>

            <label htmlFor="mensaje-whatsapp" className="sr-only">
              Tu mensaje
            </label>
            <textarea
              id="mensaje-whatsapp"
              rows={3}
              maxLength={1000}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Escribí tu mensaje..."
              className="w-full resize-none rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15"
            />

            <a
              href={textoLimpio ? enlace : undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!textoLimpio}
              onClick={() => {
                if (textoLimpio) setAbierto(false);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 aria-disabled:pointer-events-none aria-disabled:opacity-50"
            >
              <IconoWhatsApp className="h-4 w-4" />
              Enviar por WhatsApp
            </a>
          </div>
        </div>
      )}

      <div className="relative">
        {!abierto && <span aria-hidden="true" className="np-pulso absolute inset-0 rounded-full bg-emerald-500" />}
        <button
          type="button"
          onClick={() => setAbierto(!abierto)}
          aria-expanded={abierto}
          aria-controls="panel-whatsapp"
          aria-label={abierto ? 'Cerrar chat de WhatsApp' : 'Abrir chat de WhatsApp con NP Solutions'}
          className="relative flex items-center gap-3 rounded-full bg-emerald-600 px-4 py-3.5 text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40"
        >
          <IconoWhatsApp className="h-5 w-5" />
          <span className="hidden text-sm font-semibold sm:inline">{abierto ? 'Cerrar' : 'WhatsApp'}</span>
        </button>
      </div>
    </aside>
  );
}

function AnioActual() {
  const [anio, setAnio] = useState(2026);

  useEffect(() => {
    setAnio(new Date().getFullYear());
  }, []);

  return <>{anio}</>;
}

/* ───────────────────────── ESTILOS Y ANIMACIONES ───────────────────────── */

const ESTILOS = `
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
.np-pagina section[id] { scroll-margin-top: 72px; }

/* Paleta marmolería + identidad NP */
.np-grad { background-image: linear-gradient(90deg, #0a2a9a, #0b6fe6 55%, #00c2f5); }
.np-grad-piedra { background-image: linear-gradient(90deg, #1c1917, #92400e 55%, #c8a96a); }
.np-logo-np {
  background-image: linear-gradient(155deg, #0b6fe6 0%, #00c2f5 38%, #0a2a9a 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.np-texto-bronce {
  background-image: linear-gradient(90deg, #e7d3a8, #c8a96a, #f5e6c8, #c8a96a);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: np-desplazar 7s linear infinite;
}
.np-color-vivo { background-size: 200% auto; animation: np-desplazar 5s linear infinite; }
@keyframes np-desplazar { to { background-position: 200% center; } }

/* Botón principal piedra */
.np-btn-piedra {
  position: relative;
  overflow: hidden;
  background-image: linear-gradient(135deg, #1c1917 0%, #292524 55%, #78350f 100%);
  box-shadow: 0 10px 28px -12px rgba(28, 25, 23, 0.75);
  transition: box-shadow 0.3s ease, transform 0.3s ease;
}
.np-btn-piedra:hover { box-shadow: 0 14px 32px -10px rgba(146, 64, 14, 0.55); transform: translateY(-1px); }
.np-btn-piedra:disabled { transform: none; box-shadow: none; }

/* Botón acero */
.np-btn {
  position: relative;
  overflow: hidden;
  background-image: linear-gradient(135deg, #0a2a9a 0%, #0b5fd6 60%, #0b6fe6 100%);
  box-shadow: 0 10px 30px -12px rgba(11, 111, 230, 0.65);
  transition: box-shadow 0.3s ease, transform 0.3s ease;
}
.np-btn:hover { box-shadow: 0 14px 34px -10px rgba(0, 194, 245, 0.55); transform: translateY(-1px); }

/* Portada basalto / piedra */
.np-textura-basalto {
  background-image:
    radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1.5px),
    radial-gradient(rgba(200, 169, 106, 0.05) 1px, transparent 2px),
    linear-gradient(145deg, rgba(41, 37, 36, 0.7), rgba(12, 10, 9, 0.95));
  background-size: 18px 18px, 31px 31px, 100% 100%;
  background-position: 0 0, 7px 11px, 0 0;
}
.np-foco-calido {
  background: radial-gradient(520px circle at var(--mx, 70%) var(--my, 35%), rgba(200, 169, 106, 0.12), transparent 48%);
}
.np-orbe { animation: np-orbe 16s ease-in-out infinite; }
.np-orbe-lento { animation-duration: 22s; animation-direction: reverse; }
@keyframes np-orbe {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(40px, -30px) scale(1.1); }
}
.np-flotar { animation: np-flotar 6s ease-in-out infinite; }
.np-flotar-2 { animation-delay: -3s; }
@keyframes np-flotar { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
.np-parpadeo { animation: np-parpadeo 1.6s ease-in-out infinite; }
@keyframes np-parpadeo { 50% { opacity: 0.3; } }
.np-entrada { animation: np-entrada 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
@keyframes np-entrada { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
.np-caer { animation: np-caer 0.25s ease both; }
@keyframes np-caer { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }

/* Aparición al hacer scroll */
.np-revelar {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.8s ease, transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.np-revelar.np-visible { opacity: 1; transform: none; }
.np-kicker { transform-origin: left; }
.np-revelar .np-kicker { transform: scaleX(0); transition: transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) 0.25s; }
.np-revelar.np-visible .np-kicker { transform: scaleX(1); }

/* Cinta de materiales */
.np-marquesina-wrap {
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}
.np-marquesina { animation: np-marquesina 46s linear infinite; }
.np-marquesina-wrap:hover .np-marquesina { animation-play-state: paused; }
@keyframes np-marquesina { to { transform: translateX(-50%); } }

/* Tarjetas */
.np-tarjeta {
  transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transition: transform 0.2s ease-out, box-shadow 0.3s ease, border-color 0.3s ease;
}
.np-tarjeta:hover { border-color: #93c5fd; box-shadow: 0 24px 48px -24px rgba(11, 63, 192, 0.32); }
.np-tarjeta-piedra:hover { border-color: #c8a96a; box-shadow: 0 24px 48px -24px rgba(28, 25, 23, 0.28); }
.np-tarjeta::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
  background: radial-gradient(360px circle at var(--gx, 50%) var(--gy, 50%), rgba(200, 169, 106, 0.12), transparent 45%);
}
.np-tarjeta:hover::before { opacity: 1; }
.np-reflejo {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: linear-gradient(105deg, transparent 42%, rgba(255, 255, 255, 0.18) 50%, transparent 58%);
  background-size: 250% 100%;
  background-repeat: no-repeat;
  animation: np-reflejo 7s ease-in-out infinite;
}
@keyframes np-reflejo { 0% { background-position: 100% 0; } 55%, 100% { background-position: 0% 0; } }

/* Grabado de la portada */
.np-grabado { animation: np-grabar 2.5s linear both; }
@keyframes np-grabar { 0% { clip-path: inset(0 100% 0 0); } 86%, 100% { clip-path: inset(0 0 0 0); } }
.np-cabezal {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 0;
  pointer-events: none;
  animation: np-cabezal 2.5s linear both;
}
@keyframes np-cabezal {
  0% { left: 0; opacity: 1; }
  86% { left: 100%; opacity: 1; }
  100% { left: 100%; opacity: 0; }
}

/* HUSILLO CNC CON FRESA DE PUNTA DIAMANTADA (PIEDRA) */
.np-husillo {
  position: absolute;
  bottom: 50%;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translateX(-50%);
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.55));
}
.np-husillo-cuerpo {
  width: 28px;
  height: 110px;
  border-radius: 3px 3px 2px 2px;
  background: linear-gradient(90deg, #3f3f46 0%, #d4d4d8 32%, #71717a 62%, #27272a 100%);
  border: 1px solid rgba(255, 255, 255, 0.18);
}
.np-husillo-cuello {
  width: 20px;
  height: 14px;
  background: linear-gradient(90deg, #18181b 0%, #a1a1aa 40%, #27272a 100%);
}
.np-husillo-porta {
  width: 14px;
  height: 12px;
  clip-path: polygon(0 0, 100% 0, 82% 100%, 18% 100%);
  background: linear-gradient(90deg, #52525b, #f4f4f5 40%, #3f3f46);
}
.np-fresa-diamante {
  width: 6px;
  height: 22px;
  clip-path: polygon(20% 0, 80% 0, 100% 72%, 50% 100%, 0 72%);
  background: repeating-linear-gradient(
    -45deg,
    #d4d4d8 0px,
    #ffffff 2px,
    #71717a 4px
  );
  animation: np-girar-fresa 0.12s linear infinite;
}
@keyframes np-girar-fresa {
  50% { filter: brightness(1.35); transform: scaleX(0.88); }
}
.np-punto-cnc {
  position: absolute;
  top: 50%;
  left: 0;
  width: 10px;
  height: 10px;
  border-radius: 9999px;
  transform: translate(-50%, -50%);
  background: radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(214, 211, 209, 0.5) 45%, transparent 72%);
}
.np-polvo {
  position: absolute;
  top: 50%;
  left: 0;
  width: 3px;
  height: 3px;
  border-radius: 9999px;
  background: #e7e5e4;
  opacity: 0.85;
  animation: np-polvo 0.7s ease-out infinite;
}
@keyframes np-polvo {
  0% { transform: translate(0, 0) scale(1); opacity: 0.9; }
  100% { transform: translate(var(--cx), var(--cy)) scale(0.4); opacity: 0; }
}

/* LÁSER CELESTE (ACERO Y METALES) */
.np-haz {
  position: absolute;
  bottom: 50%;
  left: -1px;
  width: 2px;
  height: 520px;
  background: linear-gradient(to top, #e0f2fe, rgba(56, 189, 248, 0.75) 25%, rgba(56, 189, 248, 0));
  filter: drop-shadow(0 0 4px rgba(56, 189, 248, 0.9));
}
.np-punto {
  position: absolute;
  top: 50%;
  left: 0;
  width: 16px;
  height: 16px;
  border-radius: 9999px;
  transform: translate(-50%, -50%);
  background: radial-gradient(circle, #fff 0 22%, #a5f3fc 40%, rgba(56, 189, 248, 0) 70%);
  box-shadow: 0 0 22px 8px rgba(56, 189, 248, 0.55);
}
.np-chispa {
  position: absolute;
  top: 50%;
  left: 0;
  width: 3px;
  height: 3px;
  border-radius: 9999px;
  background: #fef3c7;
  box-shadow: 0 0 6px 1px rgba(253, 224, 71, 0.9);
  animation: np-chispa 0.55s ease-out infinite;
}
@keyframes np-chispa {
  0% { transform: translate(0, 0); opacity: 1; }
  100% { transform: translate(var(--cx), var(--cy)) scale(0.3); opacity: 0; }
}

.np-detalle { animation: np-aparecer 0.5s ease 2.15s both; }
@keyframes np-aparecer { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.np-progreso {
  transform-origin: left;
  background-image: linear-gradient(90deg, #0b6fe6, #22d3ee);
  animation: np-progreso linear both;
}
.np-progreso-piedra {
  background-image: linear-gradient(90deg, #92400e, #c8a96a);
}
@keyframes np-progreso { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.np-estado-a { animation: np-fin 2.15s linear both; }
.np-estado-b { animation: np-inicio 2.15s linear both; }
@keyframes np-fin { 0%, 99% { opacity: 1; } 100% { opacity: 0; } }
@keyframes np-inicio { 0%, 99% { opacity: 0; } 100% { opacity: 1; } }

/* Frente de tablero */
.np-pantalla { background-image: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.035) 0 1px, transparent 1px 3px); }
.np-cinta {
  background-image: repeating-linear-gradient(90deg, #34d399 0 8px, transparent 8px 14px);
  animation: np-cinta 0.7s linear infinite;
}
@keyframes np-cinta { to { background-position: 14px 0; } }
.np-pulsador { cursor: pointer; transition: transform 0.12s ease, box-shadow 0.3s ease; }
.np-pulsador:hover { border-color: #71717a; }
.np-pulsador:active { transform: scale(0.9); }
.np-pulsador:focus-visible { outline: 2px solid #22d3ee; outline-offset: 3px; }
.np-luz-verde {
  border-color: #4ade80;
  background: radial-gradient(circle at 35% 30%, #dcfce7, #22c55e 45%, #14532d);
  box-shadow: 0 0 20px 4px rgba(34, 197, 94, 0.55);
}
.np-luz-roja {
  border-color: #f87171;
  background: radial-gradient(circle at 35% 30%, #fee2e2, #ef4444 45%, #7f1d1d);
  box-shadow: 0 0 20px 4px rgba(239, 68, 68, 0.5);
}
.np-luz-ambar {
  border-color: #fbbf24;
  background: radial-gradient(circle at 35% 30%, #fef3c7, #f59e0b 45%, #78350f);
  box-shadow: 0 0 20px 4px rgba(245, 158, 11, 0.55);
}
.np-luz-cian {
  border-color: #67e8f9;
  background: radial-gradient(circle at 35% 30%, #cffafe, #22d3ee 45%, #155e75);
  box-shadow: 0 0 18px 3px rgba(34, 211, 238, 0.5);
}
.np-luz-blanca {
  border-color: #e2e8f0;
  background: radial-gradient(circle at 35% 30%, #ffffff, #e2e8f0 45%, #64748b);
  box-shadow: 0 0 20px 4px rgba(255, 255, 255, 0.45);
}
.np-titilar { animation: np-titilar 0.9s steps(1) infinite; }
@keyframes np-titilar { 50% { opacity: 0.3; } }

/* Confirmación del formulario */
.np-check-circulo { stroke-dasharray: 151; stroke-dashoffset: 151; animation: np-trazo 0.6s ease-out forwards; }
.np-check-tilde { stroke-dasharray: 32; stroke-dashoffset: 32; animation: np-trazo 0.4s ease-out 0.5s forwards; }
@keyframes np-trazo { to { stroke-dashoffset: 0; } }

/* WhatsApp */
.np-pulso { animation: np-pulso 2.4s cubic-bezier(0, 0, 0.2, 1) infinite; }
@keyframes np-pulso {
  0% { transform: scale(1); opacity: 0.55; }
  80%, 100% { transform: scale(1.35, 1.6); opacity: 0; }
}
.np-emerger { transform-origin: bottom right; animation: np-emerger 0.28s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
@keyframes np-emerger { from { opacity: 0; transform: translateY(8px) scale(0.96); } to { opacity: 1; transform: none; } }

/* Accesibilidad */
@media (prefers-reduced-motion: reduce) {
  .np-pagina *, .np-pagina *::before, .np-pagina *::after {
    animation: none !important;
    transition: none !important;
  }
  .np-revelar { opacity: 1; transform: none; }
  .np-revelar .np-kicker { transform: none; }
  .np-cabezal, .np-estado-a { display: none; }
  .np-estado-b { opacity: 1; }
  .np-check-circulo, .np-check-tilde { stroke-dashoffset: 0; }
}
`;
