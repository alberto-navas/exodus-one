document.addEventListener("DOMContentLoaded", () => {
    const mapDiv = document.getElementById("map");
    if (!mapDiv) return;

    const map = L.map("map").setView([40.4203, -3.7058], 15); // Gran Vía

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
    }).addTo(map);

    const marker = L.marker([40.4203, -3.7058])
        .addTo(map)
        .bindPopup("<b>Punto seguro:</b> Gran Vía, Madrid")
        .openPopup();

    const safeZone = L.polygon(
        [
            [40.4218, -3.707],
            [40.4202, -3.703],
            [40.4188, -3.7045]
        ],
        { color: "#1e88e5", fillColor: "#1e88e5", fillOpacity: 0.3 }
    ).addTo(map);

    safeZone.bindPopup("Zona segura simulada");
});
