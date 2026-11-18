
import { createClient } from
"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://dklfckwjamybcstlisdf.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRrbGZja3dqYW15YmNzdGxpc2RmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM3ODUwMTUsImV4cCI6MjEwOTM2MTAxNX0.zOf37FvRu2kBliOF5GXSXKydrzoVLtRRMM2cYD2Y8HA";


const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const { data: { user }, error } =
    await supabase.auth.getUser();

if (error || !user) {
    window.location.href = "index.html";
} else {
    const name = user.user_metadata?.full_name || user.email;

    document.getElementById("welcomeMessage").textContent =
        `Welcome, ${name}!`;

    loadMyEvents();
}

document.getElementById("logoutBtn").addEventListener(
    "click",
    async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
            alert(error.message);
        } else {
            window.location.href = "index.html";
        }
    }
);

async function loadMyEvents() {
    const eventsList = document.getElementById("myEventsList");

    if (!eventsList) return;

    eventsList.textContent = "Loading events...";

    const { data: events, error: eventsError } =
        await supabase
            .from("events")
            .select("*")
            .order("event_date", { ascending: true });

    if (eventsError) {
        console.error(eventsError);
        eventsList.textContent = "Unable to load events.";
        return;
    }

    const { data: registrations, error: registrationError } =
        await supabase
            .from("registrations")
.select("id, event_id")
.eq("student_id", user.id);

    if (registrationError) {
        console.error(registrationError);
        eventsList.textContent =
            "Unable to load registration details.";
        return;
    }


    eventsList.innerHTML = "";

    if (!events || events.length === 0) {
        eventsList.textContent = "No events available.";
        return;
    }

    events.forEach(event => {
        const card = document.createElement("div");
        card.className = "event-card";

        if (event.image_url) {
            const image = document.createElement("img");
            image.src = event.image_url;
            image.alt = event.title;
            image.className = "event-image";
            image.loading = "lazy";

            image.onerror = () => {
                image.style.display = "none";
            };

            card.appendChild(image);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "event-image-placeholder";
            placeholder.textContent = "CAMPUS EVENT";
            card.appendChild(placeholder);
        }

        const category = document.createElement("span");
        category.className = "event-category";
        category.textContent = event.category || "Campus Event";
        const title = document.createElement("h3");
        title.textContent = event.title;

        const description = document.createElement("p");
        description.className = "event-description";
        description.textContent = event.description;

        const date = document.createElement("p");
        date.className = "event-detail";

        const eventDate = new Date(event.event_date);

        date.textContent = "Date: " +
            eventDate.toLocaleString("en-PK", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit"
            });
        const venue = document.createElement("p");
        venue.className = "event-detail";
        venue.textContent = "Venue: " + event.venue;
    
const status = document.createElement("span");

const registration = registrations.find(
    item => String(item.event_id) === String(event.id)
);

if (registration) {
    status.className = "status-badge registered";
    status.textContent = "✓ Registered";

} else {
    status.className = "status-badge not-registered";
    status.textContent = "Not Registered";
}

let cancelBtn;

if (registration) {

    cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Cancel Registration";
    cancelBtn.className = "cancel-btn";

    cancelBtn.addEventListener("click", async () => {

        const confirmCancel = confirm(
            "Are you sure you want to cancel this registration?"
        );

        if (!confirmCancel) return;

        cancelBtn.disabled = true;

        const { error } = await supabase
            .from("registrations")
            .delete()
            .eq("id", registration.id)
            .eq("student_id", user.id);

        if (error) {
            alert(error.message);
            cancelBtn.disabled = false;
            return;
        }

        alert("Registration cancelled successfully!");

        loadMyEvents();
    });
}
card.append(
    category,
    title,
    description,
    date,
    venue,
    status
);

if (cancelBtn) {
    card.appendChild(cancelBtn);
}

        

        eventsList.appendChild(card);
    });
}
