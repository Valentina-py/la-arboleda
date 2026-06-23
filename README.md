# La Arboleda — Sitio web

Sitio estático del proyecto educativo y ecológico **La Arboleda**, alojado en el predio del **I.E.S. N° 6023 "Dr. Alfredo Loutaif"** (Orán, Salta).
**103 especies** de árboles y enredaderas registradas, organizadas por sectores del predio.

## Stack

- HTML5 + CSS3 + JavaScript vanilla (sin frameworks)
- Leaflet 1.9.4 (mapa real con tiles de Esri Satellite)
- SVG inline para el mapa esquemático del predio
- Datos en JSON (`data/trees_data.json` + `data/trees_data_enhanced.json`)
- Listo para **Vercel** (deploy en un clic)

## Estructura

```
Arboleda/
├── index.html              # Landing + mapas + contacto
├── especies.html           # Catálogo filtrable
├── css/styles.css          # Estilos completos
├── js/app.js               # Lógica de mapas, filtros, modal
├── data/
│   ├── trees_data.json     # 103 especies base
│   └── trees_data_enhanced.json  # Datos enriquecidos (coplas, floración)
├── images/
│   ├── arboleda-logo.png
│   ├── hero-students.jpg
│   ├── biodiversity.jpg
│   └── arboles/            # 110 fotos de especies
└── vercel.json             # Config de deploy (headers, cleanUrls, redirects)
```

## Mapas interactivos implementados

### 1. Mapa SVG del predio (esquemático)
Plano del IES con zonas clickeables: **Norte, Sur, Este, Oeste, Patio Central, Pérgolas, Veredas, Macetas**. Cada zona muestra cuántas especies y ejemplares contiene, y al hacer clic despliega el listado completo con fichas detalladas.

### 2. Mapa Leaflet real
Vista de OpenStreetMap centrada en la dirección real del I.E.S. N° 6023 "Dr. Alfredo Loutaif" en Orán, Salta (donde funciona La Arboleda). Incluye marcador del predio, marcador de entrada y línea de acceso desde Salvador Valeri.

## Deploy en Vercel

### Opción A — Vía Git (recomendado)
1. Entra en [vercel.com/new](https://vercel.com/new)
2. Importa el repo de GitHub
3. Sin build step (sitio estático) → **Deploy** ✅

La configuración de headers, `cleanUrls` y redirects ya está en [vercel.json](vercel.json).

### Opción B — Vercel CLI
```bash
npm i -g vercel
vercel        # preview
vercel --prod # producción
```

## Etiquetas QR por especie 🏷️

Cada especie tiene un `id` único y su ficha es accesible por URL: `…/especies?id=7` abre directamente esa especie. Sobre eso se arma un sistema de carteles QR para el predio:

1. Entrá a **`/etiquetas`** (también enlazado al pie de la página de Especies).
2. Confirmá el **dominio** (se autocompleta con el dominio donde está publicado el sitio).
3. Filtrá por sector si querés imprimir tanda por tanda.
4. **Imprimir** → una etiqueta por especie (logo + nombre + QR). Recomendado plastificarlas y clavarlas junto a cada árbol.

Quien escanea el QR llega a la ficha de esa especie (foto, origen, ubicación, floración y copla). La librería de QR se carga desde unpkg (ya permitido por la CSP) y genera SVG nítido; si no cargara, usa un servicio de imagen como respaldo.

## Conexión opcional con Supabase

El formulario de contacto está preparado. Cuando quieras activarlo:

1. Crea un proyecto en [supabase.com](https://supabase.com)
2. Crea una tabla `contacto` con: `nombre`, `email`, `motivo`, `mensaje`, `created_at`
3. Configura RLS para permitir `INSERT` desde tu dominio
4. Abre [js/app.js](js/app.js), busca `// OPCIÓN B: Supabase` y descomenta el bloque, reemplazando `TU_SUPABASE_URL` y `TU_SUPABASE_ANON_KEY`

## Probar localmente

Como el sitio usa `fetch()` para cargar el JSON, **no abras `index.html` con doble clic** (Chrome bloquea fetch en `file://`). Usa un servidor local:

```powershell
# Python
python -m http.server 8000

# Node (npx)
npx serve .
```

Luego abre `http://localhost:8000`.

## Datos

- `trees_data.json`: 103 especies con `id`, `cientifico`, `comun`, `ubicacion`, `cantidad`, `nativa`, `tipo`
- `trees_data_enhanced.json`: 14 especies destacadas con `floracion`, `meses_flor`, `color_flor` y una **copla** poética

## Próximas ideas

- [ ] Calendario de floración (qué árboles florecen cada mes)
- [ ] Identificador IA de especies por foto (Claude Vision API o Plant.id)
- [ ] Sistema de visitas con confirmación por mail
- [ ] Modo aula virtual con fichas descargables
- [ ] Marcadores individuales en Leaflet para cada ejemplar (requiere coordenadas GPS)

---

🌳 Recuperando la biodiversidad, una lección de vida a la vez.
