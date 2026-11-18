import { createClient } from
"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";


const SUPABASE_URL = "https://dklfckwjamybcstlisdf.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRrbGZja3dqYW15YmNzdGxpc2RmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM3ODUwMTUsImV4cCI6MjEwOTM2MTAxNX0.zOf37FvRu2kBliOF5GXSXKydrzoVLtRRMM2cYD2Y8HA";

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

async function checkAdmin() {

    const { data: { user }, error } =
        await supabase.auth.getUser();

    if (error || !user) {
        window.location.href = "index.html";
        return false;
    }

    const { data: profile, error: profileError } =
        await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();
console.log("Logged in User ID:", user.id);
console.log("Profile:", profile);
console.log("Profile Error:", profileError);
    if (profileError || profile.role !== "admin") {
        alert("Access denied! Admin only.");
        window.location.href = "dashboard.html";
        return false;
    }

    return true;
}

// ADMIN DASHBOARD STATISTICS

async function loadAdminStats() {

    const totalEventsEl = document.getElementById("totalEvents");
    const totalRegistrationsEl = document.getElementById("totalRegistrations");
    const availableSeatsEl = document.getElementById("availableSeats");
    const activeEventsEl = document.getElementById("activeEvents");

    const { data: events, error: eventsError } = await supabase
        .from("events")
        .select("id, capacity, event_date");

    if (eventsError) {
        console.error("Events stats error:", eventsError.message);
        return;
    }

    const { data: counts, error: countsError } = await supabase
        .rpc("get_event_registration_counts");

    if (countsError) {
        console.error("Registration stats error:", countsError.message);
        return;
    }

    const registrationCounts = counts || [];

    const totalRegistrations = registrationCounts.reduce(
        (sum, item) => sum + Number(item.registered_count || 0),
        0
    );

    const totalAvailableSeats = (events || []).reduce((sum, event) => {

        const registration = registrationCounts.find(
            item => String(item.event_id) === String(event.id)
        );

        const registered = Number(registration?.registered_count || 0);

        return sum + Math.max(
            0,
            Number(event.capacity || 0) - registered
        );

    }, 0);

    const activeEvents = (events || []).filter(
        event => new Date(event.event_date).getTime() >= Date.now()
    ).length;

    totalEventsEl.textContent = events.length;
    totalRegistrationsEl.textContent = totalRegistrations;
    availableSeatsEl.textContent = totalAvailableSeats;
    activeEventsEl.textContent = activeEvents;
}


const eventForm = document.getElementById("eventForm");


eventForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const isAdmin = await checkAdmin();
    if (!isAdmin) return;

    const { data: { user }, error: userError } =
        await supabase.auth.getUser();

    if (userError || !user) {
        alert("Please login again.");
        return;
    }

    const deadlineInput =
        document.getElementById("registrationDeadline");

    const event = {
        title: document.getElementById("eventTitle").value,
        description: document.getElementById("eventDescription").value,
        category: document.getElementById("eventCategory").value,

        event_date: new Date(
            document.getElementById("eventDate").value
        ).toISOString(),

        venue: document.getElementById("eventVenue").value,

        capacity: Number(
            document.getElementById("eventCapacity").value
        ),

        image_url:
            document.getElementById("eventImage").value || null,

        created_by: user.id
    };

    if (deadlineInput && deadlineInput.value) {
        event.registration_deadline =
            new Date(deadlineInput.value).toISOString();
    }

    const { error } = await supabase
        .from("events")
        .insert([event]);

    if (error) {
        alert(error.message);
    } else {
        alert("Event added successfully!");
        eventForm.reset();
        await loadAdminEvents();
        await loadAttendanceEvents();
    }
});


document.getElementById("logoutBtn")
    .addEventListener("click", async () => {

        await supabase.auth.signOut();
        window.location.href = "index.html";
    });
checkAdmin();
async function addRemainingEvents() {
  const events = [
    {
      title: "AI Internship & Career Workshop",
      description:
        "Explore Artificial Intelligence, learn about AI career opportunities, internship programs, and essential AI skills.",
      category: "Technology",
      event_date: "2026-11-29T11:00:00",
      venue: "University Campus",
      capacity:50
    },
    {
      title: "Inter-University Debate Competition",
      description:
        "Share your opinions, improve public speaking skills, and compete with talented students in an exciting debate.",
      category: "Competition",
      event_date: "2026-12-03T10:00:00",
      venue: "University Campus",
      capacity:50
    },
    {
      title: "Campus DJ Night",
      description:
        "Enjoy an exciting evening filled with music, entertainment, lights, and unforgettable campus memories.",
      category: "Entertainment",
      event_date: "2026-12-07T17:00:00",
      venue: "University Campus",
      capacity:50
    },
    {
      title: "Sweet Treats Bake Sale",
      description:
        "Visit our campus bake sale featuring delicious homemade cakes, cupcakes, cookies, and brownies.",
      category: "Food",
      event_date: "2026-12-11T11:00:00",
      venue: "University Campus",
      capacity:50
    },
    {
      title: "Creative Canvas Art Competition",
      description:
        "Show your creativity through painting, sketching, and artistic expression. Showcase your artwork.",
      category: "Competition",
      event_date: "2026-12-15T10:00:00",
      venue: "University Campus",
      capacity: 50
    }
  ];

  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError || !user) {
    alert("Please login first!");
    return;
  }

  const { data, error } = await supabase
    .from("events")
    .insert(
      events.map(event => ({
        ...event,
        created_by: user.id
      }))
    )
    .select();

  if (error) {
    console.error(error);
    alert("Error: " + error.message);
    return;
  }

  alert(data.length + " events added successfully!");
  await loadAdminEvents();
}document
  .getElementById("addFiveEvents")
  ?.addEventListener("click", addRemainingEvents);

async function loadAdminEvents() {

    const isAdmin = await checkAdmin();

    if (!isAdmin) return;

    const list = document.getElementById("adminEventsList");

    const { data: events, error } = await supabase
        .from("events")
        .select("*")
        .order("event_date", { ascending: true });

    if (error) {
        list.textContent = "Error loading events: " + error.message;
        return;
    }

    await loadAdminStats();
    list.innerHTML = "";

    if (!events || events.length === 0) {
        list.textContent = "No events available.";
        return;
    }

    events.forEach(event => {

        const card = document.createElement("div");
        card.className = "event-card";

        const title = document.createElement("h3");
        title.textContent = event.title;

        const description = document.createElement("p");
        description.textContent = event.description;

        const date = document.createElement("p");
        date.textContent = "Date: " +
            new Date(event.event_date).toLocaleString();

        const venue = document.createElement("p");
        venue.textContent = "Venue: " + event.venue;

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit Event";

        editBtn.addEventListener("click", () => {
            editEvent(event);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete Event";

        deleteBtn.addEventListener("click", () => {
            deleteEvent(event.id);
        });

        card.append(title, description, date, venue, editBtn, deleteBtn);
        list.appendChild(card);
    });
}


async function editEvent(event) {

    const title = prompt("Enter event title:", event.title);
    if (title === null) return;

    const description = prompt(
        "Enter event description:", event.description
    );
    if (description === null) return;

    const category = prompt("Enter category:", event.category);
    if (category === null) return;

    const venue = prompt("Enter venue:", event.venue);
    if (venue === null) return;
const capacity = prompt(
    "Enter maximum seats:",
    event.capacity || 50
);

if (capacity === null) return;

if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1) {
    alert("Please enter a valid capacity.");
    return;
}
    const imageUrl = prompt(
        "Enter image URL:", event.image_url || ""
    );
    if (imageUrl === null) return;

    const dateValue = prompt(
        "Enter date and time (YYYY-MM-DDTHH:mm):",
        new Date(event.event_date).toISOString().slice(0, 16)
    );
    if (dateValue === null) return;

    const newDate = new Date(dateValue);

    if (isNaN(newDate.getTime())) {
        alert("Please enter a valid date and time.");
        return;
    }

    const { error } = await supabase
        .from("events")
            .update({
    title,
    description,
    category,
    venue,
    capacity: Number(capacity),
    image_url: imageUrl || null,
    event_date: newDate.toISOString()
})
        .eq("id", event.id);

    if (error) {
        alert("Update failed: " + error.message);
    } else {
        alert("Event updated successfully!");
        loadAdminEvents();
    }
}




async function deleteEvent(eventId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", eventId);

    if (error) {
        alert("Delete failed: " + error.message);
    } else {
        alert("Event deleted successfully!");
        loadAdminEvents();
    }
}

loadAdminEvents();

// ===============================
// STUDENT ATTENDANCE MANAGEMENT
// ===============================

const attendanceEvent = document.getElementById("attendanceEvent");
const loadAttendanceBtn = document.getElementById("loadAttendanceBtn");
const attendanceList = document.getElementById("attendanceList");

// Load events in dropdown
async function loadAttendanceEvents() {

    const isAdmin = await checkAdmin();
    if (!isAdmin) return;

    const { data: events, error } = await supabase
        .from("events")
        .select("id, title")
        .order("event_date", { ascending: true });

    if (error) {
        console.error("Attendance events error:", error.message);
        attendanceList.textContent = error.message;
        return;
    }

    attendanceEvent.innerHTML =
        '<option value="">Select an Event</option>';

    events.forEach(event => {

        const option = document.createElement("option");

        option.value = event.id;
        option.textContent = event.title;

        attendanceEvent.appendChild(option);
    });
}


// Load registered students
async function loadAttendanceStudents() {

    const eventId = attendanceEvent.value;

    if (!eventId) {
        alert("Please select an event first.");
        return;
    }

    attendanceList.textContent = "Loading students...";

    const { data: registrations, error } = await supabase
        .from("registrations")
        .select("student_id")
        .eq("event_id", eventId);

    if (error) {
        attendanceList.textContent =
            "Error loading students: " + error.message;
        return;
    }

    if (!registrations || registrations.length === 0) {
        attendanceList.textContent =
            "No students registered for this event.";
        return;
    }
// Fetch student names from profiles table
const studentIds = registrations.map(
    registration => registration.student_id
);

const { data: profiles, error: profilesError } =
    await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", studentIds);

if (profilesError) {
    attendanceList.textContent =
        "Error loading student names: " + profilesError.message;
    return;
}
    const { data: attendance, error: attendanceError } =
        await supabase
            .from("attendance")
            .select("student_id, status")
            .eq("event_id", eventId);

    if (attendanceError) {
        attendanceList.textContent =
            "Attendance error: " + attendanceError.message;
        return;
    }

    attendanceList.innerHTML = "";

    registrations.forEach(registration => {

        const studentId = registration.student_id;

        const existingRecord = attendance.find(
            item => item.student_id === studentId
        );

        const currentStatus =
            existingRecord?.status || "not marked";

        const studentCard = document.createElement("div");
        studentCard.className = "attendance-card";

        const studentProfile = profiles.find(
    profile => profile.id === studentId
);

const studentText = document.createElement("p");

studentText.textContent =
    "Student Name: " +
    (studentProfile?.full_name || "Name not available");

        const statusText = document.createElement("p");
        statusText.textContent =
            "Attendance: " + currentStatus.toUpperCase();

        const presentBtn = document.createElement("button");
        presentBtn.textContent = "Present";

        presentBtn.addEventListener("click", () => {
            markAttendance(eventId, studentId, "present");
        });

        const absentBtn = document.createElement("button");
        absentBtn.textContent = "Absent";

        absentBtn.addEventListener("click", () => {
            markAttendance(eventId, studentId, "absent");
        });

        studentCard.append(
            studentText,
            statusText,
            presentBtn,
            absentBtn
        );

        attendanceList.appendChild(studentCard);
    });
}


// Save attendance in Supabase
async function markAttendance(eventId, studentId, status) {

    const { data: { user }, error: userError } =
        await supabase.auth.getUser();

    if (userError || !user) {
        alert("Please login again.");
        return;
    }

    const { error } = await supabase
        .from("attendance")
        .upsert({
            event_id: eventId,
            student_id: studentId,
            status: status,
            marked_by: user.id,
            marked_at: new Date().toISOString()
        }, {
            onConflict: "event_id,student_id"
        });

    if (error) {
        alert("Attendance error: " + error.message);
        return;
    }

    alert("Attendance marked as " + status.toUpperCase());

    loadAttendanceStudents();
}


// Button click
loadAttendanceBtn.addEventListener(
    "click",
    loadAttendanceStudents
);


// Load event dropdown when admin page opens
loadAttendanceEvents();
