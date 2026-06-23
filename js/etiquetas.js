/* ========================================
   La Arboleda - Generador de etiquetas QR
   Una etiqueta por especie con un QR que abre su ficha (?id=N).
   Pensado para imprimir, plastificar y clavar junto a cada árbol.
   ======================================== */

let trees = [];

// Mismo mapeo de zonas que app.js (para el filtro por sector)
const ZONE_MAPPING = {
    'norte': ['norte'], 'sur': ['sur'], 'este': ['este'], 'oeste': ['oeste'],
    'patio': ['patio'], 'pergola': ['pérgola', 'pergola'],
    'vereda': ['vereda'], 'maceta': ['maceta']
};

function detectZones(ubicacion) {
    if (!ubicacion) return [];
    const u = ubicacion.toLowerCase();
    return Object.keys(ZONE_MAPPING).filter(z =>
        ZONE_MAPPING[z].some(p => u.includes(p))
    );
}

document.addEventListener('DOMContentLoaded', async () => {
    const baseInput = document.getElementById('baseUrl');
    // Por defecto usa el dominio donde está publicada esta misma página.
    // Si se abre como archivo local, cae al dominio de Vercel.
    baseInput.value = location.origin.startsWith('http')
        ? location.origin
        : 'https://la-arboleda.vercel.app';

    trees = await loadTreesData();

    baseInput.addEventListener('input', debounce(render, 350));
    document.getElementById('zonaFilter').addEventListener('change', render);
    document.getElementById('printBtn').addEventListener('click', () => window.print());

    render();
});

async function loadTreesData() {
    try {
        const res = await fetch('data/trees_data.json');
        const base = await res.json();
        return base.map(t => ({ ...t, zonas: detectZones(t.ubicacion) }));
    } catch (err) {
        console.error('No se pudieron cargar las especies:', err);
        document.getElementById('labelsGrid').innerHTML =
            '<p style="grid-column:1/-1;color:#b00;">No se pudieron cargar las especies.</p>';
        return [];
    }
}

function render() {
    const base = (document.getElementById('baseUrl').value || '').trim().replace(/\/+$/, '');
    const zona = document.getElementById('zonaFilter').value;

    let list = trees;
    if (zona) list = list.filter(t => t.zonas.includes(zona));

    const count = document.getElementById('count');
    if (count) count.textContent = `${list.length} etiqueta${list.length === 1 ? '' : 's'}`;

    const grid = document.getElementById('labelsGrid');
    grid.innerHTML = list.map(t => {
        const url = `${base}/especies?id=${t.id}`;
        return `
            <div class="label-card">
                <img class="ll-logo" src="images/arboleda-logo.png" alt="La Arboleda">
                <div class="ll-name">${escapeHtml(t.comun)}</div>
                <div class="ll-sci">${escapeHtml(t.cientifico)}</div>
                <div class="ll-qr">${makeQR(url)}</div>
                <div class="ll-hint"><i class="fas fa-qrcode"></i> Escaneá para conocer este árbol</div>
                <div class="ll-badge ${t.nativa ? 'nativa' : 'exotica'}">
                    ${t.nativa ? '🇦🇷 Nativa' : '🌍 Exótica'} · #${t.id}
                </div>
            </div>`;
    }).join('');
}

// Genera el QR como SVG (nítido al imprimir). Si la librería no cargó,
// usa un servicio de imagen como respaldo (img-src https: está permitido por la CSP).
function makeQR(text) {
    if (typeof qrcode !== 'undefined') {
        const qr = qrcode(0, 'M');           // tipo auto, corrección de errores media
        qr.addData(text);
        qr.make();
        return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    }
    const src = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&data=' +
        encodeURIComponent(text);
    return `<img src="${src}" alt="QR" loading="lazy">`;
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

function debounce(fn, ms) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
