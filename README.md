# ExpenseLens

ExpenseLens is a full-stack expense tracker with analytics. It helps a user record income and expenses, set monthly budgets, and understand spending through charts. Built as a final-year MCA project at DSCE, Bengaluru.

## Features

- Secure sign-up and login (JWT authentication). Each user sees only their own data.
- Add income and expenses with category, note and date.
- Edit and delete income entries.
- Month-wise view: select a month to see that month's income, expenses and balance.
- Monthly budgets per category, with "Near limit" (80%) and "Over budget" (100%) warnings.
- Analytics dashboard: monthly spending chart and category-wise breakdown.
- Export all transactions to CSV.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Recharts |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (Mongoose, aggregation pipelines) |
| Auth | JSON Web Tokens (JWT) |

## Project Structure

```
expense-tracker/
  client/            React frontend (Vite)
  server/            Express API
  start-project.bat  Starts both client and server on Windows
```

## How to Run Locally

1. Install Node.js and create a free MongoDB Atlas cluster.
2. In `server/`, create a `.env` file:
   ```
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   ```
3. Start the backend:
   ```
   cd server
   npm install
   node src/index.js
   ```
4. Start the frontend in a second terminal:
   ```
   cd client
   npm install
   npm run dev
   ```
5. Open http://localhost:5173

Note: the API runs on port 5000. Add your IP address in MongoDB Atlas > Network Access if the database does not connect.

## Future Scope

- Recurring expenses
- Search and advanced filters
- Responsive mobile layout

## Author

Tanisha, MCA (2027), Dayananda Sagar College of Engineering, Bengaluru
