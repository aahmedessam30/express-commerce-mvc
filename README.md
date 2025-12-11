# Express Commerce MVC

A full-featured e-commerce application built with Express.js following the MVC (Model-View-Controller) architectural pattern.

## Features

- 🛍️ Product browsing and management
- 🛒 Shopping cart functionality
- 📦 Order processing and tracking
- 👨‍💼 Admin dashboard for product and order management
- 🎨 SCSS-based responsive design
- 💾 Flexible storage system (File-based or Database)
- 🔐 Session management
- 🗄️ Multi-database support (MySQL, PostgreSQL, SQLite, SQL Server)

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

## Technologies

- **Backend**: Node.js, Express.js
- **Template Engine**: EJS
- **Database**: MySQL2 (with support for PostgreSQL, SQLite, SQL Server)
- **Session Management**: express-session
- **Styling**: SCSS/Sass
- **Development**: Nodemon, Concurrently

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MySQL (or other supported database)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd express-commerce-mvc
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:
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

4. Build CSS from SCSS:

```bash
npm run build
```

### Running the Application

**Development mode** (with hot reload and SCSS watch):

```bash
npm run dev
```

**Production mode**:

```bash
npm start
```

The application will be available at `http://localhost:3000`

## Available Scripts

- `npm start` - Run the application in production mode
- `npm run dev` - Run in development mode with nodemon and SCSS watch
- `npm run sass:build` - Compile SCSS to CSS (compressed)
- `npm run sass:watch` - Watch SCSS files for changes
- `npm run build` - Build production assets

## Application Routes

### Shop Routes

- `/` - Home page with product listings
- `/products` - All products page
- `/products/:id` - Product detail page
- `/cart` - Shopping cart
- `/checkout` - Checkout page
- `/orders` - User orders
- `/orders/:id` - Order detail

### Admin Routes

- `/admin` - Admin dashboard
- `/admin/products` - Manage products
- `/admin/products/add` - Add new product
- `/admin/products/:id/edit` - Edit product
- `/admin/orders` - Manage orders
- `/admin/orders/:id` - Order detail

## Storage System

The application supports two storage backends:

- **FileStorage**: JSON file-based storage (for development)
- **DBStorage**: Database storage (for production)

Switch between storage systems in the model files (`src/models/`).

## Architecture

### MVC Pattern

- **Models**: Data structures and business logic
- **Views**: EJS templates for rendering HTML
- **Controllers**: Handle HTTP requests and responses

### Additional Layers

- **Services**: Encapsulate business logic
- **Repositories**: Abstract data access
- **Core**: Reusable framework components (BaseModel, DatabaseManager, StorageInterface)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

ISC

## Author

Ahmed Essam
