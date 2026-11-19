
# Database Documentation

## Project
Campus Event Registration System

## Database
Supabase (PostgreSQL)

## 1. Events Table

Stores information about campus events.

| Column | Data Type |
|---|---|
| id | bigint |
| title | text |
| description | text |
| category | text |
| event_date | timestamp with time zone |
| venue | text |
| image_url | text |
| created_by | uuid |
| created_at | timestamp with time zone |
| capacity | integer |
| registration_deadline | timestamp with time zone |

## 2. Profiles Table

Stores student and administrator profile information.

| Column | Data Type |
|---|---|
| id | uuid |
| full_name | text |
| role | text |
| created_at | timestamp with time zone |

## 3. Registrations Table

Stores students' registrations for events.

| Column | Data Type |
|---|---|
| id | bigint |
| event_id | bigint |
| student_id | uuid |
| registered_at | timestamp with time zone |

## 4. Attendance Table

Stores attendance records for registered students.

| Column | Data Type |
|---|---|
| id | uuid |
| event_id | bigint |
| student_id | uuid |
| status | text |
| marked_by | uuid |
| marked_at | timestamp with time zone |


## 5. Database Relationships

- `events.id` is the primary key of the events table.
- `profiles.id` is the primary key of the profiles table.
- `registrations.id` is the primary key of the registrations table.
- `attendance.id` is the primary key of the attendance table.
- `registrations.event_id` references `events.id`.
- `registrations.student_id` references the student's profile.
- `attendance.event_id` references `events.id`.
- `attendance.student_id` references the student's profile.
- `attendance.marked_by` stores the ID of the administrator who marked attendance.


## 6. Database Features

- Event registration storage
- Student profile management
- Event capacity management
- Registration records
- Attendance tracking
- Timestamp records for registration and attendance

## 7. Database Technology

The project uses Supabase, which provides a PostgreSQL database and authentication services.
