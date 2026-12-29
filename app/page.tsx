'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent as ReactDragEvent,
  type ReactNode,
} from 'react';

const WHATSAPP_NUMERO = '5492304302622';
const WHATSAPP_VISIBLE = '+54 9 2304 30-2622';
const CORREO = 'adm.npsolutions@gmail.com';
const LIMITE_MB = 4;
const LIMITE_BYTES = LIMITE_MB * 1024 * 1024;
const EXTENSIONES = ['.pdf', '.dxf', '.dwg', '.step', '.stp', '.png', '.jpg', '.jpeg'];

const LOGO = '/logo-np.png';
const VIDEOS = { hero: '' };

/*
- Las 6 fotos nuevas de tu carpeta de Drive "NP Solutions - Fotos Web"
- Descargalas y copialas dentro de public/fotos/ con estos mismos nombres.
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
  { href: '#piedra', texto: 'Piedra' },
  { href: '#materiales', texto: 'Catálogo' },
  { href: '#metales', texto: 'Acero' },
  { href: '#servicios', texto: 'Capacidades' },
  { href: '#industrias', texto: 'Sectores' },
  { href: '#proceso', texto: 'Proceso', soloMovil: true },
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
  { valor: 'Piedra & Acero', texto: 'Dos divisiones técnicas bajo el mismo techo' },
  { prefijo: '±', numero: 0.1, desde: 2, decimales: 1, sufijo: ' mm', texto: 'Tolerancia en mecanizado CNC' },
  { valor: 'Exterior', texto: 'Bajo relieve epoxi liso y recocido inoxidable' },
  { valor: 'Pilar, AR', texto: 'Taller propio con envíos a todo el país' },
];

const VARIEDADES_PIEDRA: Record<
  VariedadPiedra,
  { etiqueta: string; muestra: TipoMuestra; nota: string; espesor: string }
> = {
  negroBrasil: {
    etiqueta: 'Negro Brasil',
    muestra: 'negroBrasil',
    espesor: '2 cm',
    nota: 'Granito oscuro de grano fino y pulido espejo. Máximo contraste con relleno dorado, blanco o plateado.',
  },
  carrara: {
    etiqueta: 'Mármol Carrara',
    muestra: 'carrara',
    espesor: '2 cm',
    nota: 'Elegancia atemporal con vetas naturales grises y bajo relieve oscuro liso con relleno epoxi.',
  },
  grisMara: {
    etiqueta: 'Gris Mara',
    muestra: 'grisMara',
    espesor: '2 cm',
    nota: 'Granito nacional uniforme de alta resistencia, elegido para placas en serie y señalética exterior.',
  },
};

const MEDIDAS_PIEDRA: Record<
  MedidaPiedra,
  { etiqueta: string; subtitulo: string; uso: string; proporcion: string }
> = {
  '20x30': {
    etiqueta: '20 × 30 cm',
    subtitulo: 'Compacta',
    uso: 'Nichos, columbarios y placas recordatorias',
    proporcion: 'aspect-[4/3]',
  },
  '30x40': {
    etiqueta: '30 × 40 cm',
    subtitulo: 'Mediana',
    uso: 'Lápidas, homenajes y placas institucionales',
    proporcion: 'aspect-[4/3]',
  },
  '40x60': {
    etiqueta: '40 × 60 cm',
    subtitulo: 'Grande',
    uso: 'Señalética arquitectónica y cartelería exterior',
    proporcion: 'aspect-[4/3]',
  },
  custom: {
    etiqueta: 'A medida',
    subtitulo: 'Según plano',
    uso: 'Proyectos especiales y series para marmolerías',
    proporcion: 'aspect-[4/3]',
  },
};

const FICHA_PIEDRA: Array<[string, string]> = [
  ['Materiales', 'Granito Negro Brasil, Mármol Carrara y Granito Gris Mara'],
  ['Proceso', 'Mecanizado CNC en bajo relieve con fresa de punta diamantada'],
  ['Terminación', 'Relleno epoxi liso apto para sol, lluvia y exterior'],
  ['Aplicaciones', 'Lápidas, nichos, placas institucionales y tercerización'],
];

const FICHA_ACEROS: Array<[string, string]> = [
  ['Materiales', 'Acero inoxidable AISI 304 / 316L, aluminio anodizado y chapa'],
  ['Proceso', 'Láser fibra MOPA (recocido negro en frío, color y surco) + CNC'],
  ['Tolerancia', '±0,1 mm en perforado y alineación de frentes de tablero'],
  ['Integración', 'Corte láser de chapa, plegado, torneado y pintura industrial'],
];

const SERVICIOS_PIEDRA = [
  {
    titulo: 'Grabado CNC en mármol y granito',
    texto: 'Letras, fechas, escudos y diseños complejos mecanizados en bajo relieve con fresa diamantada sobre piedra natural.',
  },
  {
    titulo: 'Relleno epoxi liso de exterior',
    texto: 'Base lisa y relleno de alta adherencia en negro, dorado, blanco o plateado, preparado para resistir años a la intemperie.',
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
    resultado: 'Bajo relieve de alto contraste',
    descripcion:
      'Piedra oscura de grano fino y pulido espejo que realza tipografías y símbolos mecanizados con relleno dorado, blanco o plateado.',
    usos: 'Lápidas · Placas conmemorativas · Exterior',
  },
  {
    muestra: 'carrara',
    foto: FOTOS.carrara,
    nombre: 'Mármol Carrara',
    resultado: 'Terminación clásica y sobria',
    descripcion:
      'Mecanizado CNC de trazo limpio con relleno epoxi liso oscuro, conservando la naturalidad de sus vetas grises.',
    usos: 'Placas institucionales · Nichos · Arquitectura',
  },
  {
    muestra: 'grisMara',
    foto: FOTOS.grisMara,
    nombre: 'Granito Gris Mara',
    resultado: 'Resistencia uniforme en serie',
    descripcion:
      'Granito gris de excelente comportamiento a la intemperie, elegido para cementerios parque y señalética en volumen.',
    usos: 'Cementerios · Señalética urbana · Series',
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
    nombre: 'Acero inoxidable AISI 304',
    resultado: 'Recocido negro sin bajo relieve',
    descripcion:
      'Marcado en frío con láser fibra MOPA sin quitar material, o grabado con surco para piezas expuestas a abrasión severa.',
    usos: 'Placas técnicas · Trazabilidad · Señalética',
  },
  {
    muestra: 'color',
    foto: FOTOS.color,
    nombre: 'Color sobre inoxidable',
    resultado: 'Oxidación controlada sin tintas',
    descripcion:
      'Dorados, azules, violetas y turquesas obtenidos por control preciso de pulso láser directamente sobre el metal.',
    usos: 'Logos corporativos · Identificación visual',
  },
  {
    muestra: 'anodizado',
    foto: FOTOS.anodizado,
    nombre: 'Aluminio anodizado y chapa',
    resultado: 'Contraste y lectura a distancia',
    descripcion:
      'Rotulación permanente en aluminio anodizado y grabado que descubre el metal brillante sobre chapa pintada.',
    usos: 'Frentes de tablero · Gabinetes · Escalas',
  },
];

type MaterialItem = (typeof MATERIALES_PIEDRA)[number];

const INDUSTRIAS = [
  {
    titulo: 'Marmolerías y funeraria',
    texto: 'Lápidas, placas para nichos, columbarios y tercerización CNC en Negro Brasil, Gris Mara y Carrara.',
  },
  {
    titulo: 'Arquitectura y señalética',
    texto: 'Placas institucionales, numeración exterior y cartelería permanente en piedra natural y acero.',
  },
  {
    titulo: 'Tableristas y energía',
    texto: 'Frentes de tablero mecanizados y rotulados en aluminio anodizado, inoxidable o chapa pintada.',
  },
  {
    titulo: 'Oil & Gas y minería',
    texto: 'Identificación de válvulas, bridas y equipos en inoxidable con grabado profundo resistente a abrasión.',
  },
  {
    titulo: 'Farmacéutica y alimentaria',
    texto: 'Marcado por recocido en frío sobre acero inoxidable para trazabilidad sin cavidades.',
  },
  {
    titulo: 'Fabricantes de equipos',
    texto: 'Placas de características, códigos QR, números de serie y piezas mecanizadas en serie.',
  },
];

const PASOS = [
  {
    numero: '01',
    titulo: 'Material y plano',
    texto: 'Definimos piedra o metal, la medida y el texto o archivo técnico (DXF, DWG, PDF o foto con cotas).',
  },
  {
    numero: '02',
    titulo: 'Cotización formal',
    texto: 'Enviamos presupuesto con plazo de entrega, tipo de terminación y condiciones comerciales.',
  },
  {
    numero: '03',
    titulo: 'Producción en taller',
    texto: 'Mecanizamos piedra con fresa diamantada y relleno epoxi liso, o grabamos metal con láser MOPA en Pilar.',
  },
  {
    numero: '04',
    titulo: 'Entrega',
    texto: 'Retiro en taller o envío a todo el país con embalaje protector, lista para instalar.',
  },
];

const MARQUESINA = [
  'Granito Negro Brasil',
  'Mármol Carrara',
  'Granito Gris Mara',
  'Bajo relieve CNC',
  'Relleno epoxi liso',
  'Acero inoxidable AISI 304',
  'Láser fibra MOPA',
  'Grabado en color',
  'Frentes de tablero',
  'Aluminio anodizado',
];

const ORIFICIOS = ['MARCHA', 'PARADA', 'RESET', 'AUTO', 'MANUAL', 'ALARMA'] as const;
type Orificio = (typeof ORIFICIOS)[number];

const DURACION_CICLO = 4800;

const CLASE_CAMPO =
  'w-full rounded-none border border-[#D4D0C8] bg-white px-4 py-3 text-sm text-[#111110] placeholder:text-[#8C8880] transition focus:border-[#111110] focus:outline-none';
const CLASE_ETIQUETA = 'mb-2 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C5A55]';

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
    <div className="np-pagina flex min-h-screen flex-col bg-[#F7F6F3] text-[#111110] antialiased selection:bg-[#111110] selection:text-[#F7F6F3]">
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
      setConSombra(window.scrollY > 12);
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
      className={`sticky top-0 z-40 border-b bg-[#F7F6F3]/95 backdrop-blur-md transition-colors duration-300 ${
        conSombra ? 'border-[#DCD8D0]' : 'border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Principal" className="hidden items-center gap-8 text-[13px] font-medium tracking-[0.04em] text-[#5C5A55] lg:flex">
          {ENLACES.filter((e) => !e.soloMovil).map((e) => {
            const esActiva = activa === e.href.slice(1);
            return (
              <a
                key={e.href}
                href={e.href}
                aria-current={esActiva ? 'true' : undefined}
                className={`group relative py-1 transition-colors hover:text-[#111110] ${esActiva ? 'text-[#111110]' : ''}`}
              >
                {e.texto}
                <span
                  className={`absolute -bottom-0.5 left-0 h-px w-full origin-left bg-[#9A7B4F] transition-transform duration-300 ${
                    esActiva ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
          <a
            href="#cotizar"
            className="border border-[#111110] bg-[#111110] px-5 py-2.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#F7F6F3] transition-colors hover:bg-transparent hover:text-[#111110]"
          >
            Cotizar
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          className="inline-flex items-center gap-2 border border-[#D4D0C8] px-3 py-2 text-xs font-medium uppercase tracking-[0.1em] text-[#111110] lg:hidden"
        >
          {menuOpen ? 'Cerrar' : 'Menú'}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-[#DCD8D0] bg-[#F7F6F3] px-5 pb-6 pt-2 lg:hidden">
          {ENLACES.map((e) => (
            <a
              key={e.href}
              href={e.href}
              onClick={() => setMenuOpen(false)}
              className={`block border-b border-[#E5E2DC] py-3.5 text-sm transition-colors hover:text-[#9A7B4F] ${
                activa === e.href.slice(1) ? 'font-semibold text-[#111110]' : 'text-[#5C5A55]'
              }`}
            >
              {e.texto}
            </a>
          ))}
          <a
            href="#cotizar"
            onClick={() => setMenuOpen(false)}
            className="mt-5 block bg-[#111110] px-4 py-3.5 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#F7F6F3]"
          >
            Cotizar trabajo
          </a>
        </div>
      )}

      <div
        ref={barraRef}
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-px h-px origin-left bg-[#9A7B4F]"
        style={{ transform: 'scaleX(0)' }}
      />
    </header>
  );
}

/* ───────────────────────── 2. PORTADA ───────────────────────── */

function Hero() {
  return (
    <section id="inicio" className="relative overflow-hidden bg-[#0E0E0D] text-[#F5F4F0]">
      <div aria-hidden="true" className="np-textura-obsidiana pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-6">
          <p className="np-entrada flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#C2A87E]">
            <span className="h-px w-8 bg-[#9A7B4F]" />
            Pilar, Buenos Aires · Est. Industrial
          </p>
          <h1
            className="np-entrada font-display mt-6 text-[2.9rem] font-normal leading-[1.02] tracking-[-0.015em] sm:text-6xl lg:text-[4.25rem]"
            style={{ animationDelay: '90ms' }}
          >
            Mármol, granito <br className="hidden sm:inline" />
            <span className="italic text-[#C2A87E]">y acero</span> grabados con precisión.
          </h1>
          <p
            className="np-entrada mt-7 max-w-lg text-[15px] leading-[1.7] text-[#A8A49C]"
            style={{ animationDelay: '180ms' }}
          >
            Especialistas en placas de piedra natural mecanizadas en bajo relieve CNC con relleno epoxi liso para
            exterior, y en grabado láser fibra MOPA sobre acero inoxidable, aluminio y frentes de tablero.
          </p>
          <div className="np-entrada mt-10 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '270ms' }}>
            <a
              href="#piedra"
              className="group inline-flex items-center justify-center gap-3 border border-[#F5F4F0] bg-[#F5F4F0] px-7 py-4 text-[12px] font-medium uppercase tracking-[0.14em] text-[#0E0E0D] transition-colors hover:bg-transparent hover:text-[#F5F4F0]"
            >
              Mármoles y granitos
              <Flecha />
            </a>
            <a
              href="#metales"
              className="group inline-flex items-center justify-center gap-3 border border-white/25 px-7 py-4 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F5F4F0] transition-colors hover:border-[#9A7B4F] hover:text-[#C2A87E]"
            >
              Acero y láser MOPA
              <Flecha />
            </a>
          </div>
        </div>

        <div className="np-entrada relative lg:col-span-6" style={{ animationDelay: '220ms' }}>
          <div className="relative aspect-[4/3] overflow-hidden border border-white/15 bg-[#161614]">
            <VideoFondo src={VIDEOS.hero} className="h-full w-full object-cover" respaldo={<GrabadoDemo />} />
          </div>
          <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#8E8A82]">
            <span>01 — CNC Fresa Diamantada</span>
            <span>02 — Láser Fibra MOPA</span>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-5 sm:px-6 lg:grid-cols-4 lg:px-8">
          {DATOS_CLAVE.map((d, i) => (
            <div
              key={d.texto}
              className={`py-7 pr-6 ${i > 0 ? 'lg:border-l lg:border-white/10 lg:pl-8' : ''}`}
            >
              <p className="font-mono text-base font-medium tabular-nums text-[#F5F4F0]">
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
              <p className="mt-1.5 text-xs leading-relaxed text-[#8E8A82]">{d.texto}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Marquesina() {
  return (
    <div className="np-marquesina-wrap relative overflow-hidden border-b border-[#E5E2DC] bg-white py-5">
      <div className="np-marquesina flex w-max">
        {[0, 1].map((copia) => (
          <ul key={copia} aria-hidden={copia === 1 ? true : undefined} className="flex shrink-0 items-center">
            {MARQUESINA.map((t) => (
              <li
                key={t}
                className="flex items-center gap-8 whitespace-nowrap pr-8 font-mono text-[11px] uppercase tracking-[0.22em] text-[#6E6B64]"
              >
                <span className="h-1 w-1 rounded-full bg-[#9A7B4F]" />
                {t}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── 3. MÁRMOLES Y GRANITOS ───────────────────────── */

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
    <section id="piedra" className="border-b border-[#E5E2DC] bg-[#F7F6F3] py-24 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-14 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
        <Revelar className="lg:col-span-6">
          <EncabezadoSeccion
            indice="01"
            antetitulo="Marmolería CNC"
            titulo="Mármoles y granitos en bajo relieve"
            texto="Producimos para cementerios parque, marmolerías, casas velatorias y proyectos arquitectónicos. Mecanizado con fresa de punta diamantada y relleno epoxi liso apto para exterior."
          />

          <div className="mt-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6E6B64]">
              Material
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
                    className={`border px-4 py-2.5 text-xs font-medium tracking-[0.04em] transition-colors ${
                      activo
                        ? 'border-[#111110] bg-[#111110] text-[#F7F6F3]'
                        : 'border-[#D4D0C8] bg-white text-[#5C5A55] hover:border-[#111110] hover:text-[#111110]'
                    }`}
                  >
                    {VARIEDADES_PIEDRA[k].etiqueta}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6E6B64]">
              Medida estándar
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="radiogroup" aria-label="Medidas estándar de placa">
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
                    className={`border p-3 text-left transition-colors ${
                      activo
                        ? 'border-[#9A7B4F] bg-white text-[#111110] shadow-[inset_0_-2px_0_#9A7B4F]'
                        : 'border-[#D4D0C8] bg-transparent text-[#5C5A55] hover:border-[#111110]'
                    }`}
                  >
                    <span className="block font-mono text-xs font-medium text-[#111110]">{info.etiqueta}</span>
                    <span className="mt-1 block text-[11px] text-[#7A7770]">{info.subtitulo}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-[#6E6B64]">
              Aplicación habitual: <span className="text-[#111110]">{dim.uso}</span> · Espesor {actual.espesor}.
            </p>
          </div>

          <dl className="mt-10 divide-y divide-[#E5E2DC] border-y border-[#E5E2DC] text-sm">
            {FICHA_PIEDRA.map(([dato, valor]) => (
              <div key={dato} className="grid grid-cols-3 gap-4 py-3.5">
                <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6E6B64]">{dato}</dt>
                <dd className="col-span-2 text-[#111110]">{valor}</dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={() => onCotizar(variedad, medida)}
            className="group mt-10 inline-flex items-center gap-3 border border-[#111110] bg-[#111110] px-7 py-4 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F7F6F3] transition-colors hover:bg-transparent hover:text-[#111110]"
          >
            Cotizar {actual.etiqueta} ({dim.etiqueta})
            <Flecha />
          </button>
        </Revelar>

        <Revelar retraso={120} className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="border border-[#DCD8D0] bg-white p-5">
            <div className="mb-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em]">
              <span className="text-[#111110]">{actual.etiqueta}</span>
              <span className="text-[#6E6B64]">
                {dim.etiqueta} · {actual.espesor}
              </span>
            </div>

            <div className={`group relative ${dim.proporcion} overflow-hidden bg-[#ECEAE4]`}>
              <Foto
                src={fotoVariedad}
                alt={`Placa en ${actual.etiqueta} de ${dim.etiqueta}`}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                respaldo={<Muestra tipo={actual.muestra} medida={dim.etiqueta} />}
              />
            </div>

            <p className="mt-4 border-l border-[#9A7B4F] pl-4 text-xs leading-relaxed text-[#5C5A55]">
              {actual.nota}
            </p>
          </div>
        </Revelar>
      </div>
    </section>
  );
}

/* ───────────────────────── 4. CATÁLOGO ORDENADO ───────────────────────── */

function SeccionMateriales() {
  return (
    <section id="materiales" className="bg-white py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion
            indice="02"
            antetitulo="Catálogo"
            titulo="Materiales ordenados por línea"
            texto="Dos familias de producción bien separadas para elegir con claridad el acabado y la tecnología adecuada."
          />
        </Revelar>

        <div className="mt-16">
          <Revelar>
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E5E2DC] pb-4">
              <h3 className="font-display text-3xl font-normal text-[#111110]">Mármoles y granitos</h3>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9A7B4F]">
                Línea 01 · CNC Bajo Relieve
              </span>
            </div>
          </Revelar>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {MATERIALES_PIEDRA.map((m, i) => (
              <Revelar key={m.nombre} retraso={i * 80} className="h-full">
                <TarjetaMaterial material={m} />
              </Revelar>
            ))}
          </div>
        </div>

        <div className="mt-20">
          <Revelar>
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E5E2DC] pb-4">
              <h3 className="font-display text-3xl font-normal text-[#111110]">Aceros y metales técnicos</h3>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5C5A55]">
                Línea 02 · Láser Fibra MOPA
              </span>
            </div>
          </Revelar>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {MATERIALES_ACERO.map((m, i) => (
              <Revelar key={m.nombre} retraso={i * 80} className="h-full">
                <TarjetaMaterial material={m} />
              </Revelar>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TarjetaMaterial({ material: m }: { material: MaterialItem }) {
  return (
    <article className="group flex h-full flex-col border border-[#E5E2DC] bg-[#F7F6F3] transition-colors duration-300 hover:border-[#111110]">
      <div className="aspect-[4/3] overflow-hidden bg-[#ECEAE4]">
        <Foto
          src={m.foto}
          alt={m.nombre}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          respaldo={<Muestra tipo={m.muestra} />}
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h4 className="font-display text-2xl font-medium text-[#111110]">{m.nombre}</h4>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#9A7B4F]">{m.resultado}</p>
        <p className="mt-4 flex-1 text-sm leading-relaxed text-[#5C5A55]">{m.descripcion}</p>
        <p className="mt-6 border-t border-[#E5E2DC] pt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
          {m.usos}
        </p>
      </div>
    </article>
  );
}

/* ───────────────────────── 5. ACERO Y METALES ───────────────────────── */

function SeccionAceros() {
  return (
    <section id="metales" className="border-y border-[#E5E2DC] bg-[#F7F6F3] py-24 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
        <Revelar className="lg:col-span-6">
          <EncabezadoSeccion
            indice="03"
            antetitulo="Metales y láser"
            titulo="Acero inoxidable y frentes de tablero"
            texto="Marcamos AISI 304 y 316L mediante recocido negro en frío (sin bajo relieve), oxidación en color o surco profundo. También mecanizamos y rotulamos frentes de tablero en aluminio anodizado y chapa pintada en la misma pieza."
          />
          <dl className="mt-10 divide-y divide-[#E5E2DC] border-y border-[#E5E2DC] text-sm">
            {FICHA_ACEROS.map(([dato, valor]) => (
              <div key={dato} className="grid grid-cols-3 gap-4 py-3.5">
                <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6E6B64]">{dato}</dt>
                <dd className="col-span-2 text-[#111110]">{valor}</dd>
              </div>
            ))}
          </dl>
          <a
            href="#cotizar"
            className="group mt-10 inline-flex items-center gap-3 border border-[#111110] bg-[#111110] px-7 py-4 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F7F6F3] transition-colors hover:bg-transparent hover:text-[#111110]"
          >
            Cotizar trabajo en acero
            <Flecha />
          </a>
        </Revelar>

        <Revelar retraso={120} className="lg:col-span-6">
          <div className="space-y-4">
            <div className="aspect-[4/3] overflow-hidden border border-[#DCD8D0] bg-[#161614]">
              <PanelFrente />
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6B64]">
              <span>Simulador interactivo de frente de tablero</span>
              <span>Probá los pulsadores</span>
            </div>
          </div>
        </Revelar>
      </div>
    </section>
  );
}

/* ───────────────────────── 6. CAPACIDADES / SERVICIOS ───────────────────────── */

function SeccionServicios() {
  return (
    <section id="servicios" className="bg-white py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion
            indice="04"
            antetitulo="Capacidades"
            titulo="Ingeniería aplicada a piedra y metal"
            texto="Dos líneas de proceso independientes en el mismo taller, con control directo sobre plazos y terminación."
          />
        </Revelar>
        <div className="mt-16 grid gap-14 lg:grid-cols-2">
          <GrupoServicios titulo="Mármoles y granitos" nota="Fresa diamantada CNC" items={SERVICIOS_PIEDRA} />
          <GrupoServicios titulo="Acero y metales" nota="Láser fibra MOPA" items={SERVICIOS_ACERO} />
        </div>
      </div>
    </section>
  );
}

function GrupoServicios({
  titulo,
  nota,
  items,
}: {
  titulo: string;
  nota: string;
  items: Array<{ titulo: string; texto: string }>;
}) {
  return (
    <div>
      <Revelar>
        <div className="flex items-baseline justify-between gap-4 border-b border-[#111110] pb-4">
          <h3 className="font-display text-3xl font-normal text-[#111110]">{titulo}</h3>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A7B4F]">{nota}</span>
        </div>
      </Revelar>
      <ul className="divide-y divide-[#E5E2DC]">
        {items.map((s, i) => (
          <li key={s.titulo}>
            <Revelar retraso={80 + i * 70}>
              <div className="py-6">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-[11px] text-[#9A7B4F]">0{i + 1}</span>
                  <h4 className="text-[15px] font-medium text-[#111110]">{s.titulo}</h4>
                </div>
                <p className="mt-2 pl-8 text-sm leading-relaxed text-[#5C5A55]">{s.texto}</p>
              </div>
            </Revelar>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────────────────── 7. SECTORES ───────────────────────── */

function SeccionIndustrias() {
  return (
    <section id="industrias" className="border-t border-[#E5E2DC] bg-[#F7F6F3] py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion indice="05" antetitulo="Sectores" titulo="A quiénes proveemos" />
        </Revelar>
        <div className="mt-14 grid gap-px border border-[#E5E2DC] bg-[#E5E2DC] sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIAS.map((ind, i) => (
            <div key={ind.titulo} className="bg-white p-8 transition-colors hover:bg-[#FAF9F6]">
              <span className="font-mono text-[11px] text-[#9A7B4F]">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="font-display mt-3 text-2xl font-medium text-[#111110]">{ind.titulo}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5C5A55]">{ind.texto}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 8. PROCESO ───────────────────────── */

function SeccionProceso() {
  return (
    <section id="proceso" className="bg-[#0E0E0D] py-24 text-[#F5F4F0] lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion oscuro indice="06" antetitulo="Metodología" titulo="Cómo trabajamos" />
        </Revelar>
        <ol className="mt-16 grid gap-10 border-t border-white/15 pt-12 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map((p, i) => (
            <li key={p.numero}>
              <Revelar retraso={i * 90}>
                <span className="font-mono text-xs tracking-[0.2em] text-[#C2A87E]">{p.numero}</span>
                <h3 className="font-display mt-4 text-2xl font-normal text-[#F5F4F0]">{p.titulo}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9E9A92]">{p.texto}</p>
              </Revelar>
            </li>
          ))}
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
    <section id="cotizar" className="bg-[#F7F6F3] py-24 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-14 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
        <Revelar className="lg:col-span-4">
          <EncabezadoSeccion
            indice="07"
            antetitulo="Presupuestos"
            titulo="Solicitá tu cotización"
            texto="Adjuntá tu plano o indicanos el texto, la medida y el material deseado."
          />
          <div className="mt-10 divide-y divide-[#E5E2DC] border-y border-[#E5E2DC] text-sm">
            <ContactoItem titulo="WhatsApp">
              <a
                href={`https://wa.me/${WHATSAPP_NUMERO}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#111110] transition-colors hover:text-[#9A7B4F]"
              >
                {WHATSAPP_VISIBLE}
              </a>
            </ContactoItem>
            <ContactoItem titulo="Correo">
              <a href={`mailto:${CORREO}`} className="break-all text-[#111110] transition-colors hover:text-[#9A7B4F]">
                {CORREO}
              </a>
            </ContactoItem>
            <ContactoItem titulo="Horario">
              <span className="text-[#5C5A55]">Lunes a viernes · 08:00 a 18:00 hs</span>
            </ContactoItem>
          </div>
        </Revelar>

        <Revelar retraso={100} className="lg:col-span-8">
          <div className="border border-[#DCD8D0] bg-white p-6 sm:p-10">
            {estado === 'ok' ? (
              <div role="status" className="py-12 text-center">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">Confirmado</p>
                <h3 className="font-display mt-3 text-4xl font-normal text-[#111110]">Solicitud enviada</h3>
                <p className="mx-auto mt-3 max-w-md text-sm text-[#5C5A55]">
                  Recibimos tu consulta. Te respondemos a la brevedad con una cotización formal.
                </p>
                <button
                  type="button"
                  onClick={() => setEstado('idle')}
                  className="mt-8 border border-[#111110] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#111110] transition-colors hover:bg-[#111110] hover:text-white"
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
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="f-website">No completar</label>
                  <input type="text" id="f-website" name="website" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="f-nombre" className={CLASE_ETIQUETA}>Nombre y apellido *</label>
                    <input type="text" id="f-nombre" name="nombre" required maxLength={120} autoComplete="name" placeholder="Tu nombre completo" className={CLASE_CAMPO} />
                  </div>
                  <div>
                    <label htmlFor="f-empresa" className={CLASE_ETIQUETA}>Empresa / Marmolería *</label>
                    <input type="text" id="f-empresa" name="empresa" required maxLength={120} autoComplete="organization" placeholder="Razón social o particular" className={CLASE_CAMPO} />
                  </div>
                  <div>
                    <label htmlFor="f-cargo" className={CLASE_ETIQUETA}>Cargo / área</label>
                    <input type="text" id="f-cargo" name="cargo" maxLength={120} placeholder="Compras, Ingeniería, Marmolería" className={CLASE_CAMPO} />
                  </div>
                  <div>
                    <label htmlFor="f-email" className={CLASE_ETIQUETA}>Correo electrónico *</label>
                    <input type="email" id="f-email" name="email" required maxLength={160} autoComplete="email" placeholder="nombre@empresa.com" className={CLASE_CAMPO} />
                  </div>
                  <div>
                    <label htmlFor="f-telefono" className={CLASE_ETIQUETA}>Teléfono / WhatsApp *</label>
                    <input type="tel" id="f-telefono" name="telefono" required maxLength={60} autoComplete="tel" placeholder="+54 9 ..." className={CLASE_CAMPO} />
                  </div>
                  <div>
                    <label htmlFor="f-ubicacion" className={CLASE_ETIQUETA}>Localidad / provincia *</label>
                    <input type="text" id="f-ubicacion" name="ubicacion" required maxLength={120} defaultValue="Argentina" className={CLASE_CAMPO} />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div>
                    <label htmlFor="f-servicio" className={CLASE_ETIQUETA}>Servicio *</label>
                    <select id="f-servicio" name="servicio" required value={servicio} onChange={(e) => setServicio(e.target.value)} className={CLASE_CAMPO}>
                      <option value="Grabado y mecanizado CNC en piedra">Mármoles y granitos (CNC)</option>
                      <option value="Industria funeraria (piedra y acero)">Industria funeraria</option>
                      <option value="Grabado láser en acero inoxidable">Grabado láser en acero</option>
                      <option value="Frentes de tablero">Frentes de tablero</option>
                      <option value="Fabricación integral (corte, plegado, torneado, pintura)">Fabricación integral</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-material" className={CLASE_ETIQUETA}>Material y medida</label>
                    <input type="text" id="f-material" name="material" maxLength={160} value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="Negro Brasil 30×40 / AISI 304" className={CLASE_CAMPO} />
                  </div>
                  <div>
                    <label htmlFor="f-cantidad" className={CLASE_ETIQUETA}>Cantidad estimada</label>
                    <input type="text" id="f-cantidad" name="cantidad" maxLength={160} placeholder="1 placa / 50 piezas" className={CLASE_CAMPO} />
                  </div>
                </div>

                <div>
                  <label htmlFor="f-plazo" className={CLASE_ETIQUETA}>Plazo deseado</label>
                  <input type="text" id="f-plazo" name="plazo" maxLength={160} placeholder="Urgente / 1 semana / sin apuro" className={CLASE_CAMPO} />
                </div>

                <div>
                  <span className={CLASE_ETIQUETA}>Plano o referencia (PDF, DXF, DWG, STEP, JPG, PNG)</span>
                  <div
                    onDragOver={(e) => { e.preventDefault(); if (!arrastrando) setArrastrando(true); }}
                    onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setArrastrando(false); }}
                    onDrop={alSoltar}
                    className={`border border-dashed p-6 text-center transition-colors ${
                      arrastrando ? 'border-[#9A7B4F] bg-[#FAF9F6]' : excedeLimite ? 'border-red-500 bg-white' : 'border-[#C8C3B8] bg-[#FAF9F6] hover:border-[#111110]'
                    }`}
                  >
                    <input
                      ref={inputArchivosRef}
                      type="file"
                      id="file-upload"
                      name="archivos"
                      multiple
                      accept=".pdf,.dxf,.dwg,.step,.stp,.png,.jpg,.jpeg"
                      onChange={(e) => { setArchivos(e.target.files); setAvisoArchivos(''); }}
                      className="hidden"
                    />
                    <p className="text-sm text-[#5C5A55]">
                      <label htmlFor="file-upload" className="cursor-pointer font-medium text-[#111110] underline underline-offset-4 hover:text-[#9A7B4F]">
                        Seleccionar archivos
                      </label>{' '}
                      o arrastrarlos acá
                    </p>
                    <span className={`mt-2 block text-xs ${excedeLimite ? 'text-red-600' : 'text-[#7A7770]'}`}>
                      {listaArchivos.length > 0
                        ? `${listaArchivos.length} archivo(s) · ${formatearPeso(pesoArchivos)}${excedeLimite ? ` — supera ${LIMITE_MB} MB` : ''}`
                        : `Máximo ${LIMITE_MB} MB en total.`}
                    </span>
                    {listaArchivos.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                        {listaArchivos.map((a, i) => (
                          <span key={`${a.name}-${i}`} className="max-w-[14rem] truncate border border-[#DCD8D0] bg-white px-2.5 py-1 font-mono text-[10px] text-[#5C5A55]">
                            {a.name}
                          </span>
                        ))}
                        <button type="button" onClick={quitarArchivos} className="text-[11px] font-medium text-[#111110] underline">
                          Quitar
                        </button>
                      </div>
                    )}
                    {avisoArchivos && <span className="mt-2 block text-xs text-[#9A7B4F]">{avisoArchivos}</span>}
                  </div>
                </div>

                <div>
                  <label htmlFor="f-mensaje" className={CLASE_ETIQUETA}>Especificaciones o texto a grabar</label>
                  <textarea
                    id="f-mensaje"
                    name="mensaje"
                    rows={4}
                    maxLength={5000}
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    placeholder="Detallá texto, color de relleno, medidas o requerimientos técnicos..."
                    className={CLASE_CAMPO}
                  />
                </div>

                {estado === 'error' && errorEnvio && (
                  <div role="alert" className="border border-red-300 bg-red-50 p-4 text-sm text-red-900">
                    {errorEnvio}
                  </div>
                )}

                <div className="flex flex-col items-center justify-between gap-4 border-t border-[#E5E2DC] pt-6 sm:flex-row">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A7770]">
                    Respuesta con cotización formal
                  </span>
                  <button
                    type="submit"
                    disabled={estado === 'enviando'}
                    className="group inline-flex w-full items-center justify-center gap-3 border border-[#111110] bg-[#111110] px-8 py-4 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F7F6F3] transition-colors hover:bg-transparent hover:text-[#111110] disabled:opacity-50 sm:w-auto"
                  >
                    {estado === 'enviando' ? 'Enviando...' : 'Enviar solicitud'}
                    {estado !== 'enviando' && <Flecha />}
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
    <footer className="mt-auto bg-[#0E0E0D] text-sm text-[#8E8A82]">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <Logo claro />
          <p className="mt-5 text-xs leading-relaxed">
            Marmolería CNC en bajo relieve y grabado láser fibra MOPA en acero y metales.
          </p>
          <p className="mt-4 font-mono text-[11px] text-[#C2A87E]">CUIT 30-71924978-3</p>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F5F4F0]">Taller</h3>
          <p className="mt-4 text-xs">Pilar, Buenos Aires, Argentina</p>
          <p className="mt-1.5 text-xs">Lunes a viernes · 08:00 a 18:00 hs</p>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F5F4F0]">Contacto</h3>
          <p className="mt-4 text-xs">
            <a href={`https://wa.me/${WHATSAPP_NUMERO}`} target="_blank" rel="noopener noreferrer" className="text-[#F5F4F0] transition-colors hover:text-[#C2A87E]">
              {WHATSAPP_VISIBLE}
            </a>
          </p>
          <p className="mt-1.5 break-all text-xs">
            <a href={`mailto:${CORREO}`} className="text-[#F5F4F0] transition-colors hover:text-[#C2A87E]">
              {CORREO}
            </a>
          </p>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F5F4F0]">Sectores</h3>
          <ul className="mt-4 space-y-1.5 text-xs">
            {INDUSTRIAS.map((ind) => (
              <li key={ind.titulo}>{ind.titulo}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6B64] sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© <AnioActual /> NP Solutions</p>
          <p>Pilar · Buenos Aires · Argentina</p>
        </div>
      </div>
    </footer>
  );
}

/* ───────────────────────── COMPONENTES AUXILIARES ───────────────────────── */

function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <a href="#" className="group flex items-center gap-3.5">
      <span className={`flex h-9 items-center ${claro ? 'border border-white/15 px-2' : ''}`}>
        <Foto
          src={LOGO}
          alt=""
          className="h-full w-auto"
          respaldo={
            <span className={`font-display text-2xl font-semibold leading-none tracking-tight ${claro ? 'text-[#F5F4F0]' : 'text-[#111110]'}`}>
              NP
            </span>
          }
        />
      </span>
      <span className="leading-tight">
        <span className={`block text-[12px] font-semibold uppercase tracking-[0.2em] ${claro ? 'text-[#F5F4F0]' : 'text-[#111110]'}`}>
          NP Solutions
        </span>
        <span className={`block font-mono text-[9px] uppercase tracking-[0.2em] ${claro ? 'text-[#8E8A82]' : 'text-[#6E6B64]'}`}>
          Piedra · Acero
        </span>
      </span>
    </a>
  );
}

function EncabezadoSeccion({
  indice,
  antetitulo,
  titulo,
  texto,
  oscuro = false,
}: {
  indice: string;
  antetitulo: string;
  titulo: string;
  texto?: string;
  oscuro?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <p className={`flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] ${oscuro ? 'text-[#C2A87E]' : 'text-[#9A7B4F]'}`}>
        <span>{indice}</span>
        <span className="h-px w-6 bg-current" />
        <span>{antetitulo}</span>
      </p>
      <h2 className={`font-display mt-5 text-4xl font-normal leading-[1.08] tracking-[-0.01em] sm:text-5xl ${oscuro ? 'text-[#F5F4F0]' : 'text-[#111110]'}`}>
        {titulo}
      </h2>
      {texto && (
        <p className={`mt-5 text-[15px] leading-[1.7] ${oscuro ? 'text-[#9E9A92]' : 'text-[#5C5A55]'}`}>
          {texto}
        </p>
      )}
    </div>
  );
}

function ContactoItem({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-4">
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A7770]">{titulo}</span>
      {children}
    </div>
  );
}

function Flecha() {
  return (
    <svg className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M5 12h14m-6-6 6 6-6 6" />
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
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return [ref, visible] as const;
}

function Revelar({ children, retraso = 0, className = '' }: { children: ReactNode; retraso?: number; className?: string }) {
  const [ref, visible] = useEnPantalla<HTMLDivElement>();
  return (
    <div ref={ref} className={`np-revelar ${visible ? 'np-visible' : ''} ${className}`} style={{ transitionDelay: `${retraso}ms` }}>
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
    const duracion = 1400;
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

function Foto({ src, alt, className, respaldo }: { src: string; alt: string; className?: string; respaldo: ReactNode }) {
  const [fallo, setFallo] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => { setFallo(false); }, [src]);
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
    if (video.error) { setFallo(true); return; }
    video.muted = true;
    video.play().catch(() => {});
  }, [src]);

  if (!src || fallo) return <>{respaldo}</>;
  return <video ref={ref} src={src} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" onError={() => setFallo(true)} className={className} />;
}

const FONDO_INOX: CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(90deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.09) 1px, rgba(0,0,0,0.03) 1px, rgba(0,0,0,0.03) 3px), linear-gradient(160deg, #e4e4e2 0%, #adaca8 45%, #d6d5d1 100%)',
};
const FONDO_ANODIZADO: CSSProperties = {
  backgroundImage: 'linear-gradient(150deg, #272725 0%, #141413 55%, #1e1e1c 100%)',
};
const FONDO_GRANITO: CSSProperties = {
  backgroundColor: '#161513',
  backgroundImage:
    'radial-gradient(rgba(255,255,255,0.18) 0.8px, transparent 1.3px), radial-gradient(rgba(194,168,126,0.1) 1px, transparent 1.7px), linear-gradient(150deg, #23211e, #0e0d0c)',
  backgroundSize: '10px 10px, 19px 19px, 100% 100%',
};
const FONDO_CARRARA: CSSProperties = {
  backgroundColor: '#f5f4f0',
  backgroundImage:
    'linear-gradient(125deg, transparent 22%, rgba(120,116,108,0.16) 25%, transparent 28%), linear-gradient(142deg, transparent 54%, rgba(92,90,85,0.12) 57%, transparent 60%), linear-gradient(160deg, #faf9f6 0%, #e7e5de 100%)',
};
const FONDO_GRIS_MARA: CSSProperties = {
  backgroundColor: '#5c5954',
  backgroundImage:
    'radial-gradient(rgba(255,255,255,0.28) 0.9px, transparent 1.4px), radial-gradient(rgba(20,19,17,0.34) 1.1px, transparent 1.8px), linear-gradient(150deg, #75726b, #45433f)',
  backgroundSize: '8px 8px, 15px 15px, 100% 100%',
};

const GRABADOS: Array<{
  modo: 'cnc' | 'laser';
  etiqueta: string;
  material: string;
  texto: string;
  detalle: string;
  fondo: CSSProperties;
  claseTexto: string;
  claseDetalle: string;
}> = [
  {
    modo: 'cnc',
    etiqueta: 'CNC · FRESA DIAMANTADA',
    material: 'NEGRO BRASIL',
    texto: 'In memoriam',
    detalle: '1948 — 2026 · BAJO RELIEVE EPOXI',
    fondo: FONDO_GRANITO,
    claseTexto: 'font-display italic text-[#F5F4F0]',
    claseDetalle: 'text-[#C2A87E]',
  },
  {
    modo: 'cnc',
    etiqueta: 'CNC · FRESA DIAMANTADA',
    material: 'MÁRMOL CARRARA',
    texto: 'NP SOLUTIONS',
    detalle: '30 × 40 CM · BAJO RELIEVE LISO',
    fondo: FONDO_CARRARA,
    claseTexto: 'font-display tracking-[0.14em] text-[#111110]',
    claseDetalle: 'text-[#5C5A55]',
  },
  {
    modo: 'laser',
    etiqueta: 'LÁSER FIBRA MOPA',
    material: 'AISI 304',
    texto: 'AISI 304',
    detalle: 'S/N 0417-26 · RECOCIDO NEGRO',
    fondo: FONDO_INOX,
    claseTexto: 'font-mono text-[#111110]',
    claseDetalle: 'text-[#3F3E3A]',
  },
  {
    modo: 'cnc',
    etiqueta: 'CNC · FRESA DIAMANTADA',
    material: 'GRIS MARA',
    texto: 'SECTOR NORTE',
    detalle: '40 × 60 CM · SEÑALÉTICA EXTERIOR',
    fondo: FONDO_GRIS_MARA,
    claseTexto: 'font-mono text-[#F5F4F0]',
    claseDetalle: 'text-[#E5E2DC]',
  },
];

const POLVO_PIEDRA: CSSProperties[] = [
  ['-14px', '-10px', '0ms'],
  ['12px', '-12px', '140ms'],
  ['-16px', '6px', '260ms'],
  ['16px', '8px', '340ms'],
  ['0px', '14px', '200ms'],
].map(([cx, cy, retraso]) => ({ '--cx': cx, '--cy': cy, animationDelay: retraso }) as CSSProperties);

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

      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-[#0E0E0D]/80 px-4 py-2.5 font-mono text-[10px] tracking-[0.18em] text-[#C2A87E] backdrop-blur-sm">
        <span>{g.etiqueta}</span>
        <span className="text-[#D4D0C8]">{g.material}</span>
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <div key={`t${paso}`} className="relative">
          <span className={`np-grabado block whitespace-nowrap text-3xl font-medium sm:text-5xl ${g.claseTexto}`}>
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
                {POLVO_PIEDRA.map((estilo, i) => (
                  <span key={i} className="np-polvo" style={estilo} />
                ))}
              </>
            ) : (
              <>
                <span className="np-haz" />
                <span className="np-punto" />
              </>
            )}
          </span>
        </div>
        <span key={`d${paso}`} className={`np-detalle font-mono text-[10px] tracking-[0.26em] ${g.claseDetalle}`}>
          {g.detalle}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 bg-[#0E0E0D]/80 px-4 pb-3 pt-2.5 backdrop-blur-sm">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#D4D0C8]">
          <span>{esCNC ? 'MECANIZANDO' : 'MARCANDO'}</span>
          <div className="flex items-center gap-1.5">
            {GRABADOS.map((s, i) => (
              <button
                key={`${s.material}-${i}`}
                type="button"
                onClick={() => setPaso(i)}
                aria-label={`Ver ${s.material}`}
                className="p-1"
              >
                <span className={`block h-1 transition-all duration-300 ${i === indice ? 'w-6 bg-[#C2A87E]' : 'w-2 bg-white/25'}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="mt-1.5 h-px overflow-hidden bg-white/10">
          <div key={`p${paso}`} className="np-progreso h-full bg-[#C2A87E]" style={{ animationDuration: `${DURACION_CICLO}ms` }} />
        </div>
      </div>
    </div>
  );
}

function Muestra({ tipo, medida }: { tipo: TipoMuestra; medida?: string }) {
  const base = 'relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden p-6 text-center';
  if (tipo === 'inox') {
    return (
      <div className={base} style={FONDO_INOX}>
        <span className="font-mono text-2xl font-medium tracking-[0.16em] text-[#111110]">AISI 304</span>
        <span className="font-mono text-[11px] tracking-[0.24em] text-[#3F3E3A]">S/N 0417-26</span>
      </div>
    );
  }
  if (tipo === 'color') {
    return (
      <div className={base} style={FONDO_INOX}>
        <span className="font-mono text-xl font-medium tracking-[0.16em] text-[#111110]">GRABADO COLOR</span>
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#3F3E3A]">OXIDACIÓN CONTROLADA</span>
      </div>
    );
  }
  if (tipo === 'anodizado') {
    return (
      <div className={base} style={FONDO_ANODIZADO}>
        <span className="font-mono text-xl font-medium tracking-[0.16em] text-[#F5F4F0]">Q1 · ARRANQUE</span>
        <span className="font-mono text-[10px] tracking-[0.22em] text-[#9E9A92]">ALUMINIO ANODIZADO</span>
      </div>
    );
  }
  if (tipo === 'carrara') {
    return (
      <div className={base} style={FONDO_CARRARA}>
        <span className="font-display text-3xl font-medium tracking-[0.12em] text-[#111110]">NP SOLUTIONS</span>
        <span className="font-mono text-[10px] tracking-[0.24em] text-[#5C5A55]">
          {medida ? `MÁRMOL CARRARA · ${medida}` : 'MÁRMOL CARRARA'}
        </span>
      </div>
    );
  }
  if (tipo === 'grisMara') {
    return (
      <div className={base} style={FONDO_GRIS_MARA}>
        <span className="font-mono text-xl font-medium tracking-[0.18em] text-[#F5F4F0]">SECTOR NORTE</span>
        <span className="font-mono text-[10px] tracking-[0.22em] text-[#E5E2DC]">
          {medida ? `GRIS MARA · ${medida}` : 'GRANITO GRIS MARA'}
        </span>
      </div>
    );
  }
  return (
    <div className={base} style={FONDO_GRANITO}>
      <span className="font-display text-4xl italic text-[#F5F4F0]">In memoriam</span>
      <span className="font-mono text-xs tracking-[0.3em] text-[#C2A87E]">
        {medida ? `1948 — 2026 · ${medida}` : '1948 — 2026'}
      </span>
    </div>
  );
}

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

  const activos: Record<Orificio, boolean> = {
    MARCHA: estado === 'marcha',
    PARADA: estado === 'detenido',
    RESET: reset,
    AUTO: modo === 'AUTO',
    MANUAL: modo === 'MANUAL',
    ALARMA: estado === 'alarma',
  };

  const linea1 =
    estado === 'marcha' ? 'BOMBA 1 · EN MARCHA' : estado === 'alarma' ? 'ALARMA ACTIVA' : 'BOMBA 1 · DETENIDA';
  const linea2 = estado === 'alarma' ? 'PULSE RESET' : `MODO ${modo}`;

  return (
    <div className="relative flex h-full w-full flex-col justify-center gap-8 p-8 sm:p-10" style={FONDO_ANODIZADO}>
      <div className="mx-auto w-full max-w-xs">
        <div className="mb-2 text-center font-mono text-[9px] uppercase tracking-[0.28em] text-[#8E8A82]">Display</div>
        <div role="status" aria-live="polite" className="flex h-16 flex-col justify-center border border-white/15 bg-[#0B0B0A] px-4 font-mono text-[11px] tracking-[0.14em]">
          <span className={estado === 'alarma' ? 'text-[#C2A87E]' : 'text-[#F5F4F0]'}>{linea1}</span>
          <span className="mt-1 text-[#7A7770]">{linea2}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-y-6">
        {ORIFICIOS.map((t) => {
          const on = activos[t];
          return (
            <div key={t} className="flex flex-col items-center gap-2.5">
              <span className="font-mono text-[9px] tracking-[0.2em] text-[#DCD8D0]">{t}</span>
              <button
                type="button"
                onClick={() => pulsar(t)}
                aria-label={`Pulsador ${t.toLowerCase()}`}
                className={`h-9 w-9 cursor-pointer rounded-full border transition-all active:scale-90 ${
                  on
                    ? 'border-[#C2A87E] bg-[#C2A87E]/25 shadow-[0_0_16px_rgba(194,168,126,0.35)]'
                    : 'border-white/20 bg-[#0B0B0A] hover:border-white/50'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WhatsAppWidget() {
  const [abierto, setAbierto] = useState(false);
  const [mensaje, setMensaje] = useState('Hola NP Solutions, quiero cotizar una placa.');

  useEffect(() => {
    if (!abierto) return;
    const alPresionarTecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierto(false); };
    window.addEventListener('keydown', alPresionarTecla);
    return () => window.removeEventListener('keydown', alPresionarTecla);
  }, [abierto]);

  const textoLimpio = mensaje.trim();
  const enlace = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(textoLimpio)}`;

  return (
    <aside aria-label="Contacto por WhatsApp" className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {abierto && (
        <div role="dialog" aria-label="Mensaje por WhatsApp" className="w-[calc(100vw-3rem)] max-w-sm border border-[#DCD8D0] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#0E0E0D] px-5 py-4 text-[#F5F4F0]">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.18em]">NP Solutions</div>
              <div className="mt-0.5 font-mono text-[10px] text-[#9E9A92]">Lun a Vie · 08:00 a 18:00</div>
            </div>
            <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar" className="text-xs text-[#9E9A92] hover:text-white">
              Cerrar
            </button>
          </div>
          <div className="space-y-4 p-5">
            <p className="text-xs leading-relaxed text-[#5C5A55]">
              Contanos qué trabajo en piedra o acero necesitás y te respondemos por WhatsApp.
            </p>
            <textarea
              rows={3}
              maxLength={1000}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              className="w-full resize-none border border-[#D4D0C8] px-3 py-2 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
            />
            <a
              href={textoLimpio ? enlace : undefined}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => { if (textoLimpio) setAbierto(false); }}
              className="flex w-full items-center justify-center gap-2 bg-[#111110] px-4 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F5F4F0] transition-colors hover:bg-[#9A7B4F]"
            >
              <IconoWhatsApp className="h-3.5 w-3.5" />
              Enviar por WhatsApp
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        className="flex items-center gap-2.5 border border-white/15 bg-[#0E0E0D] px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5F4F0] shadow-xl transition-colors hover:border-[#9A7B4F] hover:text-[#C2A87E]"
      >
        <IconoWhatsApp className="h-4 w-4" />
        <span className="hidden sm:inline">{abierto ? 'Cerrar' : 'WhatsApp'}</span>
      </button>
    </aside>
  );
}

function AnioActual() {
  const [anio, setAnio] = useState(2026);
  useEffect(() => { setAnio(new Date().getFullYear()); }, []);
  return <>{anio}</>;
}

/* ───────────────────────── ESTILOS Y TIPOGRAFÍAS ───────────────────────── */

const ESTILOS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=DM+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
.np-pagina { font-family: 'DM Sans', system-ui, sans-serif; }
.font-display { font-family: 'Cormorant Garamond', Georgia, serif; }
.font-mono { font-family: 'IBM Plex Mono', ui-monospace, monospace; }
.np-pagina section[id] { scroll-margin-top: 72px; }

.np-textura-obsidiana {
  background-image:
    radial-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1.5px),
    linear-gradient(160deg, rgba(28, 26, 23, 0.8), rgba(10, 10, 9, 0.98));
  background-size: 20px 20px, 100% 100%;
}

.np-entrada { animation: np-entrada 0.85s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
@keyframes np-entrada { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }

.np-revelar { opacity: 0; transform: translateY(20px); transition: opacity 0.75s ease, transform 0.75s cubic-bezier(0.2, 0.7, 0.2, 1); }
.np-revelar.np-visible { opacity: 1; transform: none; }

.np-marquesina-wrap {
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
}
.np-marquesina { animation: np-marquesina 50s linear infinite; }
.np-marquesina-wrap:hover .np-marquesina { animation-play-state: paused; }
@keyframes np-marquesina { to { transform: translateX(-50%); } }

/* Simulación portada */
.np-grabado { animation: np-grabar 2.5s linear both; }
@keyframes np-grabar { 0% { clip-path: inset(0 100% 0 0); } 86%, 100% { clip-path: inset(0 0 0 0); } }
.np-cabezal { position: absolute; top: 0; bottom: 0; left: 0; width: 0; pointer-events: none; animation: np-cabezal 2.5s linear both; }
@keyframes np-cabezal { 0% { left: 0; opacity: 1; } 86% { left: 100%; opacity: 1; } 100% { left: 100%; opacity: 0; } }

.np-husillo { position: absolute; bottom: 50%; left: 0; display: flex; flex-direction: column; align-items: center; transform: translateX(-50%); filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.55)); }
.np-husillo-cuerpo { width: 26px; height: 108px; background: linear-gradient(90deg, #3a3a38 0%, #cfcec9 35%, #666560 68%, #222220 100%); border: 1px solid rgba(255,255,255,0.16); }
.np-husillo-cuello { width: 18px; height: 12px; background: linear-gradient(90deg, #1b1b19 0%, #a5a49f 42%, #2b2b28 100%); }
.np-husillo-porta { width: 12px; height: 11px; clip-path: polygon(0 0, 100% 0, 82% 100%, 18% 100%); background: linear-gradient(90deg, #555450, #ecebe6 45%, #3c3b38); }
.np-fresa-diamante { width: 5px; height: 22px; clip-path: polygon(20% 0, 80% 0, 100% 72%, 50% 100%, 0 72%); background: repeating-linear-gradient(-45deg, #d4d3ce 0px, #ffffff 2px, #6e6d68 4px); animation: np-girar 0.14s linear infinite; }
@keyframes np-girar { 50% { filter: brightness(1.3); transform: scaleX(0.88); } }
.np-polvo { position: absolute; top: 50%; left: 0; width: 2.5px; height: 2.5px; border-radius: 9999px; background: #e8e6e1; animation: np-polvo 0.7s ease-out infinite; }
@keyframes np-polvo { 0% { transform: translate(0, 0); opacity: 0.85; } 100% { transform: translate(var(--cx), var(--cy)) scale(0.4); opacity: 0; } }

.np-haz { position: absolute; bottom: 50%; left: -1px; width: 1.5px; height: 500px; background: linear-gradient(to top, #f5f4f0, rgba(194, 168, 126, 0.55) 30%, transparent); }
.np-punto { position: absolute; top: 50%; left: 0; width: 10px; height: 10px; border-radius: 9999px; transform: translate(-50%, -50%); background: radial-gradient(circle, #fff 0 30%, #c2a87e 55%, transparent 75%); }

.np-detalle { animation: np-aparecer 0.5s ease 2.15s both; }
@keyframes np-aparecer { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
.np-progreso { transform-origin: left; animation: np-progreso linear both; }
@keyframes np-progreso { from { transform: scaleX(0); } to { transform: scaleX(1); } }

@media (prefers-reduced-motion: reduce) {
  .np-pagina *, .np-pagina *::before, .np-pagina *::after { animation: none !important; transition: none !important; }
  .np-revelar { opacity: 1; transform: none; }
  .np-cabezal { display: none; }
}
`;
