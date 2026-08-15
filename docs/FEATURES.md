# 📋 Smart Expense Tracker - Features Documentation

## Table of Contents
1. [User Authentication](#user-authentication)
2. [Expense Management](#expense-management)
3. [Auto-Categorization](#auto-categorization)
4. [Budget Management](#budget-management)
5. [Investment Portfolio](#investment-portfolio)
6. [Analytics Dashboard](#analytics-dashboard)
7. [Bill Scanning](#bill-scanning)
8. [Email Notifications](#email-notifications)

---

## 🔐 User Authentication

### Registration
- **Secure Password Storage**: Passwords hashed using bcrypt
- **Email Validation**: Valid email format required
- **Minimum Requirements**: 6+ character passwords
- **Instant Login**: Automatic login after successful registration

### Login
- **JWT Tokens**: 7-day token expiration
- **Persistent Sessions**: LocalStorage token persistence
- **Secure Headers**: Bearer token authentication

### Security Features
- Password hashing with bcrypt (10 salt rounds)
- JWT tokens with expiration
- Protected API routes
- User-specific data isolation

---

## 💸 Expense Management

### Add Expense
- **Manual Entry**: Description and amount input
- **Auto-Categorization**: Intelligent category detection
- **Manual Override**: Optional category selection
- **Instant Updates**: Real-time UI updates

### View Expenses
- **Chronological List**: Latest expenses first
- **Category Tags**: Color-coded category badges
- **Amount Display**: Indian Rupee (₹) formatting
- **Month Filter**: Filter by specific months

### Delete Expense
- **One-Click Delete**: Simple trash icon action
- **Auto-Update**: Budgets automatically recalculated
- **Confirmation**: Toast notification on success

### Expense Details
Each expense includes:
- Description (e.g., "Pizza from Dominos")
- Amount (e.g., ₹500)
- Category (Food, Transport, Shopping, etc.)
- Date & Time stamp

---

## 🤖 Auto-Categorization

### How It Works
The system analyzes expense descriptions using keyword matching:

#### Food Category
**Keywords**: zomato, swiggy, domino, pizza, restaurant, food, breakfast, lunch, dinner, cafe, coffee, starbucks, mcdonald, kfc, burger

**Examples**:
- "Pizza from Dominos" → **Food**
- "Zomato order" → **Food**
- "Coffee at Starbucks" → **Food**

#### Transport Category
**Keywords**: uber, ola, taxi, cab, metro, bus, train, petrol, diesel, fuel, parking, rapido, auto

**Examples**:
- "Uber ride to office" → **Transport**
- "Metro card recharge" → **Transport**
- "Petrol pump" → **Transport**

#### Shopping Category
**Keywords**: amazon, flipkart, myntra, shopping, mall, store, purchase, buy, cloth, shoe, dress, shirt

**Examples**:
- "Amazon shopping" → **Shopping**
- "Myntra clothes" → **Shopping**
- "Mall shopping" → **Shopping**

#### Bills Category
**Keywords**: electricity, water, gas, bill, rent, internet, wifi, broadband, recharge, postpaid, prepaid, netflix, spotify, prime

**Examples**:
- "Netflix subscription" → **Bills**
- "Electricity bill" → **Bills**
- "Internet recharge" → **Bills**

#### Entertainment Category
**Keywords**: movie, cinema, theater, concert, game, entertainment, bookmyshow, netflix, hotstar, prime video

**Examples**:
- "Movie tickets" → **Entertainment**
- "Concert tickets" → **Entertainment**

#### Health Category
**Keywords**: doctor, hospital, medicine, pharmacy, medical, health, clinic, apollo, practo, lab test

**Examples**:
- "Doctor consultation" → **Health**
- "Pharmacy medicine" → **Health**

#### Education Category
**Keywords**: course, book, education, tuition, school, college, university, udemy, coursera, class

**Examples**:
- "Udemy course" → **Education**
- "College fees" → **Education**

#### Investment Category
**Keywords**: invest, stock, mutual fund, sip, insurance, policy, fd, fixed deposit

**Examples**:
- "SIP investment" → **Investment**
- "Mutual fund" → **Investment**

---

## 📊 Budget Management

### Create Budget
- **Category-Based**: Set limits per category
- **Auto-Calculation**: Current spending automatically calculated
- **Visual Progress**: Progress bars with percentage

### Budget Tracking
- **Real-Time Updates**: Spent amount updates on new expenses
- **Visual Indicators**:
  - ✅ Green: Under budget (<80%)
  - ⚠️ Orange: Warning (80-100%)
  - 🔴 Red: Over budget (>100%)

### Budget Alerts
- **Email Notifications**: Sent when budget exceeded
- **One-Time Alert**: Only triggers when crossing threshold
- **Detailed Info**: Shows limit, spent, and overage amount

### Budget Card Information
Each budget shows:
- Category name
- Current spent amount
- Budget limit
- Percentage used
- Remaining amount
- Status (On Track / Warning / Over Budget)

---

## 📈 Investment Portfolio

### Add Investment
- **Investment Details**:
  - Name (e.g., "HDFC Mutual Fund")
  - Type (Stocks, Mutual Funds, Crypto, Fixed Deposit, Bonds, Gold, Real Estate)
  - Invested Amount
  - Current Value

### Portfolio Metrics
- **Total Invested**: Sum of all investments
- **Current Value**: Total portfolio worth
- **Gain/Loss**: Absolute and percentage returns
- **Color Coding**:
  - Green: Profit
  - Red: Loss

### Investment Types
- Stocks
- Mutual Funds
- Cryptocurrency
- Fixed Deposits
- Bonds
- Gold
- Real Estate

### View Portfolio
- **Tabular View**: All investments in sortable table
- **Performance Metrics**: Individual gain/loss per investment
- **Delete Option**: Remove investments easily

---

## 📉 Analytics Dashboard

### Financial Overview Cards
- **Total Expenses**: Sum of all expenses
- **Portfolio Value**: Current investment worth
- **Total Investment**: Amount invested
- **Portfolio Gain**: Profit/loss on investments

### Expense by Category Chart
- **Pie Chart**: Visual breakdown by category
- **Color-Coded**: Each category has unique color
- **Hover Details**: Amount shown on hover
- **Legend**: Category names with colors

### Budget Status Widget
- **Progress Bars**: Visual budget tracking
- **Multiple Budgets**: All budgets shown simultaneously
- **Quick Glance**: See all budget statuses at once

### Monthly Spending Trends
- **Bar Chart**: Last 12 months visualization
- **X-Axis**: Months (Jan, Feb, Mar...)
- **Y-Axis**: Amount in thousands (₹10k, ₹8k...)
- **Hover Info**: Exact amount on hover
- **Recent Summary**: Cards showing last 4 months

### Recent Expenses Table
- **Latest 10 Expenses**: Newest first
- **Description**: Full expense description
- **Category Tag**: Color-coded category
- **Amount**: Formatted in rupees

### Month Filter
- **Dropdown Menu**: Last 12 months available
- **All Time Option**: View complete history
- **Dynamic Updates**: All widgets update on filter
- **Persistent**: Selection remembered during session

---

## 📱 Bill Scanning

### Upload Bill
- **Image Upload**: PNG, JPG, WEBP formats supported
- **Drag & Drop**: Easy file selection
- **Size Limit**: Up to 10MB

### OCR Processing
- **Automatic Extraction**:
  - Vendor name
  - Total amount
  - Date
  - Item descriptions
- **Smart Categorization**: Auto-categorize from extracted data

### Review & Submit
- **Editable Fields**: Modify extracted data if needed
- **Manual Override**: Change category before saving
- **Quick Add**: One-click to add expense

---

## 📧 Email Notifications

### Budget Warning Emails

#### Trigger Conditions
- Budget limit exceeded for the first time
- Sent only once per budget cycle
- Only when EMAIL_USER and EMAIL_PASS are configured

#### Email Content
- **Subject**: "⚠️ Budget Alert: {Category} Budget Exceeded!"
- **Greeting**: Personalized with user's name
- **Budget Details**:
  - Budget Limit: ₹X,XXX
  - Current Spent: ₹X,XXX
  - Over Budget: ₹X,XXX (in red)
- **Call to Action**: "View Dashboard" button
- **Professional Design**: HTML email with styling

#### Email Setup
1. Use Gmail account
2. Enable 2-Factor Authentication
3. Generate App Password
4. Add to backend .env file
5. Restart backend server

#### Example Email
```
Subject: ⚠️ Budget Alert: Food Budget Exceeded!

Hello Test User,

Your Food budget has been exceeded!

Budget Limit: ₹2,000
Current Spent: ₹5,500
Over Budget: ₹3,500

Consider reviewing your expenses in this category to stay 
within your financial goals.

[View Dashboard]

This is an automated message from Smart Expense Tracker
```

---

## 🎨 UI/UX Features

### Design System
- **Color Palette**:
  - Primary: #2B5A41 (Forest Green)
  - Accent: #C86A58 (Terracotta)
  - Background: #F7F8F6 (Light Gray)
  - Surface: #FFFFFF (White)

### Typography
- **Headings**: Work Sans (Light, 300-600 weight)
- **Body**: IBM Plex Sans (Regular, 400-600 weight)
- **Size Hierarchy**:
  - H1: 4xl - 6xl
  - H2: 2xl - 3xl
  - Body: base - lg

### Components
- **Cards**: Rounded corners (1rem), shadow on hover
- **Buttons**: Rounded (0.75rem), smooth transitions
- **Inputs**: Border radius (0.75rem), focus rings
- **Modals**: Glassmorphism backdrop, smooth animations

### Responsive Design
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

### Animations
- **Page Transitions**: Fade in/out with Framer Motion
- **Hover Effects**: Scale and shadow changes
- **Loading States**: Skeleton screens and spinners
- **Toast Notifications**: Slide in from top-right

---

## 📊 Data Visualization

### Charts Used
1. **Pie Chart**: Category breakdown
2. **Bar Chart**: Monthly trends
3. **Progress Bars**: Budget tracking
4. **Line Charts**: (Future: Expense trends)

### Chart Features
- **Interactive Tooltips**: Hover for details
- **Responsive**: Adapts to screen size
- **Color-Coded**: Consistent color scheme
- **Animated**: Smooth transitions

---

## 🔒 Security Features

### Authentication
- JWT tokens with 7-day expiration
- Secure HTTP-only recommended
- Password hashing (bcrypt, 10 rounds)

### Data Protection
- User-specific data isolation
- Protected API endpoints
- Input validation
- SQL injection prevention (NoSQL)

### Privacy
- No data sharing
- User data encrypted
- Secure password storage

---

## 🚀 Performance Optimizations

### Backend
- Query limits on all endpoints
- Indexed database fields
- Efficient aggregations
- Connection pooling

### Frontend
- Code splitting
- Lazy loading
- Memoization
- Debounced inputs

### Caching
- LocalStorage for tokens
- In-memory state management
- Optimistic UI updates

---

## 📱 Mobile Experience

### Touch Optimizations
- Large touch targets (min 44px)
- Swipe gestures
- Bottom navigation
- Pull to refresh

### Responsive Tables
- Horizontal scroll on mobile
- Stacked cards on small screens
- Collapsible details

### Mobile-First Design
- Touch-friendly buttons
- Optimized forms
- Quick actions
- Minimal scrolling

---

## 🌐 Browser Support

### Supported Browsers
- ✅ Chrome (latest 2 versions)
- ✅ Firefox (latest 2 versions)
- ✅ Safari (latest 2 versions)
- ✅ Edge (latest 2 versions)

### Progressive Enhancement
- Core features work everywhere
- Enhanced features for modern browsers
- Graceful degradation

---

## 📈 Future Enhancements

### Planned Features
- [ ] Export to PDF/Excel
- [ ] Recurring expenses
- [ ] Shared budgets (family)
- [ ] Bank integration
- [ ] Expense categories customization
- [ ] Multi-currency support
- [ ] Dark mode
- [ ] Mobile apps (iOS/Android)
- [ ] Data backup/restore
- [ ] Financial insights & recommendations

---

**Last Updated**: March 31, 2026
**Version**: 1.0.0
