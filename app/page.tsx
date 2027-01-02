'use client';

import {
  useEffect,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type ReactNode,
} from 'react';

const WHATSAPP_NUMERO = '5492304302622';
const WHATSAPP_VISIBLE = '+54 9 2304 30-2622';
const CORREO_VENTAS = 'ventas@npsolutions.com.ar';
const CORREO_PRODUCCION = 'produccion@npsolutions.com.ar';
const CORREO_ADMINISTRACION = 'administracion@npsolutions.com.ar';
const CORREO = CORREO_VENTAS;
const INSTAGRAM_USUARIO = '@npsolutions.arg';
const INSTAGRAM_URL = 'https://www.instagram.com/npsolutions.arg/';
const DIRECCION_TALLER = 'Pueyrredon 2732, Pilar, Buenos Aires, Argentina';
const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Pueyrredon+2732,+Pilar,+Buenos+Aires,+Argentina';
const LIMITE_MB = 4;
const LIMITE_BYTES = LIMITE_MB * 1024 * 1024;
const EXTENSIONES = ['.pdf', '.dxf', '.dwg', '.step', '.stp', '.png', '.jpg', '.jpeg'];

const LOGO = '/logo-np.png';
const VIDEOS = { hero: '' };

/*
- Fotos reales en public/fotos/
 */
const FOTOS = {
  negroBrasil: '/fotos/negro-brasil.jpg',
  carrara: '/fotos/carrara.jpg',
  grisMara: '/fotos/gris-mara.jpg',
  inox: '/fotos/inox.jpg',
  color: '/fotos/color.jpg',
  anodizado: '/fotos/anodizado.jpg',
  negroBoreal: '/fotos/negro-boreal.jpg',
  rojoDragon: '/fotos/rojo-dragon.jpg',
  rosaSalto: '/fotos/rosa-salto.jpg',
  travertino: '/fotos/travertino.jpg',
  basalto: '/fotos/basalto.jpg',
  combinadoInox: '/fotos/combinado-inox.jpg',
  bronceLaton: '/fotos/bronce-laton.jpg',
};

type EstadoEnvio = 'idle' | 'enviando' | 'ok' | 'error';
type MedidaPiedra = '20x30' | '30x40' | '40x60' | '50x70' | 'custom';

type ClaveOpcion =
  | 'negroBrasil'
  | 'carrara'
  | 'grisMara'
  | 'negroBoreal'
  | 'rojoDragon'
  | 'rosaSalto'
  | 'travertino'
  | 'basalto'
  | 'combInox'
  | 'combEmbellecedor';

/*
- Fotos específicas por material + medida (public/fotos/).
- Las que ya creamos en Drive van cargadas acá.
- Si alguna combinación no está cargada todavía, cae automáticamente en la foto base de OPCIONES_SELECTOR.
 */
const FOTOS_POR_MEDIDA: Partial<Record<ClaveOpcion, Partial<Record<MedidaPiedra, string>>>> = {
  negroBrasil: {
    '20x30': '/fotos/negro-brasil-20x30.jpg',
    '30x40': '/fotos/negro-brasil-30x40.jpg',
    '40x60': '/fotos/negro-brasil-40x60.jpg',
  },
  carrara: {
    '30x40': '/fotos/carrara-30x40.jpg',
  },
  grisMara: {
    '30x40': '/fotos/gris-mara-30x40.jpg',
  },
  negroBoreal: {
    '40x60': '/fotos/negro-boreal-40x60.jpg',
  },
  rojoDragon: {
    '30x40': '/fotos/rojo-dragon-30x40.jpg',
  },
  rosaSalto: {
    '50x70': '/fotos/rosa-salto-50x70.jpg',
  },
  travertino: {
    '40x60': '/fotos/travertino-40x60.jpg',
  },
  combInox: {
    '30x40': '/fotos/combinado-inox-30x40.jpg',
  },
};

const ENLACES: Array<{ href: string; texto: string; soloMovil?: boolean }> = [
  { href: '#piedra', texto: 'Piedra' },
  { href: '#combinados', texto: 'Combinados' },
  { href: '#materiales', texto: 'Materiales' },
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
  { valor: 'Piedra & Acero', texto: 'Mecanizado CNC en piedra natural y láser fibra MOPA' },
  { prefijo: '±', numero: 0.1, desde: 2, decimales: 1, sufijo: ' mm', texto: 'Tolerancia en grabado y perforado CNC' },
  { valor: 'Pintura epoxi', texto: 'Terminación exterior de alta adherencia y contraste' },
  { valor: 'Pilar, AR', texto: 'Taller propio · Envíos a todo el país' },
];

const GALERIA_PORTADA: Array<{
  src: string;
  etiqueta: string;
  titulo: string;
  subtitulo: string;
}> = [
  {
    src: FOTOS.negroBrasil,
    etiqueta: '01 / Arte funerario',
    titulo: 'Granito Negro Brasil',
    subtitulo: 'Bajo relieve CNC · Pintura epoxi dorada',
  },
  {
    src: FOTOS.carrara,
    etiqueta: '02 / Cartelería institucional',
    titulo: 'Mármol Carrara',
    subtitulo: 'Tipografía serif · Pintura epoxi negra',
  },
  {
    src: FOTOS.grisMara,
    etiqueta: '03 / Señalética exterior',
    titulo: 'Granito Gris Mara',
    subtitulo: 'Bajo relieve CNC · Pintura epoxi blanca',
  },
  {
    src: FOTOS.inox,
    etiqueta: '04 / Acero inoxidable',
    titulo: 'AISI 304 · Recocido MOPA',
    subtitulo: 'Marcado negro plano con código QR',
  },
  {
    src: FOTOS.color,
    etiqueta: '05 / Identificación especial',
    titulo: 'Color sobre inoxidable',
    subtitulo: 'Oxidación controlada sin tintas',
  },
];

const OPCIONES_SELECTOR: Record<
  ClaveOpcion,
  {
    etiqueta: string;
    grupo: 'Piedra natural' | 'Combinado piedra + acero';
    foto: string;
    espesor: string;
    colorMuestra: string;
    nota: string;
  }
> = {
  negroBrasil: {
    etiqueta: 'Negro Brasil',
    grupo: 'Piedra natural',
    foto: FOTOS.negroBrasil,
    espesor: '2 cm',
    colorMuestra: '#181817',
    nota: 'Granito oscuro pulido espejo. Contraste máximo con pintura epoxi dorada, blanca o plateada.',
  },
  carrara: {
    etiqueta: 'Mármol Carrara',
    grupo: 'Piedra natural',
    foto: FOTOS.carrara,
    espesor: '2 cm',
    colorMuestra: '#EAE9E4',
    nota: 'Estética clásica con vetas grises naturales y bajo relieve CNC con pintura epoxi negra.',
  },
  grisMara: {
    etiqueta: 'Gris Mara',
    grupo: 'Piedra natural',
    foto: FOTOS.grisMara,
    espesor: '2 cm',
    colorMuestra: '#8A8985',
    nota: 'Granito nacional uniforme y muy resistente, ideal para placas en serie y señalética exterior.',
  },
  negroBoreal: {
    etiqueta: 'Negro Boreal',
    grupo: 'Piedra natural',
    foto: FOTOS.negroBoreal,
    espesor: '2 cm',
    colorMuestra: '#252627',
    nota: 'Granito oscuro con sutil destello mineral, elegido para lápidas y placas conmemorativas de alta gama.',
  },
  rojoDragon: {
    etiqueta: 'Rojo Dragón',
    grupo: 'Piedra natural',
    foto: FOTOS.rojoDragon,
    espesor: '2 cm',
    colorMuestra: '#5E2A26',
    nota: 'Granito de tono rojizo profundo con excelente lectura en pintura epoxi blanca o dorada.',
  },
  rosaSalto: {
    etiqueta: 'Rosa del Salto',
    grupo: 'Piedra natural',
    foto: FOTOS.rosaSalto,
    espesor: '2 cm',
    colorMuestra: '#9C7F78',
    nota: 'Granito tradicional de alta durabilidad exterior para cementerios parque y obras públicas.',
  },
  travertino: {
    etiqueta: 'Travertino',
    grupo: 'Piedra natural',
    foto: FOTOS.travertino,
    espesor: '2 cm',
    colorMuestra: '#D8CEBD',
    nota: 'Piedra calcárea cálida para cartelería arquitectónica, ingresos de barrios y espacios culturales.',
  },
  basalto: {
    etiqueta: 'Basalto / Pizarra',
    grupo: 'Piedra natural',
    foto: FOTOS.basalto,
    espesor: '2 – 3 cm',
    colorMuestra: '#2F3031',
    nota: 'Acabado mate contemporáneo, muy demandado en arquitectura moderna y señalética sobria.',
  },
  combInox: {
    etiqueta: 'Piedra + Aplique Inox',
    grupo: 'Combinado piedra + acero',
    foto: FOTOS.combinadoInox,
    espesor: '2 cm + 1,5 mm',
    colorMuestra: '#696A6C',
    nota: 'Base de granito Negro Brasil o Gris Mara con frente de acero inoxidable AISI 304 grabado con láser MOPA.',
  },
  combEmbellecedor: {
    etiqueta: 'Piedra + Embellecedores',
    grupo: 'Combinado piedra + acero',
    foto: FOTOS.bronceLaton,
    espesor: '2 cm + herrajes',
    colorMuestra: '#9A7B4F',
    nota: 'Placa mecanizada lista para instalar con distanciadores torneados, rosetas o tapatornillos en acero o bronce.',
  },
};

const MEDIDAS_PIEDRA: Record<
  MedidaPiedra,
  { etiqueta: string; uso: string }
> = {
  '20x30': { etiqueta: '20 × 30 cm', uso: 'Nichos, columbarios y placas recordatorias' },
  '30x40': { etiqueta: '30 × 40 cm', uso: 'Lápidas, homenajes y placas institucionales' },
  '40x60': { etiqueta: '40 × 60 cm', uso: 'Señalética arquitectónica y accesos' },
  '50x70': { etiqueta: '50 × 70 cm', uso: 'Frentes, monolitos y carteles de obra' },
  custom: { etiqueta: 'A medida', uso: 'Proyectos especiales y series para marmolerías' },
};

const FICHA_PIEDRA: Array<[string, string]> = [
  ['Proceso', 'Mecanizado CNC en bajo relieve con fresa de punta diamantada'],
  ['Pintura', 'Pintura epoxi de exterior (dorada, negra, blanca o plateada)'],
  ['Líneas', 'Arte funerario, placas conmemorativas, señalética y tercerización'],
  ['Fijaciones', 'Perforado de precisión, distanciadores y embellecedores a pedido'],
];

const SOLUCIONES_COMBINADAS = [
  {
    numero: '01',
    titulo: 'Piedra + Placa en Inoxidable',
    texto: 'Base sólida de granito Negro Brasil o Gris Mara combinada con aplique frontal en acero inoxidable AISI 304 grabado con láser MOPA.',
    detalle: 'Estética contemporánea · Sin oxidación',
  },
  {
    numero: '02',
    titulo: 'Distanciadores y Embellecedores',
    texto: 'Soportes torneados macizos, rosetas decorativas y tapatornillos antivandálicos en acero inoxidable cepillado, bronce o negro mate.',
    detalle: 'Montaje elevado o al ras · Exterior',
  },
  {
    numero: '03',
    titulo: 'Apliques y Símbolos en Acero',
    texto: 'Cruces, laureles, escudos institucionales, fechas y logotipos cortados en acero inoxidable para montar sobre piedra natural.',
    detalle: 'Corte láser de precisión · Fijación oculta',
  },
  {
    numero: '04',
    titulo: 'Portafotos y Marcos Funerarios',
    texto: 'Alojamientos mecanizados en piedra y marcos perimetrales en inoxidable para fotocerámica, con terminación prolija y sellado.',
    detalle: 'Arte funerario · Nichos y lápidas',
  },
  {
    numero: '05',
    titulo: 'Cartelería Arquitectónica Doble Capa',
    texto: 'Señalética de ingresos, barrios cerrados, edificios y bodegas combinando piedra natural mecanizada con detalles metálicos.',
    detalle: 'Proyectos a medida · Series',
  },
  {
    numero: '06',
    titulo: 'Códigos QR e Inscripciones Técnicas',
    texto: 'Inserción de chapas inox con código QR o numeración de trazabilidad sobre monumentos, parques y cementerios.',
    detalle: 'Recocido negro en frío MOPA',
  },
];

const CATALOGO_MATERIALES: Array<{
  categoria: 'Piedra' | 'Acero' | 'Combinado';
  nombre: string;
  acabado: string;
  uso: string;
  foto?: string;
  muestra: string;
}> = [
  { categoria: 'Piedra', nombre: 'Granito Negro Brasil', acabado: 'Pulido espejo · Pintura epoxi dorada/blanca', uso: 'Lápidas, homenajes, cartelería', foto: FOTOS.negroBrasil, muestra: '#181817' },
  { categoria: 'Piedra', nombre: 'Mármol Carrara', acabado: 'Veta gris natural · Pintura epoxi negra', uso: 'Placas institucionales, nichos', foto: FOTOS.carrara, muestra: '#EAE9E4' },
  { categoria: 'Piedra', nombre: 'Granito Gris Mara', acabado: 'Grano uniforme · Alta durabilidad', uso: 'Cementerios parque, señalética', foto: FOTOS.grisMara, muestra: '#8A8985' },
  { categoria: 'Piedra', nombre: 'Granito Negro Boreal', acabado: 'Oscuro con destello mineral', uso: 'Arte funerario premium, monolitos', foto: FOTOS.negroBoreal, muestra: '#252627' },
  { categoria: 'Piedra', nombre: 'Granito Rojo Dragón', acabado: 'Tono rojizo intenso · Exterior', uso: 'Lápidas, cartelería clásica', foto: FOTOS.rojoDragon, muestra: '#5E2A26' },
  { categoria: 'Piedra', nombre: 'Granito Rosa del Salto', acabado: 'Tradicional nacional de alta dureza', uso: 'Placas en serie, obras públicas', foto: FOTOS.rosaSalto, muestra: '#9C7F78' },
  { categoria: 'Piedra', nombre: 'Mármol Travertino', acabado: 'Tono arena cálido · Arquitectónico', uso: 'Ingresos, hoteles, señalética', foto: FOTOS.travertino, muestra: '#D8CEBD' },
  { categoria: 'Piedra', nombre: 'Basalto / Pizarra', acabado: 'Mate contemporáneo · Textura sobria', uso: 'Arquitectura moderna, exteriores', foto: FOTOS.basalto, muestra: '#2F3031' },
  { categoria: 'Acero', nombre: 'Acero Inoxidable AISI 304', acabado: 'Recocido negro plano sin bajo relieve', uso: 'Placas, QR, apliques combinados', foto: FOTOS.inox, muestra: '#C7C6C2' },
  { categoria: 'Acero', nombre: 'Acero Inoxidable AISI 316L', acabado: 'Grado marino · Máxima anticorrosión', uso: 'Costa, intemperie extrema, industria', foto: FOTOS.inox, muestra: '#B4B3AE' },
  { categoria: 'Acero', nombre: 'Inoxidable Color MOPA', acabado: 'Oxidación controlada sin tintas', uso: 'Logos corporativos, detalles de marca', foto: FOTOS.color, muestra: '#6E7A89' },
  { categoria: 'Combinado', nombre: 'Aluminio Anodizado y Bronce', acabado: 'Anodizado negro / embellecedores cepillados', uso: 'Cartelería, distanciadores, marcos', foto: FOTOS.bronceLaton, muestra: '#9A7B4F' },
];

const SERVICIOS_PIEDRA = [
  {
    titulo: 'Piedras mecanizadas en bajo relieve CNC',
    texto: 'Trazado y fresado de letras, escudos, tipografías serif y símbolos con fresa diamantada sobre granito y mármol.',
  },
  {
    titulo: 'Terminación con pintura epoxi',
    texto: 'Aplicación prolija de pintura epoxi para exterior en negro, dorado, blanco o plateado, logrando alto contraste y durabilidad.',
  },
  {
    titulo: 'Arte funerario y tercerización',
    texto: 'Lápidas, placas para nichos y columbarios, portafotos y servicio de grabado CNC para marmolerías y cementerios parque.',
  },
  {
    titulo: 'Cartelería y señalética en piedra',
    texto: 'Placas fundacionales, numeración de calles y parcelas, ingresos de barrios y cartelería arquitectónica.',
  },
];

const SERVICIOS_METAL = [
  {
    titulo: 'Combinados piedra + acero inoxidable',
    texto: 'Apliques, chapas frontales, escudos y logotipos en acero inoxidable AISI 304/316L integrados sobre placas de piedra.',
  },
  {
    titulo: 'Embellecedores, distanciadores y herrajes',
    texto: 'Provisión y mecanizado de fijaciones en inoxidable, bronce cepillado o negro mate, con perforado exacto listo para colocar.',
  },
  {
    titulo: 'Grabado láser fibra MOPA',
    texto: 'Recocido negro en frío, grabado en color por oxidación controlada, números de serie, códigos QR y DataMatrix.',
  },
  {
    titulo: 'Piezas técnicas a pedido',
    texto: 'Corte láser de chapa, rotulación en aluminio anodizado y soluciones complementarias para proyectos especiales.',
  },
];

const INDUSTRIAS = [
  {
    titulo: 'Arte funerario y marmolerías',
    texto: 'Lápidas, placas de nicho, columbarios y tercerización de grabado CNC con plazos previsibles.',
  },
  {
    titulo: 'Cementerios parque',
    texto: 'Series estandarizadas en Gris Mara, Negro Brasil y acero inoxidable, con señalética de sectores.',
  },
  {
    titulo: 'Arquitectura y desarrollos',
    texto: 'Cartelería exterior, numeración, placas de consorcio e ingresos de barrios privados.',
  },
  {
    titulo: 'Instituciones y municipios',
    texto: 'Placas fundacionales, homenajes, monolitos conmemorativos y cartelería histórica combinada.',
  },
  {
    titulo: 'Estudios de diseño y paisajismo',
    texto: 'Piezas especiales en travertino, basalto o Carrara integradas con herrajes y apliques metálicos.',
  },
  {
    titulo: 'Industria y equipamiento',
    texto: 'Placas de identificación en inoxidable AISI 304/316L con recocido negro, series y códigos QR.',
  },
];

const PASOS = [
  {
    numero: '01',
    titulo: 'Material y diseño',
    texto: 'Definimos piedra, acero o combinación, medida estándar o a plano, y el texto o archivo (DXF, DWG, PDF o foto).',
  },
  {
    numero: '02',
    titulo: 'Cotización formal',
    texto: 'Enviamos presupuesto claro detallando material, pintura epoxi, herrajes o embellecedores y plazo de entrega.',
  },
  {
    numero: '03',
    titulo: 'Fabricación en taller',
    texto: 'Mecanizamos la piedra en CNC con fresa diamantada y grabamos los componentes de acero en láser fibra MOPA.',
  },
  {
    numero: '04',
    titulo: 'Entrega',
    texto: 'Retiro en Pilar o envío protegido a todo el país, lista para instalar.',
  },
];

const MARQUESINA = [
  'Granito Negro Brasil',
  'Mármol Carrara',
  'Granito Gris Mara',
  'Negro Boreal',
  'Rojo Dragón',
  'Rosa del Salto',
  'Travertino',
  'Basalto',
  'Arte Funerario',
  'Cartelería en Piedra',
  'Combinados Piedra + Acero',
  'Embellecedores',
  'Pintura Epoxi',
];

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

  function cotizarConfiguracion(opcion: ClaveOpcion, medida: MedidaPiedra) {
    const info = OPCIONES_SELECTOR[opcion];
    const dim = MEDIDAS_PIEDRA[medida];
    setPreseleccion({
      servicio: info.grupo === 'Combinado piedra + acero' ? 'Combinado piedra + acero / embellecedores' : 'Piedras mecanizadas (CNC)',
      material: `${info.etiqueta} · ${dim.etiqueta}`,
      detalle: `Consulta por ${info.etiqueta} (${dim.etiqueta}), terminación en bajo relieve CNC con pintura epoxi para exterior.`,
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
        <SeccionPiedra onCotizar={cotizarConfiguracion} />
        <SeccionCombinados />
        <SeccionMateriales />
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

/* ───────────────────────── 2. PORTADA (CON FOTOS REALES) ───────────────────────── */

function Hero() {
  return (
    <section id="inicio" className="relative overflow-hidden bg-[#0E0E0D] text-[#F5F4F0]">
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-6">
          <p className="np-entrada flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#C2A87E]">
            <span className="h-px w-8 bg-[#9A7B4F]" />
            Pilar, Buenos Aires · Piedra mecanizada &amp; Acero
          </p>
          <h1
            className="np-entrada font-display mt-6 text-[2.85rem] font-normal leading-[1.03] tracking-[-0.015em] sm:text-6xl lg:text-[4.1rem]"
            style={{ animationDelay: '90ms' }}
          >
            Piedras mecanizadas, <span className="italic text-[#C2A87E]">arte funerario</span> y cartelería exterior.
          </h1>
          <p
            className="np-entrada mt-7 max-w-lg text-[15px] leading-[1.7] text-[#A8A49C]"
            style={{ animationDelay: '180ms' }}
          >
            Grabado CNC en bajo relieve con pintura epoxi sobre granitos y mármoles seleccionados. Combinamos piedra
            natural con apliques en acero inoxidable grabado con láser fibra MOPA, distanciadores y embellecedores.
          </p>
          <div className="np-entrada mt-10 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '270ms' }}>
            <a
              href="#piedra"
              className="group inline-flex items-center justify-center gap-3 border border-[#F5F4F0] bg-[#F5F4F0] px-7 py-4 text-[12px] font-medium uppercase tracking-[0.14em] text-[#0E0E0D] transition-colors hover:bg-transparent hover:text-[#F5F4F0]"
            >
              Configurar placa
              <Flecha />
            </a>
            <a
              href="#combinados"
              className="group inline-flex items-center justify-center gap-3 border border-white/25 px-7 py-4 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F5F4F0] transition-colors hover:border-[#9A7B4F] hover:text-[#C2A87E]"
            >
              Ver combinados
              <Flecha />
            </a>
          </div>
        </div>

        <div className="np-entrada relative lg:col-span-6" style={{ animationDelay: '220ms' }}>
          {VIDEOS.hero ? (
            <div className="relative aspect-[4/3] overflow-hidden border border-white/15 bg-[#161614]">
              <video
                src={VIDEOS.hero}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <GaleriaReal />
          )}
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

function GaleriaReal() {
  const [indice, setIndice] = useState(0);
  const actual = GALERIA_PORTADA[indice];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => {
      setIndice((prev) => (prev + 1) % GALERIA_PORTADA.length);
    }, 4500);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden border border-white/15 bg-[#161614]">
        {GALERIA_PORTADA.map((item, i) => (
          <img
            key={item.src}
            src={item.src}
            alt={item.titulo}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              i === indice ? 'np-ken-burns opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 pt-16">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C2A87E]">{actual.etiqueta}</p>
          <p className="font-display mt-1 text-2xl font-normal text-[#F5F4F0]">{actual.titulo}</p>
          <p className="mt-0.5 text-xs text-[#D4D0C8]">{actual.subtitulo}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {GALERIA_PORTADA.map((item, i) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setIndice(i)}
              aria-label={`Ver ${item.titulo}`}
              className="py-1.5"
            >
              <span
                className={`block h-px transition-all duration-500 ${
                  i === indice ? 'w-10 bg-[#C2A87E]' : 'w-4 bg-white/25 hover:bg-white/50'
                }`}
              />
            </button>
          ))}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8E8A82]">
          {String(indice + 1).padStart(2, '0')} / {String(GALERIA_PORTADA.length).padStart(2, '0')}
        </span>
      </div>
    </div>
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

/* ───────────────────────── 3. SELECTOR DE PIEDRAS Y COMBINADOS ───────────────────────── */

function SeccionPiedra({
  onCotizar,
}: {
  onCotizar: (opcion: ClaveOpcion, medida: MedidaPiedra) => void;
}) {
  const [opcion, setOpcion] = useState<ClaveOpcion>('negroBrasil');
  const [medida, setMedida] = useState<MedidaPiedra>('30x40');

  const actual = OPCIONES_SELECTOR[opcion];
  const dim = MEDIDAS_PIEDRA[medida];
  const fotoPrincipal = FOTOS_POR_MEDIDA[opcion]?.[medida] ?? actual.foto;

  return (
    <section id="piedra" className="border-b border-[#E5E2DC] bg-[#F7F6F3] py-24 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-14 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
        <Revelar className="lg:col-span-6">
          <EncabezadoSeccion
            indice="01"
            antetitulo="Marmolería CNC & Arte funerario"
            titulo="Placas en piedra y opciones combinadas"
            texto="Producimos lápidas, placas conmemorativas, señalética exterior y tercerización para marmolerías. Bajo relieve CNC con fresa diamantada y terminación en pintura epoxi."
          />

          <div className="mt-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6E6B64]">
              Elegí el material o combinación (10 opciones)
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-2" role="tablist" aria-label="Materiales y combinaciones">
              {(Object.keys(OPCIONES_SELECTOR) as ClaveOpcion[]).map((k) => {
                const item = OPCIONES_SELECTOR[k];
                const activo = k === opcion;
                return (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={activo}
                    onClick={() => setOpcion(k)}
                    className={`flex items-center gap-3 border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                      activo
                        ? 'border-[#111110] bg-[#111110] text-[#F7F6F3]'
                        : 'border-[#D4D0C8] bg-white text-[#5C5A55] hover:border-[#111110] hover:text-[#111110]'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 border border-black/15"
                      style={{ backgroundColor: item.colorMuestra }}
                    />
                    <span className="truncate">{item.etiqueta}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6E6B64]">
              Medida estándar
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5" role="radiogroup" aria-label="Medidas estándar">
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
                    className={`flex items-center justify-center border px-2.5 py-3 text-center transition-colors ${
                      activo
                        ? 'border-[#9A7B4F] bg-white text-[#111110] shadow-[inset_0_-2px_0_#9A7B4F]'
                        : 'border-[#D4D0C8] bg-transparent text-[#5C5A55] hover:border-[#111110]'
                    }`}
                  >
                    <span className="font-mono text-[11px] font-medium text-[#111110]">{info.etiqueta}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-[#6E6B64]">
              Aplicación habitual: <span className="text-[#111110]">{dim.uso}</span> · Espesor {actual.espesor}.
            </p>
          </div>

          <dl className="mt-9 divide-y divide-[#E5E2DC] border-y border-[#E5E2DC] text-sm">
            {FICHA_PIEDRA.map(([dato, valor]) => (
              <div key={dato} className="grid grid-cols-3 gap-4 py-3.5">
                <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6E6B64]">{dato}</dt>
                <dd className="col-span-2 text-[#111110]">{valor}</dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={() => onCotizar(opcion, medida)}
            className="group mt-9 inline-flex items-center gap-3 border border-[#111110] bg-[#111110] px-7 py-4 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F7F6F3] transition-colors hover:bg-transparent hover:text-[#111110]"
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

            <div className="group relative aspect-[4/3] overflow-hidden bg-[#ECEAE4]">
              <Foto
                src={fotoPrincipal}
                fallbackSrc={actual.foto}
                alt={`Referencia en ${actual.etiqueta} ${dim.etiqueta}`}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                respaldo={
                  <div
                    className="flex h-full w-full flex-col items-center justify-center p-8 text-center text-white"
                    style={{ backgroundColor: actual.colorMuestra }}
                  >
                    <span className="font-display text-4xl font-normal">{actual.etiqueta}</span>
                    <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] opacity-80">
                      {dim.etiqueta}
                    </span>
                  </div>
                }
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

/* ───────────────────────── 4. COMBINADOS & EMBELLECEDORES ───────────────────────── */

function SeccionCombinados() {
  return (
    <section id="combinados" className="bg-[#0E0E0D] py-24 text-[#F5F4F0] lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion
            oscuro
            indice="02"
            antetitulo="Línea combinada & herrajes"
            titulo="Piedra natural con acero y embellecedores"
            texto="Elevamos placas conmemorativas, lápidas y cartelería combinando granito o mármol con apliques en acero inoxidable grabado con láser MOPA, distanciadores torneados y accesorios de montaje."
          />
        </Revelar>

        <div className="mt-16 grid gap-px border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-3">
          {SOLUCIONES_COMBINADAS.map((item) => (
            <div key={item.numero} className="flex flex-col bg-[#141412] p-8 transition-colors hover:bg-[#191916]">
              <span className="font-mono text-[11px] tracking-[0.18em] text-[#C2A87E]">{item.numero}</span>
              <h3 className="font-display mt-4 text-2xl font-normal text-[#F5F4F0]">{item.titulo}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#9E9A92]">{item.texto}</p>
              <p className="mt-6 border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C2A87E]">
                {item.detalle}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 5. CATÁLOGO DE 12 MATERIALES ───────────────────────── */

function SeccionMateriales() {
  return (
    <section id="materiales" className="bg-white py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion
            indice="03"
            antetitulo="Catálogo técnico"
            titulo="12 materiales para piedra, arte funerario y cartelería"
            texto="Trabajamos piedras nacionales e importadas junto con aceros inoxidables y metales aptos para exterior y combinación."
          />
        </Revelar>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CATALOGO_MATERIALES.map((m, i) => (
            <Revelar key={m.nombre} retraso={(i % 3) * 70} className="h-full">
              <article className="group flex h-full flex-col border border-[#E5E2DC] bg-[#F7F6F3] transition-colors duration-300 hover:border-[#111110]">
                {m.foto ? (
                  <div className="aspect-[16/10] overflow-hidden bg-[#ECEAE4]">
                    <img
                      src={m.foto}
                      alt={m.nombre}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                ) : (
                  <div
                    className="flex aspect-[16/10] items-end justify-between p-5"
                    style={{
                      background: `linear-gradient(155deg, ${m.muestra} 0%, #141312 135%)`,
                    }}
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/75">
                      Muestra referencial
                    </span>
                    <span className="h-5 w-5 border border-white/30" style={{ backgroundColor: m.muestra }} />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A7B4F]">
                      {m.categoria}
                    </span>
                  </div>
                  <h3 className="font-display mt-2 text-2xl font-medium text-[#111110]">{m.nombre}</h3>
                  <p className="mt-1.5 text-sm text-[#5C5A55]">{m.acabado}</p>
                  <p className="mt-5 border-t border-[#E5E2DC] pt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                    {m.uso}
                  </p>
                </div>
              </article>
            </Revelar>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 6. CAPACIDADES / SERVICIOS ───────────────────────── */

function SeccionServicios() {
  return (
    <section id="servicios" className="border-t border-[#E5E2DC] bg-[#F7F6F3] py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion
            indice="04"
            antetitulo="Capacidades"
            titulo="Qué hacemos en nuestro taller"
            texto="Dos líneas coordinadas en Pilar para entregar piezas en piedra, acero y conjuntos combinados sin intermediarios."
          />
        </Revelar>
        <div className="mt-16 grid gap-14 lg:grid-cols-2">
          <GrupoServicios titulo="Piedra mecanizada y arte funerario" nota="CNC · Pintura epoxi" items={SERVICIOS_PIEDRA} />
          <GrupoServicios titulo="Acero, combinados y embellecedores" nota="Láser fibra MOPA" items={SERVICIOS_METAL} />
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
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#111110] pb-4">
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
    <section id="industrias" className="border-t border-[#E5E2DC] bg-white py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <Revelar>
          <EncabezadoSeccion indice="05" antetitulo="Sectores" titulo="A quiénes proveemos" />
        </Revelar>
        <div className="mt-14 grid gap-px border border-[#E5E2DC] bg-[#E5E2DC] sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIAS.map((ind, i) => (
            <div key={ind.titulo} className="bg-[#FAF9F6] p-8 transition-colors hover:bg-white">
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
  const [servicio, setServicio] = useState('Piedras mecanizadas (CNC)');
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
      setServicio('Piedras mecanizadas (CNC)');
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
            texto="Adjuntá tu plano o indicanos el texto, la medida, el tipo de piedra o acero y si lleva embellecedores."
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
            <ContactoItem titulo="Ventas y cotizaciones">
              <a href={`mailto:${CORREO_VENTAS}`} className="break-all text-[#111110] transition-colors hover:text-[#9A7B4F]">
                {CORREO_VENTAS}
              </a>
            </ContactoItem>
            <ContactoItem titulo="Producción y planos">
              <a href={`mailto:${CORREO_PRODUCCION}`} className="break-all text-[#111110] transition-colors hover:text-[#9A7B4F]">
                {CORREO_PRODUCCION}
              </a>
            </ContactoItem>
            <ContactoItem titulo="Administración">
              <a href={`mailto:${CORREO_ADMINISTRACION}`} className="break-all text-[#111110] transition-colors hover:text-[#9A7B4F]">
                {CORREO_ADMINISTRACION}
              </a>
            </ContactoItem>
            <ContactoItem titulo="Instagram">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#111110] transition-colors hover:text-[#9A7B4F]"
              >
                <IconoInstagram className="h-4 w-4 shrink-0" />
                {INSTAGRAM_USUARIO}
              </a>
            </ContactoItem>
            <ContactoItem titulo="Ubicación">
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#111110] transition-colors hover:text-[#9A7B4F]"
              >
                <IconoMaps className="h-4 w-4 shrink-0" />
                <span>Ver en Google Maps</span>
              </a>
              <span className="text-xs text-[#5C5A55]">{DIRECCION_TALLER}</span>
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
                    <input type="text" id="f-cargo" name="cargo" maxLength={120} placeholder="Compras, Marmolería, Arquitectura" className={CLASE_CAMPO} />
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
                      <option value="Piedras mecanizadas (CNC)">Piedras mecanizadas (CNC)</option>
                      <option value="Arte funerario y lápidas">Arte funerario y lápidas</option>
                      <option value="Cartelería y señalética en piedra">Cartelería y señalética en piedra</option>
                      <option value="Combinado piedra + acero / embellecedores">Combinado piedra + acero / embellecedores</option>
                      <option value="Grabado láser en acero inoxidable">Grabado láser en acero inoxidable</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-material" className={CLASE_ETIQUETA}>Material y medida</label>
                    <input type="text" id="f-material" name="material" maxLength={160} value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="Negro Brasil 30×40 / Carrara" className={CLASE_CAMPO} />
                  </div>
                  <div>
                    <label htmlFor="f-cantidad" className={CLASE_ETIQUETA}>Cantidad estimada</label>
                    <input type="text" id="f-cantidad" name="cantidad" maxLength={160} placeholder="1 placa / 50 unidades" className={CLASE_CAMPO} />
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
                  <label htmlFor="f-mensaje" className={CLASE_ETIQUETA}>Texto a grabar, pintura epoxi o embellecedores</label>
                  <textarea
                    id="f-mensaje"
                    name="mensaje"
                    rows={4}
                    maxLength={5000}
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    placeholder="Detallá texto, color de pintura epoxi, apliques metálicos, distanciadores o medidas..."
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
            Piedras mecanizadas en bajo relieve CNC, arte funerario, cartelería en piedra y combinaciones en acero inoxidable.
          </p>
          <p className="mt-4 font-mono text-[11px] text-[#C2A87E]">CUIT 30-71924978-3</p>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F5F4F0]">Taller</h3>
          <p className="mt-4 text-xs">{DIRECCION_TALLER}</p>
          <p className="mt-1.5 text-xs">Lunes a viernes · 08:00 a 18:00 hs</p>
          <p className="mt-3 text-xs">
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#F5F4F0] transition-colors hover:text-[#C2A87E]"
            >
              <IconoMaps className="h-3.5 w-3.5 shrink-0" />
              Abrir en Google Maps
            </a>
          </p>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F5F4F0]">Contacto</h3>
          <p className="mt-4 text-xs">
            <a href={`https://wa.me/${WHATSAPP_NUMERO}`} target="_blank" rel="noopener noreferrer" className="text-[#F5F4F0] transition-colors hover:text-[#C2A87E]">
              {WHATSAPP_VISIBLE}
            </a>
          </p>
          <div className="mt-2.5 space-y-1.5 break-all text-xs">
            <p>
              <span className="mr-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#9E9A92]">Ventas:</span>
              <a href={`mailto:${CORREO_VENTAS}`} className="text-[#F5F4F0] transition-colors hover:text-[#C2A87E]">
                {CORREO_VENTAS}
              </a>
            </p>
            <p>
              <span className="mr-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#9E9A92]">Prod.:</span>
              <a href={`mailto:${CORREO_PRODUCCION}`} className="text-[#F5F4F0] transition-colors hover:text-[#C2A87E]">
                {CORREO_PRODUCCION}
              </a>
            </p>
            <p>
              <span className="mr-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#9E9A92]">Admin.:</span>
              <a href={`mailto:${CORREO_ADMINISTRACION}`} className="text-[#F5F4F0] transition-colors hover:text-[#C2A87E]">
                {CORREO_ADMINISTRACION}
              </a>
            </p>
          </div>
          <p className="mt-3 text-xs">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#F5F4F0] transition-colors hover:text-[#C2A87E]"
            >
              <IconoInstagram className="h-3.5 w-3.5 shrink-0" />
              {INSTAGRAM_USUARIO}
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
      <span className={`text-[13px] font-semibold uppercase tracking-[0.22em] ${claro ? 'text-[#F5F4F0]' : 'text-[#111110]'}`}>
        NP Solutions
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

function IconoInstagram({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function IconoMaps({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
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

function Foto({
  src,
  fallbackSrc,
  alt,
  className,
  respaldo,
}: {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  respaldo: ReactNode;
}) {
  const [actualSrc, setActualSrc] = useState(src);
  const [fallo, setFallo] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setActualSrc(src);
    setFallo(false);
  }, [src]);

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) {
      if (fallbackSrc && actualSrc !== fallbackSrc) {
        setActualSrc(fallbackSrc);
      } else {
        setFallo(true);
      }
    }
  }, [actualSrc, fallbackSrc]);

  if (!actualSrc || fallo) return <>{respaldo}</>;
  return (
    <img
      ref={ref}
      src={actualSrc}
      alt={alt}
      onError={() => {
        if (fallbackSrc && actualSrc !== fallbackSrc) {
          setActualSrc(fallbackSrc);
        } else {
          setFallo(true);
        }
      }}
      className={className}
    />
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
              Contanos qué trabajo en piedra, acero o combinado necesitás y te respondemos por WhatsApp.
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

.np-entrada { animation: np-entrada 0.85s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
@keyframes np-entrada { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }

.np-revelar { opacity: 0; transform: translateY(20px); transition: opacity 0.75s ease, transform 0.75s cubic-bezier(0.2, 0.7, 0.2, 1); }
.np-revelar.np-visible { opacity: 1; transform: none; }

.np-ken-burns { animation: np-kb 6s ease-out both; }
@keyframes np-kb { from { transform: scale(1.06); } to { transform: scale(1); } }

.np-marquesina-wrap {
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
}
.np-marquesina { animation: np-marquesina 52s linear infinite; }
.np-marquesina-wrap:hover .np-marquesina { animation-play-state: paused; }
@keyframes np-marquesina { to { transform: translateX(-50%); } }

@media (prefers-reduced-motion: reduce) {
  .np-pagina *, .np-pagina *::before, .np-pagina *::after { animation: none !important; transition: none !important; }
  .np-revelar { opacity: 1; transform: none; }
}
`;
