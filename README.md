<div align="center">
  
# 🛒 Express Commerce MVC

### A Modern E-Commerce Application Built with Express.js

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D22.16.0-brightgreen.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/express-5.2.1-blue.svg)](https://expressjs.com/)
[![License: ISC](https://img.shields.io/badge/License-ISC-yellow.svg)](https://opensource.org/licenses/ISC)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

A full-featured e-commerce application following the **MVC (Model-View-Controller)** architectural pattern with clean code principles and scalable architecture.

[Features](#features) • [Installation](#installation) • [Documentation](#application-routes) • [Contributing](#contributing)

---

</div>

## ✨ Features

<table>
  <tr>
    <td>
      <h3>🛍️ Shop Features</h3>
      <ul>
        <li>Product browsing and search</li>
        <li>Shopping cart functionality</li>
        <li>Order processing and tracking</li>
        <li>Product detail pages</li>
        <li>Checkout system</li>
      </ul>
    </td>
    <td>
      <h3>👨‍💼 Admin Features</h3>
      <ul>
        <li>Admin dashboard</li>
        <li>Product management (CRUD)</li>
        <li>Order management</li>
        <li>Inventory tracking</li>
        <li>Sales analytics</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td>
      <h3>🎨 Design & UX</h3>
      <ul>
        <li>SCSS-based styling</li>
        <li>Responsive design</li>
        <li>Modern UI components</li>
        <li>EJS templating</li>
      </ul>
    </td>
    <td>
      <h3>🔧 Technical</h3>
      <ul>
        <li>MVC architecture</li>
        <li>Multi-database support</li>
        <li>Session management</li>
        <li>Flexible storage system</li>
      </ul>
    </td>
  </tr>
</table>

## Project Structure

```
express-commerce-mvc/
├── src/
│   ├── controllers/     # Request handlers (Shop & Admin)
│   ├── models/          # Data models (Product, Order, Cart)
│   ├── views/           # EJS templates
│   ├── routes/          # Route definitions
│   ├── services/        # Business logic layer
│   ├── repositories/    # Data access layer
│   ├── core/            # Core framework (BaseModel, Storage, Database)
│   ├── config/          # Application configuration
│   ├── helpers/         # Helper functions
│   ├── utils/           # Utility functions
│   └── assets/          # SCSS styles
├── public/              # Static files (CSS, images)
├── data/                # JSON storage files
└── server.js            # Application entry point
```

## 🚀 Technologies

<div align="center">

| Category            | Technologies                                                                                                                                                                                                                                                                                                               |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Backend**         | ![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white) ![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)                                                                                                  |
| **Template Engine** | ![EJS](https://img.shields.io/badge/EJS-B4CA65?style=for-the-badge&logo=ejs&logoColor=black)                                                                                                                                                                                                                               |
| **Database**        | ![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white) ![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white) |
| **Styling**         | ![SASS](https://img.shields.io/badge/Sass-CC6699?style=for-the-badge&logo=sass&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)                                                                                                                            |
| **Development**     | ![Nodemon](https://img.shields.io/badge/Nodemon-76D04B?style=for-the-badge&logo=nodemon&logoColor=white)                                                                                                                                                                                                                   |

</div>

## 📋 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- ✅ **Node.js** (v14 or higher)
- ✅ **npm** or **yarn**
- ✅ **MySQL** (or other supported database)

### 🔧 Installation

**1️⃣ Clone the repository:**

```bash
git clone https://github.com/aahmedessam30/express-commerce-mvc.git
cd express-commerce-mvc
```

**2️⃣ Install dependencies:**

```bash
npm install
```

**3️⃣ Configure environment variables:**

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=3000
APP_NAME=express-commerce-mvc
SESSION_SECRET=your-secret-key-here

# Database Configuration (optional)
DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=commerce_db
DB_USERNAME=root
DB_PASSWORD=
```

**4️⃣ Build CSS from SCSS:**

```bash
npm run build
```

### 🚀 Running the Application

**Development mode** (with hot reload and SCSS watch):

```bash
npm run dev
```

**Production mode**:

```bash
npm start
```

The application will be available at 🌐 **http://localhost:3000**

## 📜 Available Scripts

| Command              | Description                                            |
| -------------------- | ------------------------------------------------------ |
| `npm start`          | 🚀 Run the application in production mode              |
| `npm run dev`        | 🔧 Run in development mode with nodemon and SCSS watch |
| `npm run sass:build` | 🎨 Compile SCSS to CSS (compressed)                    |
| `npm run sass:watch` | 👀 Watch SCSS files for changes                        |
| `npm run build`      | 📦 Build production assets                             |

## 🗺️ Application Routes

### 🛍️ Shop Routes

| Route           | Description                        |
| --------------- | ---------------------------------- |
| `/`             | 🏠 Home page with product listings |
| `/products`     | 📦 All products page               |
| `/products/:id` | 🔍 Product detail page             |
| `/cart`         | 🛒 Shopping cart                   |
| `/checkout`     | 💳 Checkout page                   |
| `/orders`       | 📋 User orders                     |
| `/orders/:id`   | 📄 Order detail                    |

### 👨‍💼 Admin Routes

| Route                      | Description        |
| -------------------------- | ------------------ |
| `/admin`                   | 📊 Admin dashboard |
| `/admin/products`          | 📦 Manage products |
| `/admin/products/add`      | ➕ Add new product |
| `/admin/products/:id/edit` | ✏️ Edit product    |
| `/admin/orders`            | 📋 Manage orders   |
| `/admin/orders/:id`        | 📄 Order detail    |

## Storage System

The application supports two storage backends:

- **FileStorage**: JSON file-based storage (for development)
- **DBStorage**: Database storage (for production)

Switch between storage systems in the model files (`src/models/`).

## 🏗️ Architecture

### MVC Pattern

```mermaid
graph LR
    A[Client] --> B[Routes]
    B --> C[Controllers]
    C --> D[Services]
    D --> E[Repositories]
    E --> F[Models]
    F --> G[Storage/Database]
    C --> H[Views]
    H --> A
```

| Layer            | Responsibility                        |
| ---------------- | ------------------------------------- |
| **Models**       | 📊 Data structures and business logic |
| **Views**        | 🎨 EJS templates for rendering HTML   |
| **Controllers**  | 🎮 Handle HTTP requests and responses |
| **Services**     | 💼 Encapsulate business logic         |
| **Repositories** | 📦 Abstract data access               |
| **Core**         | ⚙️ Reusable framework components      |

## 🤝 Contributing

Contributions are what make the open source community amazing! Any contributions you make are **greatly appreciated**.

1. 🍴 Fork the repository
2. 🌿 Create a feature branch (`git checkout -b feature/amazing-feature`)
3. 💾 Commit your changes (`git commit -m 'Add some amazing feature'`)
4. 📤 Push to the branch (`git push origin feature/amazing-feature`)
5. 🔃 Open a Pull Request

## 📝 License

This project is licensed under the **ISC License**.

## 👨‍💻 Author

**Ahmed Essam**

[![GitHub](https://img.shields.io/badge/GitHub-aahmedessam30-181717?style=for-the-badge&logo=github)](https://github.com/aahmedessam30)

---

<div align="center">
  
### ⭐ Star this repository if you find it helpful!

Made with ❤️ by [Ahmed Essam](https://github.com/aahmedessam30)

</div>
