# ☕ Rakshi Cafe Management System

A full-stack cafe management system built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

## 📋 Features

### Authentication
- Admin and Staff login
- Secure JWT-based authentication
- Role-based access control (Admin/Staff)

### Dashboard
- Total orders count
- Daily revenue
- Active orders
- Best-selling items

### Menu Management
- Add, update, delete food & beverages
- Category-based menu (Coffee, Snacks, Meals, Beverages, Desserts)
- Price and availability status

### Order Management
- Create new orders (POS-style)
- Update order status (Pending, Preparing, Completed, Cancelled)
- Order history with timestamps

### Billing & Payments
- Auto bill generation
- Tax calculation (10%)
- Payment status tracking (Cash / UPI / Card)

### Inventory Management
- Track ingredient stock
- Low-stock alerts
- Restock functionality

## 🛠️ Tech Stack

- **Frontend**: React.js 19, Vite, React Router DOM
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs

## 📁 Project Structure

```
Rakshi(cfeMS)/
├── BackEnd/
│   ├── config/
│   │   └── db.js           # MongoDB connection
│   ├── controllers/         # Route controllers
│   │   ├── authController.js
│   │   ├── menuController.js
│   │   ├── orderController.js
│   │   ├── inventoryController.js
│   │   └── billController.js
│   ├── middleware/
│   │   └── auth.js         # JWT authentication middleware
│   ├── models/             # Mongoose schemas
│   │   ├── User.js
│   │   ├── MenuItem.js
│   │   ├── Order.js
│   │   ├── Inventory.js
│   │   └── Bill.js
│   ├── routes/             # API routes
│   │   ├── authRoutes.js
│   │   ├── menuRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── inventoryRoutes.js
│   │   └── billRoutes.js
│   ├── .env.example        # Environment variables template
│   ├── package.json
│   └── server.js           # Express server entry point
│
└── FrontEnd/
    ├── src/
    │   ├── components/     # Reusable components
    │   │   └── Layout.jsx
    │   ├── context/         # React Context
    │   │   └── AuthContext.jsx
    │   ├── pages/          # Page components
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Menu.jsx
    │   │   ├── Orders.jsx
    │   │   ├── Inventory.jsx
    │   │   └── Billing.jsx
    │   ├── services/        # API services
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    ├── package.json
    ├── vite.config.js
    └── index.html
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas cloud)
- npm or yarn

### Installation

#### 1. Clone the repository

```
bash
cd Rakshi\(cfeMS\)
```

#### 2. Install Backend Dependencies

```
bash
cd BackEnd
npm install
```

#### 3. Configure Environment Variables

Copy the example environment file and update with your settings:

```
bash
cp .env.example .env
```

Edit `.env` file
``` 
PORT=5000
MONGODB_URI=mongodb://localhost:27017/rakshi-cafe
JWT_SECRET=your-super-secret-jwt-key-change-this
```

#### 4. Install Frontend Dependencies

```
bash
cd ../FrontEnd
npm install
```

### Running the Application

#### 1. Start MongoDB

Make sure MongoDB is running locally or use MongoDB Atlas.

#### 2. Start the Backend

```
bash
cd BackEnd
npm run dev
```

The backend will run on http://localhost:5000 npm run dev


#### 3. Start the Frontend

```
bash
cd FrontEnd
npm run dev
```

The frontend will run on http://localhost:5173

### Default Admin Account

After starting the server, an admin account will be automatically created:

- **Email**: admin
- **Password**: admin123

You can also create staff accounts through the admin dashboard.

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Menu
- `GET /api/menu` - Get all menu items
- `GET /api/menu/categories` - Get all categories
- `POST /api/menu` - Create menu item (Admin only)
- `PUT /api/menu/:id` - Update menu item (Admin only)
- `DELETE /api/menu/:id` - Delete menu item (Admin only)

### Orders
- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/status` - Update order status

### Inventory
- `GET /api/inventory` - Get all inventory items
- `GET /api/inventory/low-stock` - Get low stock items
- `POST /api/inventory` - Create inventory item (Admin only)
- `PUT /api/inventory/:id` - Update inventory item (Admin only)
- `DELETE /api/inventory/:id` - Delete inventory item (Admin only)
- `POST /api/inventory/:id/restock` - Restock item

### Billing
- `GET /api/bills` - Get all bills
- `POST /api/bills` - Generate bill

## 📝 License

This project is for educational purposes.
