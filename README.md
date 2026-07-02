# Library Management System

A full-stack web application for library management built with 
React (Vite) on the frontend and PHP/MySQL on the backend.

## Features

- **User Authentication** — registration with validation (email, 
phone, password strength, birthday) and bcrypt password hashing
- **Book Search** — live search-as-you-type (3+ characters) 
querying title and author across the catalog
- **Borrow System** — checks availability, sets borrowed status, 
auto-assigns a 2-week due date, requires active session
- **Book Requests** — users can request books not in the catalog; 
system auto-generates a placeholder ISBN and logs the request
- **Glassmorphism UI** — wood-texture background theme with 
glassmorphism search bar styling

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | PHP (mysqli), Sessions |
| Database | MySQL |
| Styling | Custom CSS |

## Project Structure
