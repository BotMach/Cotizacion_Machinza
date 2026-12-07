/* ========= CONFIGURACIÓN =========
   API_URL: webhook de n8n (GET) que recibe ?c=CODIGO, cuenta la vista y regresa los datos.
   Mientras no exista, la página usa DATOS DE EJEMPLO (abrir con ?demo=1 o sin código). */
const API_URL = 'https://machinza.app.n8n.cloud/webhook/cotizacion-ver';

const DEMO = {
  ok: true,
  folio: '202601451',
  contacto: 'Alfonso Luna',
  empresa: 'ABB',
  vendedor: 'Eduardo Ramos',
  vendedorEmail: 'eduardo.ramos@machinza.mx',
  fecha: '2026-11-04',
  vigenciaDias: 14,
  total: 7920,
  moneda: 'USD',
  pdfId: '1iHQtW9epTiFncE_v8QybSkhFFc57FO7x'   // ID del archivo en Drive (drive.google.com/file/d/ESTE_ID/view)
};

const TXT = {
  es: {
    loading: 'Cargando cotización…',
    notFound: 'No encontramos esta cotización o el enlace ya no es válido.',
    hello: n => `Hola, ${n}`,
    intro: (f, e) => `Le compartimos la cotización ${f} preparada para ${e}. Gracias por la oportunidad de cotizar este servicio.`,
    lblFolio: 'Folio', lblDate: 'Fecha', lblValid: 'Vigencia', lblTotal: 'Total', lblQuote: 'Cotización',
    days: d => `${d} días`,
    download: 'Descargar PDF',
    contactTxt: '¿Tiene dudas o desea continuar? Su asesor es',
    contactBtn: 'Contactar a mi asesor',
    privacy: 'Al abrir esta página registramos la fecha de consulta para dar seguimiento a su cotización.',
    other: 'EN', locale: 'es-MX'
  },
  en: {
    loading: 'Loading quote…',
    notFound: 'We could not find this quote or the link is no longer valid.',
    hello: n => `Hello, ${n}`,
    intro: (f, e) => `Please find quote ${f} prepared for ${e}. Thank you for the opportunity to quote this service.`,
    lblFolio: 'Quote #', lblDate: 'Date', lblValid: 'Valid for', lblTotal: 'Total', lblQuote: 'Quote',
    days: d => `${d} days`,
    download: 'Download PDF',
    contactTxt: 'Questions or ready to move forward? Your account manager is',
    contactBtn: 'Contact my account manager',
    privacy: 'When this page is opened we record the date to follow up on your quote.',
    other: 'ES', locale: 'en-US'
  }
};

let lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
let data = null;
const $ = id => document.getElementById(id);

function render() {
  const t = TXT[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(el => {
    const v = t[el.dataset.t];
    if (typeof v === 'string') el.textContent = v;
  });
  $('langBtn').textContent = t.other;
  if (!data) return;

  $('greeting').textContent = t.hello(data.contacto || data.empresa || '');
  $('intro').textContent = t.intro(data.folio, data.empresa || data.contacto || '');
  $('folio').textContent = data.folio;
  $('fecha').textContent = data.fecha
    ? new Date(data.fecha + 'T12:00:00').toLocaleDateString(t.locale, { day: 'numeric', month: 'long', year: 'numeric' })
    : '—';
  $('vigencia').textContent = data.vigenciaDias ? t.days(data.vigenciaDias) : '—';
  $('total').textContent = (typeof data.total === 'number')
    ? new Intl.NumberFormat(t.locale, { style: 'currency', currency: data.moneda || 'USD' }).format(data.total)
    : (data.total || '—');
  $('vendedor').textContent = data.vendedor || 'Machinza';

  const asunto = encodeURIComponent((lang === 'es' ? 'Cotización ' : 'Quote ') + data.folio);
  $('mail').href = `mailto:${data.vendedorEmail || 'ventas@machinza.mx'}?subject=${asunto}`;

  if (data.pdfId) {
    $('pdf').src = `https://drive.google.com/drive/folders/1gDyoB-MyI27zJUtD_Rsy0RXTZxsWXzAo`;
    $('download').href = `https://drive.google.com/drive/folders/1gDyoB-MyI27zJUtD_Rsy0RXTZxsWXzAo`;
  } else {
    $('pdf').srcdoc = '<p style="font-family:sans-serif;color:#888;text-align:center;padding:80px 16px">Aquí se mostrará el PDF de la cotización.</p>';
    $('download').classList.add('hidden');
  }
}

function show(id) {
  ['loading', 'notFound', 'content'].forEach(x => $(x).classList.toggle('hidden', x !== id));
}

async function init() {
  render();
  const params = new URLSearchParams(location.search);
  const code = params.get('c');

  if (!code || params.get('demo')) {            // sin código → modo ejemplo
    data = DEMO; render(); show('content'); return;
  }

  try {
    const r = await fetch(`${API_URL}?c=${encodeURIComponent(code)}`);
    const json = await r.json();
    if (!r.ok || !json.ok) throw new Error('not found');
    data = json; render(); show('content');
  } catch (e) {
    show('notFound');
  }
}

$('langBtn').addEventListener('click', () => { lang = lang === 'es' ? 'en' : 'es'; render(); });
init();
