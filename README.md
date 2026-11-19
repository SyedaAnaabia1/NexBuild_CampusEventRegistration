# Campus Event Registration System

A web-based Campus Event Registration System developed as an assigned project during the NexBuild internship programme.

The system helps students explore campus events and register online, while organizers can manage events and monitor registrations and attendance.

# Live Website

https://campusevent-website.netlify.app/

## Features

# Student Features
- Student signup and login
- Browse available campus events
- Search events and filter by category
- Register for events
- Prevent duplicate registrations
- View registered events on the student dashboard
- Cancel event registrations

# Admin / Organizer Features
- Protected admin dashboard
- Add, edit and delete events
- Set event capacity
- View registration information
- Manage student attendance
- Mark students as Present or Absent
- View attendance counts

# Technologies Used

- HTML5
- CSS3
- JavaScript
- Supabase (Authentication and Database)
- GitHub (Source Code Management)
- Netlify (Deployment)

# Database

The project uses Supabase as its backend database.

Main database tables:

- `events` – Stores event information and capacity.
- `profiles` – Stores user profile information and roles.
- `registrations` – Stores student event registrations.
- `attendance` – Stores student attendance records.

The system uses Supabase Row Level Security (RLS) policies to control database access.

# Project Setup

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Configure your Supabase project URL and anon public key in the JavaScript files where the Supabase client is initialized.
4. Ensure the required database tables, policies and database functions are configured in Supabase.
5. Open `index.html` using Live Server or another local web server.

**Important:** Never add Supabase secret keys or service role keys to frontend code or commit them to GitHub.

# Testing

The following features have been tested:

- Event capacity restrictions
- Duplicate registration prevention
- Student and admin authorization
- Event registration and cancellation
- Attendance marking (Present and Absent)
- Attendance data persistence after page refresh

Screenshots and further testing evidence can be included with the project submission.

# Deployment

The application is deployed using Netlify.

Source code is maintained in GitHub, and the deployed website can be accessed through the live link above.

# Project Purpose

This project was developed to practise frontend development, backend integration, database management, authentication, authorization, and deployment as part of the NexBuild internship programme.

