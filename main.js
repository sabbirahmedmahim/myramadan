document.addEventListener("DOMContentLoaded", () => {
    const today = new Date();
    const dateElement = document.getElementById("today-date");
    if (dateElement) dateElement.textContent = today.toDateString();
});
