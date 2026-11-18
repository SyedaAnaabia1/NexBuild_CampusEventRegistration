 import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://dklfckwjamybcstlisdf.supabase.co";

const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRrbGZja3dqYW15YmNzdGxpc2RmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM3ODUwMTUsImV4cCI6MjEwOTM2MTAxNX0.zOf37FvRu2kBliOF5GXSXKydrzoVLtRRMM2cYD2Y8HA";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

let allEvents = [];

async function loadEvents() {

    const eventsList = document.getElementById("eventsList");

    const { data: events, error } = await supabase
        .from("events")
        .select("*")
        .order("event_date", { ascending: true });

    if (error) {
        eventsList.textContent = error.message;
        return;
    }

    
allEvents = events || [];

const { data: counts, error: countError } = await supabase
    .rpc("get_event_registration_counts");

if (countError) {
    console.error("Registration count error:", countError.message);
    return;
}

const registrationCounts = counts || [];

allEvents = allEvents.map(event => {
    const registration = registrationCounts.find(
        item => String(item.event_id) === String(event.id)
    );

    const registeredCount = Number(registration?.registered_count || 0);

    return {
        ...event,
        registeredCount,
        availableSeats: Math.max(
            0,
            Number(event.capacity) - registeredCount
        )
    };
});

loadCategories();
displayEvents(allEvents);

}
function loadCategories() {

    const categoryFilter = document.getElementById("categoryFilter");

    const categories = [
        ...new Set(
            allEvents
                .map(event => event.category)
                .filter(Boolean)
        )
    ];

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}

function displayEvents(events) {

    const eventsList = document.getElementById("eventsList");

    eventsList.innerHTML = "";

    if (events.length === 0) {
        eventsList.textContent = "No matching events found.";
        return;
    }

    events.forEach(event => {

        const card = document.createElement("div");
        card.className = "event-card";

        const title = document.createElement("h3");
        title.textContent = event.title;

        const description = document.createElement("p");
        description.textContent = event.description;

        const category = document.createElement("p");
        category.textContent = "Category: " + event.category;

        const venue = document.createElement("p");
        venue.textContent = "Venue: " + event.venue;

const totalSeats = document.createElement("p");
totalSeats.textContent = "Total Seats: " + event.capacity;

const registeredSeats = document.createElement("p");
registeredSeats.textContent = "Registered Students: " + event.registeredCount;

const availableSeats = document.createElement("p");
availableSeats.textContent = "Available Seats: " + event.availableSeats;

if (event.availableSeats === 0) {
    availableSeats.style.color = "red";
    availableSeats.style.fontWeight = "bold";
} else {
    availableSeats.style.color = "green";
    availableSeats.style.fontWeight = "bold";
}

        const date = document.createElement("p");
        date.textContent = "Date: " +
            new Date(event.event_date).toLocaleString();

        const registerBtn = document.createElement("button");
        registerBtn.textContent = "Register Now";
const deadlinePassed =
    event.registration_deadline &&
    new Date(event.registration_deadline) <= new Date();

if (deadlinePassed) {
    registerBtn.textContent = "Registration Closed";
    registerBtn.disabled = true;
    registerBtn.style.backgroundColor = "#999";
    registerBtn.style.cursor = "not-allowed";
}
else if (event.availableSeats <= 0) {
    registerBtn.textContent = "Event Full";
    registerBtn.disabled = true;
    registerBtn.style.backgroundColor = "#999";
    registerBtn.style.cursor = "not-allowed";
}

let waitlistBtn = null;

if (event.availableSeats <= 0 && !deadlinePassed) {

    waitlistBtn = document.createElement("button");
    waitlistBtn.textContent = "Join Waitlist";

    waitlistBtn.addEventListener("click", async () => {

        waitlistBtn.disabled = true;

        const { data: { user }, error: authError } =
            await supabase.auth.getUser();

        if (authError || !user) {
            alert("Please login first.");
            window.location.href = "index.html";
            return;
        }

        const { data, error } = await supabase.rpc(
            "join_event_waitlist",
            {
                p_event_id: event.id
            }
        );

        if (error) {
            alert(error.message);
        } else {
            alert(data.message);
        }

        waitlistBtn.disabled = false;
    });

}


        registerBtn.addEventListener("click", async () => {

            registerBtn.disabled = true;

            const { data: { user }, error: authError } =
                await supabase.auth.getUser();

            if (authError || !user) {
                alert("Please login first to register.");
                window.location.href = "index.html";
                return;
            }

            const { data, error } = await supabase.rpc(
    "register_for_event",
    {
        p_event_id: event.id
    }
);
if (error) {
    alert(error.message);
} else {
    alert(data.message);
    window.location.reload();
}

            registerBtn.disabled = false;
        });

    
card.append(
    title,
    description,
    category,
    date,
    venue,
    totalSeats,
    registeredSeats,
    availableSeats,
    registerBtn
);
if (waitlistBtn) {
    card.appendChild(waitlistBtn);
}

        if (event.image_url) {

            const img = document.createElement("img");

            img.src = event.image_url;
            img.alt = event.title;
            img.style.width = "100%";
            img.style.borderRadius = "8px";

            card.prepend(img);
        }

        eventsList.appendChild(card);
    });
}

function filterEvents() {

    const searchValue = document
        .getElementById("eventSearch")
        .value
        .toLowerCase()
        .trim();

    const selectedCategory = document
        .getElementById("categoryFilter")
        .value;

    const filteredEvents = allEvents.filter(event => {

        const matchesSearch =
            (event.title || "").toLowerCase().includes(searchValue) ||
            (event.description || "").toLowerCase().includes(searchValue) ||
            (event.category || "").toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            event.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayEvents(filteredEvents);
}

document.getElementById("eventSearch")
    .addEventListener("input", filterEvents);

document.getElementById("categoryFilter")
    .addEventListener("change", filterEvents);


document.getElementById("logoutBtn")
    .addEventListener("click", async () => {

        await supabase.auth.signOut();

        window.location.href = "index.html";
    });


loadEvents();
 