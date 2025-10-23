//  CONFIGURACIÓN BASE 
const CENTER = [40.4203, -3.7058]; // Gran Vía, Madrid

// Iniciar mapa Leaflet
const map = L.map("map", {
    zoomControl: true,
    attributionControl: false
}).setView(CENTER, 15);

// Capa base OSM
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19
}).addTo(map);

//  MARCADORES 
const user = L.circleMarker(CENTER, {
    radius: 8,
    color: "#1e88e5",
    weight: 2,
    fillColor: "#2196f3",
    fillOpacity: 1
})
    .addTo(map)
    .bindPopup("Tu ubicación — Gran Vía, Madrid");

// Helper: DivIcon pulsante verde
function pulsingIcon() {
    return L.divIcon({
        className: "pulse",
        iconSize: [18, 18],
        iconAnchor: [9, 9]
    });
}

// ===================== ZONAS DE INTERÉS =====================
const safeZones = [
    { name: "Retiro – Refugio A", coord: [40.4115, -3.6812] },
    { name: "Moncloa – Refugio B", coord: [40.4353, -3.7201] },
    { name: "Puerta de Toledo – Refugio C", coord: [40.4066, -3.7113] }
];

const riskZones = [
    { name: "Riesgo: Sol", coord: [40.4169, -3.7035], radius: 220 },
    { name: "Riesgo: Plaza de España", coord: [40.4237, -3.7135], radius: 250 }
];

safeZones.forEach((z) => {
    L.marker(z.coord, { icon: pulsingIcon() }).addTo(map).bindPopup(`${z.name} (Zona segura)`);
});

riskZones.forEach((r) => {
    L.circle(r.coord, {
        radius: r.radius,
        color: "#ef5350",
        weight: 2,
        fillColor: "#ef5350",
        fillOpacity: 0.25
    })
        .addTo(map)
        .bindPopup(r.name);
});

// ===================== OPENROUTESERVICE CONFIG =====================
const ORS_API_KEY =
    "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjgwZGE1MzM5MWY2ZTQ1ZGRhYjZiZDNhMjVkMDk1MDkxIiwiaCI6Im11cm11cjY0In0=";
const ORS_URL = "https://api.openrouteservice.org/v2/directions/foot-walking/geojson";

// Polígonos de riesgo (Sol y Plaza de España)
const avoidZones = {
    type: "FeatureCollection",
    features: [
        {
            type: "Feature",
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [-3.7078, 40.4175],
                        [-3.702, 40.4175],
                        [-3.702, 40.415],
                        [-3.7078, 40.415],
                        [-3.7078, 40.4175]
                    ]
                ]
            }
        },
        {
            type: "Feature",
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [-3.715, 40.4255],
                        [-3.7095, 40.4255],
                        [-3.7095, 40.4215],
                        [-3.715, 40.4215],
                        [-3.715, 40.4255]
                    ]
                ]
            }
        }
    ]
};

// ===================== FUNCIÓN PRINCIPAL DE RUTA =====================
async function drawWalkingRoute(from, to, color = "#1e88e5", delay = 0) {
    await new Promise((resolve) => setTimeout(resolve, delay)); // retraso secuencial

    const body = {
        coordinates: [
            [from[1], from[0]], // lng, lat
            [to[1], to[0]]
        ],
        options: {
            avoid_polygons: avoidZones
        }
    };

    try {
        const response = await fetch(ORS_URL, {
            method: "POST",
            headers: {
                Authorization: ORS_API_KEY,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();

        // Coordenadas correctas [lat, lng]
        const coords = data.features[0].geometry.coordinates.map((c) => [c[1], c[0]]);
        createAnimatedRoute(coords, color);
    } catch (err) {
        console.warn("Error con ORS o sin conexión, usando ruta simulada:", err);
        const mid = [(from[0] + to[0]) / 2 + 0.002, (from[1] + to[1]) / 2 - 0.001];
        const coords = [from, mid, to];
        createAnimatedRoute(coords, color);
    }
}

// ===================== ANIMACIÓN DE RUTA =====================
function createAnimatedRoute(coords, color) {
    const route = L.polyline(coords, {
        color,
        weight: 4,
        opacity: 0.9,
        className: "route-anim"
    }).addTo(map);

    const glow = L.polyline(coords, {
        color,
        weight: 8,
        opacity: 0,
        className: "route-glow"
    }).addTo(map);

    let phase = 0;
    const anim = setInterval(() => {
        phase += 0.08;
        const op = Math.sin(phase) * 0.4 + 0.6;
        glow.setStyle({ opacity: op });
        if (phase > Math.PI * 4) clearInterval(anim);
    }, 60);
}

// ===================== ACTIVAR RUTAS SECUENCIALES =====================
drawWalkingRoute(CENTER, safeZones[0].coord, "#64ffda", 0);
drawWalkingRoute(CENTER, safeZones[1].coord, "#1e88e5", 1500);
drawWalkingRoute(CENTER, safeZones[2].coord, "#4caf50", 3000);

// ===================== PANEL DERECHO =====================
const safeList = document.getElementById("safe-list");
const riskList = document.getElementById("risk-list");

function haversine(a, b) {
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(b[0] - a[0]);
    const dLon = toRad(b[1] - a[1]);
    const la1 = toRad(a[0]);
    const la2 = toRad(b[0]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
}

safeZones.forEach((z) => {
    const li = document.createElement("li");
    const dist = haversine(CENTER, z.coord).toFixed(2);
    li.innerHTML = `🟢 <strong>${z.name}</strong> — ${dist} km`;
    li.classList.add("alert-item");
    safeList.appendChild(li);
});

riskZones.forEach((r) => {
    const li = document.createElement("li");
    li.innerHTML = `🔴 ${r.name}`;
    riskList.appendChild(li);
});

// ===================== PANEL IZQUIERDO =====================
const terminalLeft = document.getElementById("terminal-left");
const linesLeft = [
    "> INITIALIZING MAP MODULE...",
    "> LINK: OPENSTREETMAP CONNECTED",
    "> POSITION LOCKED: 40.4203, -3.7058",
    "> SCANNING THREATS RADIUS 2 KM...",
    "> SAFE ZONES: 3 FOUND",
    "> DANGER AREAS: 2 FLAGGED",
    "> ROUTE PLANNING: ONLINE",
    "> ENCRYPTION: ACTIVE",
    "> BANDWIDTH: STABLE",
    "> MISSION VIEW: OPERATIONAL"
];
let idx = 0;

function typeLine() {
    const p = document.createElement("p");
    terminalLeft.appendChild(p);
    let c = 0;
    const text = linesLeft[idx];
    const intv = setInterval(() => {
        p.textContent = text.slice(0, c);
        c++;
        if (c > text.length) {
            clearInterval(intv);
            if (terminalLeft.children.length > 10) {
                terminalLeft.removeChild(terminalLeft.firstChild);
            }
            idx = (idx + 1) % linesLeft.length;
            setTimeout(typeLine, 800);
        }
    }, 25);
}
typeLine();
