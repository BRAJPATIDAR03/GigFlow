# GigFlow - Freelance Marketplace

GigFlow is a full-stack MERN application connecting Freelancers with Clients.
It features secure authentication, real-time updates, and transactional hiring logic.

## 🚀 Features
- **User Authentication**: Secure Login/Register with HttpOnly Cookies and JWT.
- **Gig Management**: Post jobs, search gigs, and view details.
- **Bidding System**: Freelancers can bid on gigs.
- **Hiring Logic**: Atomic hiring transactions (MongoDB Sessions) ensuring data integrity.
- **Real-time Notifications**: Socket.io integration for instant hiring alerts.
- **Responsive Design**: Built with React & Tailwind CSS.

## 🛠 Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Context API.
- **Backend**: Node.js, Express.js, Socket.io.
- **Database**: MongoDB (Mongoose).

## 🏃‍♂️ How to Run

### 1. Prerequisites
- Node.js (v14 or higher)
- MongoDB Database

### 2. Installation

 Clone the repository (if applicable) or navigate to the project folder.

**Backend Setup:**
```bash
cd server
npm install
# Configure .env (see .env.example)
npm run dev
```

**Frontend Setup:**
```bash
cd client
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

## 📜 Environment Variables
Check `.env.example` for the required variables.

## 🧪 Testing the Bonus Features
1. **Transactions (Race Conditions):** The Hire button uses `session.startTransaction()`. If you try to hire two people for the same gig simultaneously (e.g. via API calls), the database will prevent it.
2. **Real-time Updates:** Open the app in two different browsers (one Client, one Freelancer). When the Client hires the Freelancer, the Freelancer will receive an instant "You have been hired!" Toast notification.

## License
MIT
