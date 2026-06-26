# Snap the Scrap — Smart Plastic Recycling Platform

"Snap the Scrap" is a modern, eco-friendly web application where users can snap and upload photos of plastic scrap waste, connect with nearby recycling traders, schedule convenient collections, and earn Eco-Points.

## Project Structure
- **`/backend`**: Node.js & Express.js REST API with Microsoft SQL Server (MSSQL) connection.
- **`/frontend`**: React.js SPA powered by Vite and styled with Tailwind CSS.

---

## Prerequisite Setup

### 1. Database Setup (MSSQL)
1. Ensure **Microsoft SQL Server** (MSSQL) and SQL Server Management Studio (SSMS) are installed and running on your local machine.
2. Connect to your instance and create a database called `SnapTheScrap`:
   ```sql
   CREATE DATABASE SnapTheScrap;
   ```
3. Run the SQL initialization script located at `/backend/db_init.sql` to create tables (`Users`, `Traders`, `PlasticItems`, `Pickups`) and seed the 5 default traders:
   - John Doe (EcoCycle Solutions)
   - Sarah Jenkins (GreenEarth Traders)
   - Robert Chen (PolyRecycle Co.)
   - Elena Rostova (ScrapMaster Recycling)
   - Michael Green (PurePlanet Waste)

### 2. Backend Configuration
1. Go into the `/backend` folder.
2. Duplicate the `.env.example` file and rename it to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Configure the environment parameters to match your local SQL Server instance:
   - `DB_USER`: Your MSSQL database username (e.g. `sa`)
   - `DB_PASSWORD`: Your SQL database password
   - `DB_HOST`: Database server address (defaults to `localhost`)
   - `DB_PORT`: Database port (defaults to `1433`)
   - `DB_NAME`: Database name (defaults to `SnapTheScrap`)
   - `JWT_SECRET`: Any long secure secret key string (used to sign user login tokens)

---

## Installation & Execution

### 1. Run the Backend Server
```bash
cd backend
npm install
npm run dev
```
The backend server will launch at `http://localhost:5000`. It serves uploaded images statically from the `backend/uploads/` directory.

### 2. Run the Frontend Development Server
```bash
cd frontend
npm install
npm run dev
```
The frontend dev server will launch at `http://localhost:5173`.

---

## Core Flow Walkthrough

1. **User Sign Up / Login**: Register a new citizen account at `http://localhost:5173/register` and login.
2. **Snap & Upload**: Go to the **Snap It** page, drag-and-drop a plastic scrap photo (simulated local upload), set the plastic type, estimate its weight in kg, and click **Submit Snap**.
3. **Find Traders**: Go to **Find Traders** directory, filter the trader list by the plastic category you snapped, choose a trader, click **Book Pickup**, select your snapped item, specify a date, and confirm.
4. **Dashboard Stats**: Your dashboard automatically tracks total submissions, eco-points (earned upon completion), upcoming pickups, and snap history.
5. **Trader Portal**: Click **Trader Portal** in the navbar, select the trader you booked with using the switcher dropdown, view the pickup details (sender, address, phone), and click **Complete Collection**. Go back to your Profile or Dashboard to verify that your eco-points were updated successfully!

*Note: In the absence of a database connection, the application runs on a database-offline demo state saving and loading all transactions to/from the local browser's memory storage automatically.*
