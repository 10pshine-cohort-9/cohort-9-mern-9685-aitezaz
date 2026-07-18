# 10Pearls Shine Cohort 9 — MERN Assignment Guide

Welcome to the **Vibe Notes (Notes Management System)** development guide! This document explains the exact assignment requirements discovered from previous 10Pearls Shine internship cohorts and details step-by-step how to implement them.

---

## 📋 Assignment Requirements Overview

The assignment requires you to build a full-stack **MERN (MongoDB, Express, React, Node.js)** application that goes beyond a basic CRUD app to incorporate real-world production practices:

1. **User Authentication & Authorization**: Secure signup/login using JSON Web Tokens (JWT) stored in HTTP-only cookies, with password hashing via `bcrypt`.
2. **Notes CRUD**: Standard Create, Read, Update, and Delete operations for notes.
3. **Advanced Note Types**:
   - **Quick Notes**: Short text captures with built-in Web Speech API (Voice-to-Text).
   - **Smart Notes (AI-enabled)**: AI integration to generate summaries or respond to custom prompts based on note contents.
   - **Geo Notes**: Location-tagged notes using coordinate maps (Leaflet.js/OpenStreetMap).
4. **Security & Data Encryption**: End-to-end encryption of note contents in the database using the `crypto` module (e.g., `AES-256-CBC`).
5. **LAN File Sharing (Optional/Advanced)**: IP-based sharing of note media or files within a local area network.
6. **Logging**: Structured backend logging using `pino` logger.
7. **Unit Testing**:
   - Backend APIs: Tested via `Mocha` + `Chai`.
   - Frontend components: Tested via `Jest`.
8. **Code Quality**: Clean architecture suitable for evaluation by automated quality scanners like `SonarQube`.

---

## 🛠️ Module-by-Module Implementation Guide

### 1. Database Schema (`MongoDB + Mongoose`)
You need two primary collections: `User` and `Note`.

#### User Schema
- `name` (String, required)
- `email` (String, required, unique)
- `password` (String, required, select: false)

#### Note Schema
- `user` (Mongoose Schema ObjectId pointing to `User`, required)
- `title` (String, required)
- `content` (String, required) — *Stored as encrypted ciphertext!*
- `type` (String, enum: `['quick', 'smart', 'geo']`, default: `'quick'`)
- `tags` ([String])
- `isPinned` (Boolean, default: `false`)
- `location` (Object for Geo Notes):
  - `latitude` (Number)
  - `longitude` (Number)
  - `address` (String)
- `createdAt` / `updatedAt` (Timestamps)

---

### 2. Backend Security & Note Encryption (`AES-256-CBC`)
To ensure privacy, note contents must not be stored in plain text. Implement an encryption helper in your backend using Node's native `crypto` module:

```javascript
const crypto = require('crypto');
const algorithm = 'aes-256-cbc';
const key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex'); // 32 bytes
const iv = Buffer.from(process.env.ENCRYPTION_IV, 'hex');   // 16 bytes

function encrypt(text) {
  let cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

function decrypt(text) {
  let decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(text, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
```

*In your controllers:* Encrypt the content before saving it to MongoDB, and decrypt it before returning it to the React frontend.

---

### 3. Geolocation & Leaflet Maps
To implement **Geo Notes**:
1. On the frontend, import `react-leaflet` and `leaflet`.
2. Display an interactive map dashboard.
3. Allow users to click on the map to place a pin, resolving the coordinates (latitude/longitude) to a physical address using a reverse geocoding API (e.g., Nominatim OpenStreetMap API).
4. Save the coordinates and address along with the note.

---

### 4. Voice-to-Text (Quick Notes)
Utilize the Web Speech API's `SpeechRecognition` class directly in React. No external package is needed:

```javascript
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.lang = 'en-US';
  
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    // Append transcript to note content
  };
  recognition.start();
}
```

---

### 5. AI Smart Notes Integration
- Add a button "Summarize with AI" on the note detail page.
- Set up a backend route `/api/v1/notes/:id/summarize`.
- Use the Gemini API or OpenAI API to pass the note text with a prompt like `"Summarize the following note in 2-3 bullet points: [note content]"`.
- Return the generated summary to the frontend.

---

### 6. Logging with Pino
Install `pino` and `pino-pretty` (for readable development logs):

```javascript
const pino = require('pino');
const logger = pino({
  transport: {
    target: 'pino-pretty',
    options: { colorize: true }
  }
});
module.exports = logger;
```
Replace all standard `console.log` statements in the backend with `logger.info()`, `logger.error()`, etc., for professional telemetry.
