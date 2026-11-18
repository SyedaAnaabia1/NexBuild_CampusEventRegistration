const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("websiteTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-theme");
    themeToggle.textContent = "☀️ Light Mode";
}

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");

    if (document.body.classList.contains("dark-theme")) {
        localStorage.setItem("websiteTheme", "dark");
        themeToggle.textContent = "☀️ Light Mode";
    } else {
        localStorage.setItem("websiteTheme", "light");
        themeToggle.textContent = "🌙 Dark Mode";
    }
});