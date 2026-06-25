# ✈️ SkyBooker - Modern Flight Booking Platform with Admin Dashboard

SkyBooker is a full-stack flight booking platform built using the MERN stack. It provides a modern user experience for searching and booking flights while offering a powerful role-based admin panel for managing flights, bookings, users, analytics, and business operations.

---

# 🚀 Features

## Customer Features

### 🔍 Flight Search

* Search flights by origin, destination, and travel date
* Real-time flight listing
* Advanced filtering and sorting
* Flight detail pages

### ✈️ Flight Booking

* Book available flights instantly
* Seat availability tracking
* Booking confirmation workflow
* Booking status management

### 👤 User Authentication

* User registration
* Secure login/logout
* JWT authentication
* Protected routes

### 📋 My Bookings

* View all bookings
* Booking history
* Booking details
* Cancel bookings

### 🎨 Modern UI

* Responsive design
* Glassmorphism effects
* Animated components
* Particle backgrounds
* Smooth page transitions

---

# 🛡️ Admin Panel Features

| Feature               | Description                                           |
| --------------------- | ----------------------------------------------------- |
| 🔐 Secure Login       | Role-based authentication (admin/super_admin)         |
| 📊 Dashboard          | Real-time stats: users, flights, bookings, revenue    |
| 📈 Analytics          | 7-day bookings & revenue charts                       |
| 🥧 Pie Charts         | Flight class distribution visualization               |
| 🏆 Top Lists          | Top destinations & top airlines                       |
| ✈️ Flight CRUD        | Create, edit, delete and manage flights               |
| 🎛️ Status Control    | Quick inline flight status updates                    |
| 📋 Booking Management | View bookings, update statuses                        |
| 👥 User Management    | Manage users, roles and account status                |
| 🔍 Search & Filter    | Advanced filtering across all tables                  |
| 📄 Pagination         | Efficient large dataset handling                      |
| 🎨 Modal Forms        | Animated modal-based forms                            |
| 📱 Responsive Sidebar | Collapsible admin navigation                          |
| ⚡ Live Updates        | Refresh dashboard data anytime                        |
| 🛡️ Role Hierarchy    | Super Admin can manage Admins                         |
| 🎭 Smart Permissions  | Prevent self-deletion & restore seats on cancellation |

---

# 🏗️ Tech Stack

## Frontend

* React.js
* React Router
* Axios
* Framer Motion
* React Icons
* React Hot Toast
* Chart.js
* CSS3

## Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT Authentication
* Express Validator
* Bcrypt

## Payment Gaterway
* Razorpay

---

# 🔑 User Roles

## 👤 User

* Search flights
* Book flights
* View bookings
* Manage profile

## 👨‍💼 Admin

* Access admin dashboard
* Manage flights
* Manage bookings
* View analytics

## 🛡️ Super Admin

* All admin permissions
* Manage admins
* Manage user roles
* Full platform control

---

# 🔐 Demo Admin Credentials

## Super Admin

Email:

```text
admin@skybooker.com
```

Password:

```text
admin123
```

---

## Admin

Email:

```text
manager@skybooker.com
```

Password:

```text
manager123
```

---

# ⚙️ Installation


## Backend Setup

```bash
cd backend
npm install
```

Create `.env`

```env
PORT=5007
MONGODB_URI=your_mongodb_connection
JWT_SECRET=your_secret_key
```

Run server:

```bash
npm run dev
```
The backend server starts on **http://localhost:5007**

---

## Frontend Setup

```bash
cd frontend
npm install
npm start
```
The frontend starts on **http://localhost:3000**


---

# 🌱 Seed Database

## Seed Flights

```bash
node seed/seedFlights.js
```

## Seed Admin Accounts

```bash
node seed/seedAdmin.js
```

---

# 📊 Admin Dashboard Analytics

The dashboard provides:

* Total Users
* Total Flights
* Total Bookings
* Total Revenue
* Booking Trends
* Revenue Trends
* Top Airlines
* Top Destinations

---

# 📄 License

This project is for educational and portfolio purposes.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

# Built with ❤️ by Vijay Patel

<p align="center">
  <strong>⭐ Star this repo if you found it helpful!</strong>
</p>

SkyBooker combines a premium booking experience with enterprise-level administration tools, providing a complete airline booking management ecosystem.
