# Wedding Guest Manager (QR RSVP)

A Node.js + Express RSVP system for wedding invitations using QR tokens.

## Features
- Add guests (admin)
- Dynamic QR generation: /qr/:token.png
- Guest confirmation page (accept/decline)
- Admin dashboard with manual confirmation
- MySQL database storage

## Tech Stack
Node.js, Express, EJS, MySQL (mysql2), dotenv, QRCode

## Setup
1) Install dependencies
```bash
##
npm install
2)Create .env based on .env.example

3)Create the database/table (see data/guests.sql)

4)Run

npm start

Access:
/admin?key=YOUR_ADMIN_KEY


---

## Étape 4 — Initialiser Git dans ton projet (VS Code Terminal)
### 4A) Ouvre le terminal dans VS Code
Menu **Terminal → New Terminal**  
Assure-toi que tu es bien dans le dossier du projet (tu dois voir ton chemin vers `wedding-guest-manager`).

### 4B) Tape ces commandes (une par une)
```bash
git init
git add .
git commit -m "Initial commit"