// ===== Panel Izquierdo: datos del sistema =====
const terminalLeft = document.getElementById("terminal-left");
const linesLeft = [
    "> INITIALIZING EXODUS.ONE SYSTEM...",
    "> LINK ESTABLISHED...",
    "> COORD UPDATE: 40.4203, -3.7058",
    "> DATA STREAM: ACTIVE",
    "> SCANNING SAFE ZONES...",
    "> STATUS: GREEN | STABLE",
    "> SIGNAL: 98%",
    "> MISSION CLOCK: SYNCED",
    "> ROUTE OPTIMIZATION RUNNING...",
    "> CIVILIAN TRACKS: ONLINE",
    "> SYSTEM CHECK: OK"
];
let indexLeft = 0;
let typingLeft = false;

function addLineLeft() {
    if (typingLeft) return;
    typingLeft = true;
    const line = document.createElement("p");
    terminalLeft.appendChild(line);

    let char = 0;
    const text = linesLeft[indexLeft];
    const typer = setInterval(() => {
        line.textContent = text.substring(0, char);
        char++;
        if (char > text.length) {
            clearInterval(typer);
            typingLeft = false;
            if (terminalLeft.children.length > 10) {
                terminalLeft.removeChild(terminalLeft.firstChild);
            }
            indexLeft = (indexLeft + 1) % linesLeft.length;
            setTimeout(addLineLeft, 1000);
        }
    }, 40);
}
addLineLeft();

// ===== Panel Derecho: noticias globales =====
const terminalRight = document.getElementById("terminal-right");
const newsFeed = [
    "ALERTA GLOBAL: Sismo de magnitud 7.2 detectado en Turquía.",
    "EMERGENCIA: Huracán categoría 5 aproxima la costa este de EE.UU.",
    "INFORME TÁCTICO: Interferencia de señal en zona del Pacífico.",
    "INCENDIOS FORESTALES: Australia activa evacuaciones en Queensland.",
    "ALERTA MILITAR: Escaramuzas fronterizas reportadas en el este de Europa.",
    "RIESGO QUÍMICO: Fuga contenida en laboratorio industrial, Tokio.",
    "CORTE ELÉCTRICO: Fallo masivo afecta gran parte del norte de Francia.",
    "INUNDACIONES: Sudeste asiático bajo alerta por fuertes lluvias.",
    "MISIÓN HUMANITARIA: Convoy Exodus desplegado en África Occidental."
];

let newsIndex = 0;

function updateRightPanel() {
    terminalRight.innerHTML = "";

    const title = document.createElement("p");
    title.textContent = "[ GLOBAL SITUATION FEED ]";
    title.style.color = "#ff9800";
    title.style.marginBottom = "0.8rem";
    title.style.fontWeight = "bold";
    terminalRight.appendChild(title);

    const p = document.createElement("p");
    p.textContent = newsFeed[newsIndex];
    p.classList.add("alert"); // ⚠️ activa animación visual
    terminalRight.appendChild(p);

    newsIndex = (newsIndex + 1) % newsFeed.length;
}

updateRightPanel();
setInterval(updateRightPanel, 4500);
