# Money Manager Frontend

Modern React + Tailwind CSS frontend for Money Manager application with Recharts visualization.

## Features

- User authentication (register/login)
- Interactive dashboard with income/expense visualization
- Transaction management (add, edit, delete with 12-hour window)
- Advanced filtering (by category, division, account, date range, keyword)
- Analytics and reports with charts
- Multi-account management and transfers
- Responsive design (mobile, tablet, desktop)
- Toast notifications
- Protected routes

## Tech Stack

- **Frontend**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **State Management**: Context API

## Project Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── client.js        # Axios instance & API calls
│   ├── components/
│   │   ├── Dashboard.jsx    # Summary cards & charts
│   │   ├── TransactionModal.jsx  # Add transaction form
│   │   ├── TransactionHistory.jsx # Transaction list
│   │   ├── Layout.jsx       # Main layout with sidebar
│   │   ├── ProtectedRoute.jsx # Route protection
│   │   └── Toast.jsx        # Toast notifications
│   ├── context/
│   │   ├── AuthContext.jsx      # Authentication state
│   │   └── TransactionContext.jsx # Transaction state
│   ├── pages/
│   │   ├── Login.jsx        # Login page
│   │   ├── Register.jsx     # Registration page
│   │   ├── Home.jsx         # Dashboard page
│   │   ├── Filters.jsx      # Transaction filtering
│   │   ├── Analytics.jsx    # Reports & analytics
│   │   └── Accounts.jsx     # Account management
│   ├── App.jsx              # Main app component
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── .env.example
```

## Installation & Setup

### Prerequisites

- Node.js (v16+)
- npm or yarn
- Backend API running on http://localhost:5000

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

### Step 2: Setup Environment

```bash
# Create .env file
cp .env.example .env

# Edit .env (optional - defaults to localhost:5000)
VITE_API_URL=http://localhost:5000/api
```

### Step 3: Run Development Server

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Features Overview

### Authentication
- Register with email and password
- Login with JWT token storage
- Protected routes for authenticated users
- Automatic logout on token expiry

### Dashboard
- View total income, expenses, and balance
- Switch between weekly, monthly, and yearly views
- Visual charts showing income vs expenses over time
- Recent transaction history

### Transactions
- Add income or expense with modal
- Support for multiple categories (salary, food, fuel, etc.)
- Assign to personal or office division
- Track across multiple accounts (Cash, Bank, Wallet)
- Edit transactions within 12 hours of creation
- Delete any transaction
- Instant balance updates

### Filtering & Search
- Search by transaction description
- Filter by category, division, and account
- Date range filtering
- Real-time result updates

### Analytics
- Category-wise expense pie chart
- Division-wise expense bar chart
- Monthly income/expense trend line chart
- Export-friendly data visualization

### Accounts
- View balances across accounts (Cash, Bank, Wallet)
- Transfer money between accounts
- Automatic balance tracking
- Transfer history in transaction list

## Component Hierarchy

```
App
├── Router
├── ToastProvider
├── AuthProvider
│   └── TransactionProvider
│       ├── Layout
│       │   ├── Header
│       │   ├── Sidebar
│       │   └── Main Content
│       │       ├── Home (Dashboard + TransactionHistory + TransactionModal)
│       │       ├── Filters
│       │       ├── Analytics
│       │       └── Accounts
│       └── Protected Routes
└── Public Routes (Login, Register)
```

## API Integration

The frontend connects to the backend via Axios with:
- Automatic JWT token injection
- Base URL configuration via VITE_API_URL
- Global error handling
- Automatic logout on 401

## Styling

Uses Tailwind CSS v3 with:
- Custom color palette (blue, green, red, warning)
- Responsive grid system
- Utility-first approach
- Mobile-first design

## Performance Optimizations

- Code splitting via Vite
- Lazy route loading with React Router
- Memoized components (Context, callbacks)
- Efficient re-renders with Context splitting
- Optimized Recharts usage

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment (Vercel)

1. Connect GitHub repository to Vercel
2. Set environment variable: `VITE_API_URL=YOUR_BACKEND_URL`
3. Deploy automatically on push

## Troubleshooting

### API Connection Issues
- Ensure backend is running on port 5000
- Check CORS settings in backend
- Verify VITE_API_URL is correct

### Login/Auth Issues
- Clear browser localStorage
- Check JWT token in browser console
- Verify backend token generation

### Chart Not Showing
- Ensure chart data exists
- Check Recharts import
- Verify transaction data has timestamps

## Notes

- All dates displayed in Indian format (DD MMM YYYY)
- Currency in INR (₹)
- Real-time state updates across all pages
- Mobile responsive design with 3-breakpoint layout
