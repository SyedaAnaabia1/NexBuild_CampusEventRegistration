import { createClient } from
"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPABASE_URL = "https://dklfckwjamybcstlisdf.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRrbGZja3dqYW15YmNzdGxpc2RmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM3ODUwMTUsImV4cCI6MjEwOTM2MTAxNX0.zOf37FvRu2kBliOF5GXSXKydrzoVLtRRMM2cYD2Y8HA";
const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
console.log("Supabase connected!");
const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                full_name: name
            }
        }
    });

    if (error) {
        alert(error.message);
    } else {
        alert("Signup successful! Please check your email for confirmation.");
        signupForm.reset();
    }
});
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        alert(error.message);
    } else {
        window.location.href = "dashboard.html";
        loginForm.reset();
    }
});

window.togglePassword = function(inputId, button) {
    const passwordInput = document.getElementById(inputId);

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        button.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        button.textContent = "Show";
    }
};
