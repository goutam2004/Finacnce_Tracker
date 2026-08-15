# 💰 Smart Expense Tracker

<div align="center">

![Smart Expense Tracker](https://img.shields.io/badge/Status-Production%20Ready)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

**A modern personal finance management application that enables users to manage expenses, wallets, budgets, income, investments, and track real-time account balances through a clean and intuitive interface.**

[Live Demo](https://rupee-expense-log.preview.emergentagent.com) • [Report Bug](https://github.com/yourusername/expense-tracker/issues) • [Request Feature](https://github.com/yourusername/expense-tracker/issues)

</div>

---

## 📸 Screenshots

### Dashboard
![Dashboard](https://github.com/goutam2004/Smart-Expense-Tracker-Application/blob/main/images/Dashboard.png)
*Financial overview with expense analytics, category breakdown, and monthly trends*

### Expense Management
![Expenses](https://github.com/goutam2004/Smart-Expense-Tracker-Application/blob/main/images/Expenses.png)
*Track expenses with intelligent auto-categorization and month-wise filtering*

### Investment Portfolio
![Portfolio](https://github.com/goutam2004/Smart-Expense-Tracker-Application/blob/main/images/portfolio.png)
*Monitor your investments and track portfolio performance*

### Budget Alerts
![Budgets](https://github.com/goutam2004/Smart-Expense-Tracker-Application/blob/main/images/Budgets.png)
*Set budget limits and receive email warnings when exceeded*

---

## ✨ Features

### 🎯 Core Features

- 🔐 Secure JWT Authentication
- 💸 Expense Management (Add, Edit, Delete, Search & Filter)
- 🤖 AI Expense Auto-Categorization
- 🏦 Multi-Wallet Management (Bank, Cash, UPI & Credit Card)
- 💰 Income Management with Automatic Wallet Balance Updates
- 🔁 Recurring Income Support
- 📊 Budget Planning & Progress Tracking
- 📈 Investment Portfolio Tracking
- 📅 Monthly Expense & Income Analytics
- 📧 Budget Alert Email Notifications
- 📱 Receipt & Bill Scanning
- 📉 Interactive Financial Dashboard

### 🎨 UI/UX Features
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Earthy Color Theme** - Professional green (#2B5A41) and terracotta (#C86A58) palette
- **Smooth Animations** - Framer Motion powered transitions
- **Modern Components** - Built with Shadcn UI and Tailwind CSS
- **Glass-morphism Effects** - Beautiful frosted glass design elements

### 💡 Smart Features
- **Auto-Categorization**: Recognizes keywords like "Zomato", "Uber", "Netflix" and categorizes automatically
- **Budget Warnings**: Email notifications when you exceed category budgets
- **Monthly Trends**: Visual bar charts showing spending patterns over time
- **Currency Support**: Indian Rupees (₹) formatting throughout the app

### 🏦 Finance Module

- Create and manage multiple wallets
- Support for Bank, Cash, UPI, and Credit Card wallets
- Record salary, business income, cashback, bonuses, and gifts
- Automatic wallet balance updates after every income
- Default wallet support
- Recurring monthly income configuration
- Wallet summary dashboard
- Income history management

---

## 🚀 Tech Stack

### Frontend
- **React 18** - UI library
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn UI** - High-quality React components
- **Recharts** - Data visualization library
- **Framer Motion** - Animation library
- **Axios** - HTTP client
- **Sonner** - Toast notifications
- **Phosphor Icons** - Icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **Nodemailer** - Email service
- **Multer** - File upload handling

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn** package manager
- **Git**

---

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone https://github.com/goutam2004/Smart-Expense-Tracker_Application.git
cd smart-expense-tracker
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
yarn install

# Create .env file
cat > .env << EOF
MONGO_URL="mongodb://localhost:27017"
DB_NAME="expense_tracker"
CORS_ORIGINS="*"
JWT_SECRET_KEY="your-super-secret-jwt-key-min-32-characters-long"

# Optional: Email configuration for budget warnings
# EMAIL_USER=your-email@gmail.com
# EMAIL_PASS=your-gmail-app-password
EOF

# Start MongoDB (if not running)
mongod --fork --logpath /var/log/mongodb.log --dbpath /data/db

# Start backend server
npm start
```

Backend will run on **http://localhost:8001**

### 3. Frontend Setup
```bash
cd ../frontend

# Install dependencies
yarn install

# Create .env file
cat > .env << EOF
REACT_APP_BACKEND_URL=http://localhost:8001
EOF

# Start frontend development server
npm start
```

Frontend will run on **http://localhost:3000**

---

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `MONGO_URL` | MongoDB connection string | Yes | `mongodb://localhost:27017` |
| `DB_NAME` | Database name | Yes | `expense_tracker` |
| `JWT_SECRET_KEY` | Secret key for JWT tokens | Yes | - |
| `CORS_ORIGINS` | Allowed CORS origins | No | `*` |
| `EMAIL_USER` | Gmail address for notifications | No | - |
| `EMAIL_PASS` | Gmail app password | No | - |

#### Frontend (.env)
| Variable | Description | Required |
|----------|-------------|----------|
| `REACT_APP_BACKEND_URL` | Backend API URL | Yes |

### Email Setup (Optional)
To enable budget warning emails:

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Copy the generated 16-character password
3. **Update .env** with your Gmail and app password
4. **Restart backend** server

---

## 📖 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Expense Endpoints

#### Add Expense
```http
POST /api/expenses
Authorization: Bearer <token>
Content-Type: application/json

{
  "description": "Pizza from Dominos",
  "amount": 500,
  "category": "Food"  // Optional - will auto-categorize if not provided
}
```

#### Get All Expenses
```http
GET /api/expenses
Authorization: Bearer <token>
```

#### Get Expenses by Category
```http
GET /api/expenses?category=Food
Authorization: Bearer <token>
```

#### Delete Expense
```http
DELETE /api/expenses/:expense_id
Authorization: Bearer <token>
```

#### Scan Bill
```http
POST /api/expenses/scan
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <image-file>
```

### Budget Endpoints

#### Create Budget
```http
POST /api/budgets
Authorization: Bearer <token>
Content-Type: application/json

{
  "category": "Food",
  "limit": 5000
}
```

#### Get All Budgets
```http
GET /api/budgets
Authorization: Bearer <token>
```

### Investment Endpoints

#### Add Investment
```http
POST /api/investments
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "HDFC Mutual Fund",
  "type": "Mutual Funds",
  "amount": 10000,
  "current_value": 12000
}
```

#### Get All Investments
```http
GET /api/investments
Authorization: Bearer <token>
```

#### Delete Investment
```http
DELETE /api/investments/:investment_id
Authorization: Bearer <token>
```

### Analytics Endpoints

#### Get Dashboard Analytics
```http
GET /api/analytics
Authorization: Bearer <token>
```

#### Get Analytics for Specific Month
```http
GET /api/analytics?month=3&year=2026
Authorization: Bearer <token>
```

#### Get Monthly Summary
```http
GET /api/analytics/monthly
Authorization: Bearer <token>
```
### Finance Endpoints

#### Create Wallet

```http
POST /api/wallets
Authorization: Bearer <token>
```

#### Get Wallets

```http
GET /api/wallets
Authorization: Bearer <token>
```

#### Update Wallet

```http
PUT /api/wallets/:wallet_id
Authorization: Bearer <token>
```

#### Delete Wallet

```http
DELETE /api/wallets/:wallet_id
Authorization: Bearer <token>
```

#### Add Income

```http
POST /api/income
Authorization: Bearer <token>

{
  "wallet_id":"wallet_id",
  "source":"Salary",
  "amount":45000,
  "description":"June Salary",
  "date":"2026-07-01",
  "isRecurring":true
}
```

#### Get Income

```http
GET /api/income
Authorization: Bearer <token>
```

---

## 🎯 Auto-Categorization Rules

The smart categorization system recognizes these keywords:

| Category | Keywords |
|----------|----------|
| **Food** | zomato, swiggy, domino, pizza, restaurant, food, cafe, coffee, starbucks, mcdonald, kfc, burger |
| **Transport** | uber, ola, taxi, cab, metro, bus, train, petrol, diesel, fuel, parking |
| **Shopping** | amazon, flipkart, myntra, shopping, mall, store, cloth, shoe |
| **Bills** | electricity, water, gas, bill, rent, internet, wifi, netflix, spotify, prime |
| **Entertainment** | movie, cinema, theater, concert, game, bookmyshow |
| **Health** | doctor, hospital, medicine, pharmacy, medical, apollo, practo |
| **Education** | course, book, education, tuition, school, college, udemy |
| **Investment** | invest, stock, mutual fund, sip, insurance, policy, fd |

---

## 📁 Project Structure

```
smart-expense-tracker/
├── backend/
│   ├── node_modules/
│   ├── server.js              # Express server with all routes
│   ├── package.json
│   └── .env
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── ui/               # Shadcn UI components
│   │   ├── pages/
│   │   │   ├── Auth.js           # Login & registration page
│   │   │   ├── Dashboard.js      # Financial overview dashboard
│   │   │   ├── Expenses.js       # Expense tracking & management
│   │   │   ├── Finance.js        # Wallet & income management
│   │   │   ├── Portfolio.js      # Investment portfolio tracking
│   │   │   ├── Budgets.js        # Budget planning & monitoring
│   │   │   ├── Profile.js        # User profile & account settings
│   │   │   └── ForgotPassword.js # Password recovery
│   │   ├── App.js                # Main app component
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env
└── README.md
```
---

## 🌟 Highlights

- Multi-Wallet Personal Finance Management
- Automatic Wallet Balance Synchronization
- AI-Powered Expense Categorization
- Budget Tracking with Email Notifications
- Investment Portfolio Management
- Income & Recurring Income Tracking
- Responsive UI with Tailwind CSS
- Secure JWT Authentication
- RESTful API Architecture

## 🧪 Testing

### Test User Account
For quick testing, use these credentials:
- **Email**: `testuser@example.com`
- **Password**: `test123`

### Manual Testing Checklist

- [ ] User Registration & Login
- [ ] Add/Edit/Delete Expense
- [ ] AI Expense Categorization
- [ ] Create Budget & Budget Alerts
- [ ] Add Investment
- [ ] Create Wallet
- [ ] Add Income
- [ ] Automatic Wallet Balance Update
- [ ] View Income History
- [ ] Filter Expenses by Month
- [ ] Receipt Scanning
- [ ] Dashboard Analytics

---

## 🚢 Deployment

### Production Build

#### Backend
```bash
cd backend
NODE_ENV=production node server.js
```

#### Frontend
```bash
cd frontend
yarn build
# Serve the build folder with your preferred web server
```

### Environment Variables for Production
- Update `MONGO_URL` to your production MongoDB connection string
- Set `JWT_SECRET_KEY` to a strong random value
- Update `CORS_ORIGINS` to your frontend domain
- Configure `EMAIL_USER` and `EMAIL_PASS` for notifications

### Deployment Platforms
- **Backend**: Heroku, Railway, Render, AWS EC2, DigitalOcean
- **Frontend**: Vercel, Netlify, AWS S3 + CloudFront
- **Database**: MongoDB Atlas, AWS DocumentDB

---

## 🚀 Upcoming Features

- 🔄 Wallet-to-Wallet Money Transfer
- 📜 Complete Transaction History
- 🤝 Money Lent & Borrowed Tracking
- 💳 Liability Management
- 📈 Real-Time Investment Price Updates
- 💹 Net Worth Dashboard
- ⏰ Automatic Recurring Income Processing
- 📤 Export Reports (PDF & Excel)

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Goutam Dawar** - *Initial work* - [goutam2004](https://github.com/goutam2004)

---

## 🙏 Acknowledgments

- [Shadcn UI](https://ui.shadcn.com/) for beautiful React components
- [Recharts](https://recharts.org/) for amazing charts
- [Phosphor Icons](https://phosphoricons.com/) for icon library
- [Tailwind CSS](https://tailwindcss.com/) for styling utilities

---

## 📧 Support

For support, email goutamdawar68@gmail.com or open an issue on GitHub.

---

<div align="center">

**Made with ❤️ by [Goutam]**

[⬆ Back to Top](#-smart-expense-tracker)

</div>
