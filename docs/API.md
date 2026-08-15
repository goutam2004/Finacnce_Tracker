# 🔌 API Documentation

Base URL: `http://localhost:8001/api`
Production URL: `https://your-domain.com/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 📚 Table of Contents

1. [Authentication](#authentication-endpoints)
2. [Expenses](#expense-endpoints)
3. [Budgets](#budget-endpoints)
4. [Investments](#investment-endpoints)
5. [Analytics](#analytics-endpoints)
6. [Error Handling](#error-handling)

---

## Authentication Endpoints

### Register User

Creates a new user account.

**Endpoint**: `POST /api/auth/register`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "John Doe"
}
```

**Response** (201 Created):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "abc123xyz",
    "email": "user@example.com",
    "name": "John Doe",
    "created_at": "2026-03-31T10:30:00.000Z"
  }
}
```

**Error Responses**:
- `400 Bad Request`: Email already registered
- `500 Internal Server Error`: Registration failed

---

### Login

Authenticates an existing user.

**Endpoint**: `POST /api/auth/login`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response** (200 OK):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "abc123xyz",
    "email": "user@example.com",
    "name": "John Doe",
    "created_at": "2026-03-31T10:30:00.000Z"
  }
}
```

**Error Responses**:
- `401 Unauthorized`: Incorrect email or password
- `500 Internal Server Error`: Login failed

---

### Get Current User

Retrieves the authenticated user's information.

**Endpoint**: `GET /api/auth/me`

**Headers**: `Authorization: Bearer <token>`

**Response** (200 OK):
```json
{
  "id": "abc123xyz",
  "email": "user@example.com",
  "name": "John Doe",
  "created_at": "2026-03-31T10:30:00.000Z"
}
```

**Error Responses**:
- `401 Unauthorized`: Invalid or expired token

---

## Expense Endpoints

### Create Expense

Adds a new expense with optional auto-categorization.

**Endpoint**: `POST /api/expenses`

**Headers**: `Authorization: Bearer <token>`

**Request Body**:
```json
{
  "description": "Pizza from Dominos",
  "amount": 500,
  "category": "Food"  // Optional - will auto-categorize if omitted
}
```

**Response** (200 OK):
```json
{
  "id": "exp123abc",
  "user_id": "abc123xyz",
  "description": "Pizza from Dominos",
  "amount": 500,
  "category": "Food",
  "date": "2026-03-31T12:45:00.000Z"
}
```

**Auto-Categorization**:
If `category` is not provided, the system will automatically categorize based on keywords in the description.

**Error Responses**:
- `401 Unauthorized`: Invalid token
- `500 Internal Server Error`: Failed to create expense

---

### Get All Expenses

Retrieves all expenses for the authenticated user.

**Endpoint**: `GET /api/expenses`

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**:
- `category` (optional): Filter by category (e.g., `?category=Food`)

**Response** (200 OK):
```json
[
  {
    "id": "exp123abc",
    "user_id": "abc123xyz",
    "description": "Pizza from Dominos",
    "amount": 500,
    "category": "Food",
    "date": "2026-03-31T12:45:00.000Z"
  },
  {
    "id": "exp456def",
    "user_id": "abc123xyz",
    "description": "Uber ride",
    "amount": 200,
    "category": "Transport",
    "date": "2026-03-30T09:15:00.000Z"
  }
]
```

**Response Limits**: Maximum 1,000 expenses returned

---

### Delete Expense

Deletes a specific expense.

**Endpoint**: `DELETE /api/expenses/:expense_id`

**Headers**: `Authorization: Bearer <token>`

**URL Parameters**:
- `expense_id`: The ID of the expense to delete

**Response** (200 OK):
```json
{
  "message": "Expense deleted"
}
```

**Error Responses**:
- `401 Unauthorized`: Invalid token
- `404 Not Found`: Expense not found
- `500 Internal Server Error`: Failed to delete expense

---

### Scan Bill

Upload a bill/receipt image for automatic data extraction.

**Endpoint**: `POST /api/expenses/scan`

**Headers**: 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Request Body** (Form Data):
- `file`: Image file (PNG, JPG, WEBP)

**Response** (200 OK):
```json
{
  "description": "Groceries from SuperMart",
  "amount": 1500,
  "category": "Food",
  "vendor": "SuperMart",
  "date": "2026-03-31"
}
```

**Error Responses**:
- `400 Bad Request`: No file uploaded
- `401 Unauthorized`: Invalid token
- `500 Internal Server Error`: Failed to scan bill

---

## Budget Endpoints

### Create Budget

Sets a spending limit for a category.

**Endpoint**: `POST /api/budgets`

**Headers**: `Authorization: Bearer <token>`

**Request Body**:
```json
{
  "category": "Food",
  "limit": 5000
}
```

**Response** (200 OK):
```json
{
  "id": "budget123",
  "user_id": "abc123xyz",
  "category": "Food",
  "limit": 5000,
  "spent": 750
}
```

**Note**: `spent` is automatically calculated from existing expenses in that category.

**Error Responses**:
- `401 Unauthorized`: Invalid token
- `500 Internal Server Error`: Failed to create budget

---

### Get All Budgets

Retrieves all budgets for the authenticated user.

**Endpoint**: `GET /api/budgets`

**Headers**: `Authorization: Bearer <token>`

**Response** (200 OK):
```json
[
  {
    "id": "budget123",
    "user_id": "abc123xyz",
    "category": "Food",
    "limit": 5000,
    "spent": 5500
  },
  {
    "id": "budget456",
    "user_id": "abc123xyz",
    "category": "Transport",
    "limit": 2000,
    "spent": 1200
  }
]
```

**Response Limits**: Maximum 100 budgets returned

**Budget Status**:
- `spent <= limit`: On Track
- `spent > limit`: Over Budget (triggers email if configured)

---

## Investment Endpoints

### Create Investment

Adds a new investment to the portfolio.

**Endpoint**: `POST /api/investments`

**Headers**: `Authorization: Bearer <token>`

**Request Body**:
```json
{
  "name": "HDFC Mutual Fund",
  "type": "Mutual Funds",
  "amount": 10000,
  "current_value": 12000
}
```

**Investment Types**:
- Stocks
- Mutual Funds
- Crypto
- Fixed Deposit
- Bonds
- Gold
- Real Estate

**Response** (200 OK):
```json
{
  "id": "inv123abc",
  "user_id": "abc123xyz",
  "name": "HDFC Mutual Fund",
  "type": "Mutual Funds",
  "amount": 10000,
  "current_value": 12000,
  "date": "2026-03-31T14:20:00.000Z"
}
```

---

### Get All Investments

Retrieves all investments for the authenticated user.

**Endpoint**: `GET /api/investments`

**Headers**: `Authorization: Bearer <token>`

**Response** (200 OK):
```json
[
  {
    "id": "inv123abc",
    "user_id": "abc123xyz",
    "name": "HDFC Mutual Fund",
    "type": "Mutual Funds",
    "amount": 10000,
    "current_value": 12000,
    "date": "2026-03-31T14:20:00.000Z"
  },
  {
    "id": "inv456def",
    "user_id": "abc123xyz",
    "name": "Reliance Stock",
    "type": "Stocks",
    "amount": 5000,
    "current_value": 4800,
    "date": "2026-03-15T10:00:00.000Z"
  }
]
```

**Response Limits**: Maximum 500 investments returned

**Calculated Fields**:
- `gain/loss` = `current_value - amount`
- `gain_percentage` = `((current_value - amount) / amount) * 100`

---

### Delete Investment

Deletes a specific investment.

**Endpoint**: `DELETE /api/investments/:investment_id`

**Headers**: `Authorization: Bearer <token>`

**URL Parameters**:
- `investment_id`: The ID of the investment to delete

**Response** (200 OK):
```json
{
  "message": "Investment deleted"
}
```

**Error Responses**:
- `401 Unauthorized`: Invalid token
- `404 Not Found`: Investment not found
- `500 Internal Server Error`: Failed to delete investment

---

## Analytics Endpoints

### Get Dashboard Analytics

Retrieves comprehensive financial analytics.

**Endpoint**: `GET /api/analytics`

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**:
- `month` (optional): Filter by month (1-12)
- `year` (optional): Filter by year (e.g., 2026)

**Examples**:
- All time: `GET /api/analytics`
- March 2026: `GET /api/analytics?month=3&year=2026`

**Response** (200 OK):
```json
{
  "total_expenses": 8500,
  "total_investment": 15000,
  "portfolio_value": 16800,
  "portfolio_gain": 1800,
  "category_breakdown": [
    { "category": "Food", "amount": 5500 },
    { "category": "Transport", "amount": 1500 },
    { "category": "Shopping", "amount": 1500 }
  ],
  "budgets": [
    {
      "id": "budget123",
      "category": "Food",
      "limit": 5000,
      "spent": 5500
    }
  ],
  "recent_expenses": [
    {
      "id": "exp123",
      "description": "Pizza",
      "amount": 500,
      "category": "Food",
      "date": "2026-03-31T12:00:00.000Z"
    }
  ],
  "filter": {
    "month": 3,
    "year": 2026
  }
}
```

**Response Limits**:
- Expenses: 10,000 max
- Investments: 500 max
- Budgets: 100 max
- Recent expenses: 10 items

---

### Get Monthly Summary

Retrieves expense summary grouped by month.

**Endpoint**: `GET /api/analytics/monthly`

**Headers**: `Authorization: Bearer <token>`

**Response** (200 OK):
```json
[
  {
    "month": "2026-03",
    "year": 2026,
    "monthNum": 3,
    "total": 8500,
    "count": 12,
    "categories": {
      "Food": 5500,
      "Transport": 1500,
      "Shopping": 1500
    }
  },
  {
    "month": "2026-02",
    "year": 2026,
    "monthNum": 2,
    "total": 7200,
    "count": 15,
    "categories": {
      "Food": 4000,
      "Bills": 2000,
      "Transport": 1200
    }
  }
]
```

**Response Limits**: Last 12 months, maximum 10,000 expenses processed

**Use Cases**:
- Monthly spending trends chart
- Year-over-year comparison
- Seasonal pattern analysis

---

## Error Handling

### Standard Error Response

All error responses follow this format:

```json
{
  "detail": "Error message description"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid or missing token |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error |

### Common Error Messages

#### Authentication Errors
- `"No token provided"` - Authorization header missing
- `"Invalid token"` - Token is malformed or invalid
- `"Token has expired"` - Token validity period has passed
- `"User not found"` - Token references non-existent user

#### Validation Errors
- `"Email already registered"` - User with email exists
- `"Incorrect email or password"` - Login credentials invalid
- `"Please fill all required fields"` - Missing required data

#### Resource Errors
- `"Expense not found"` - Expense ID doesn't exist
- `"Investment not found"` - Investment ID doesn't exist
- `"Budget not found"` - Budget ID doesn't exist

#### Server Errors
- `"Registration failed"` - Database or server issue
- `"Login failed"` - Authentication system error
- `"Failed to create expense"` - Database write error
- `"Failed to scan bill"` - OCR or AI service error

---

## Rate Limiting

Currently no rate limiting implemented. Recommended for production:
- 100 requests per 15 minutes per user
- 10 login attempts per hour per IP

---

## Data Formats

### Date/Time
All dates are in ISO 8601 format:
```
2026-03-31T12:45:00.000Z
```

### Currency
- Amounts stored as numbers (floating point)
- No currency symbol in API
- Frontend formats as Indian Rupees (₹)

### IDs
- Random alphanumeric strings
- Example: `"abc123xyz"`
- Unique per entity type

---

## Best Practices

### Authentication
1. Store token in localStorage/sessionStorage
2. Include token in all protected requests
3. Handle 401 errors by redirecting to login
4. Clear token on logout

### Error Handling
```javascript
try {
  const response = await axios.get('/api/expenses', {
    headers: { Authorization: `Bearer ${token}` }
  });
} catch (error) {
  if (error.response?.status === 401) {
    // Redirect to login
  } else {
    // Show error message
    console.error(error.response?.data?.detail);
  }
}
```

### Pagination
For large datasets, implement client-side pagination:
```javascript
const itemsPerPage = 20;
const currentPage = 1;
const paginatedData = data.slice(
  (currentPage - 1) * itemsPerPage,
  currentPage * itemsPerPage
);
```

---

## Postman Collection

Import this collection for quick testing:

```json
{
  "info": {
    "name": "Smart Expense Tracker API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/api/auth/register",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"test123\",\n  \"name\": \"Test User\"\n}"
            }
          }
        }
      ]
    }
  ]
}
```

---

## WebSocket Support

Currently not implemented. Planned for:
- Real-time budget alerts
- Live expense updates
- Collaborative budgets

---

**API Version**: 1.0.0  
**Last Updated**: March 31, 2026  
**Base URL**: `http://localhost:8001/api`
