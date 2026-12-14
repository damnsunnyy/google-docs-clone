# DocsFlow

## Overview

DocsFlow is a full-stack collaborative document editor that allows multiple users to create, edit, and share documents in real time. Built using the MERN stack with Socket.IO, it provides instant synchronization, rich text editing, secure authentication, and document export functionality. The application is designed to deliver a seamless collaborative writing experience similar to modern cloud-based document editors.

---

## Features

### Authentication

- User registration and login
- JWT-based authentication
- Protected routes
- Secure session management

### Rich Text Editor

The editor is powered by TipTap and includes support for:

- Bold
- Italic
- Underline
- Headings
- Bullet lists
- Numbered lists
- Text alignment
- Hyperlinks
- Code blocks
- Tables
- Undo and Redo

### Real-Time Collaboration

- Live collaborative editing
- Instant document synchronization
- Shared editing rooms
- Socket.IO integration
- Multiple users editing simultaneously

### Document Management

- Create documents
- Rename documents
- Delete documents
- Search documents
- Recent documents
- Automatic document saving

### Document Sharing

- Share documents via email
- Read-only permission
- Edit permission
- Collaborator management

### Export Options

- Export as PDF
- Export as Microsoft Word (.docx)

### User Interface

- Responsive design
- Clean workspace
- Modern layout
- Built with Tailwind CSS and Ant Design

---

# Technology Stack

## Frontend

- React.js
- React Router DOM
- Axios
- Tailwind CSS
- Ant Design
- TipTap Editor
- Socket.IO Client

## Backend

- Node.js
- Express.js
- Socket.IO
- JWT Authentication
- REST APIs

## Database

- MongoDB Atlas
- Mongoose

## Deployment

- Frontend: Vercel
- Backend: Render or Railway
- Database: MongoDB Atlas

---

# Project Structure

```
docsflow/
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── sockets/
│   │   └── server.js
│   │
│   └── package.json
│
├── README.md
└── .gitignore
```

---

# Installation

## Clone the Repository

```bash
git clone https://github.com/your-username/docsflow.git

cd docsflow
```

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

The frontend runs at:

```
http://localhost:5173
```

## Backend Setup

```bash
cd backend

npm install

npm run dev
```

The backend runs at:

```
http://localhost:5000
```

---

# Environment Variables

Create a `.env` file inside the backend folder.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
```

---

# Required Packages

## Frontend

```bash
npm install react-router-dom axios
npm install socket.io-client
npm install @tiptap/react @tiptap/starter-kit
npm install antd
npm install tailwindcss
npm install jspdf html2canvas
npm install docx file-saver
```

## Backend

```bash
npm install express mongoose cors dotenv
npm install bcryptjs jsonwebtoken
npm install socket.io
npm install nodemon
```

---

# System Workflow

```
User
   │
   ▼
React Frontend
   │
   ▼
TipTap Editor
   │
   ▼
Socket.IO Client
   │
   ▼
Express + Socket.IO Server
   │
   ▼
MongoDB Atlas
```

---

# Export Functionality

### PDF Export

Libraries used:

- jsPDF
- html2canvas

### Word Export

Libraries used:

- docx
- file-saver

---

# Future Enhancements

- AI writing assistant
- Live cursor tracking
- Comment system
- Version history
- Offline editing
- Team workspaces
- Notifications
- Grammar and spell checking

---

# Screenshots

Add application screenshots here.

```
Dashboard

Document Editor

Sharing Interface

Recent Documents

Export Feature
```

---

# Deployment

## Frontend

Deploy using Vercel.

## Backend

Deploy using Render or Railway.

## Database

Use MongoDB Atlas.

---

# Learning Outcomes

This project demonstrates knowledge of:

- Full Stack Web Development
- REST API Development
- JWT Authentication
- Real-Time Communication with Socket.IO
- Rich Text Editing
- MongoDB Integration
- Responsive User Interface Design
- Cloud Deployment
- Scalable Project Architecture

---

# License

This project is developed for educational and portfolio purposes.

## Project scope and engineering notes

> **Project focus:** Collaborative rich-text document editor with live synchronization and document export.

Multi-user collaboration requires its configured server and persistence services. Static GitHub Pages alone cannot provide the complete backend workflow.

### Verification status

Build, automated tests, accessibility, responsive behaviour, deployment availability and Lighthouse metrics must be recorded from an actual run. No score or live availability is asserted until measured.
