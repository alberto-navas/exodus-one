// Animación suave de aparición
document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll(".card");
    cards.forEach((card, i) => {
        card.style.opacity = 0;
        setTimeout(() => {
            card.style.transition = "opacity 1s ease";
            card.style.opacity = 1;
        }, 400 * i);
    });
});
