# 🌍 WanderLust

> A full-stack vacation rental web application inspired by Airbnb, where users can discover, create, and review unique stays around the world.

---

## 📖 Table of Contents

- [About the Project](#-about-the-project)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Architecture](#-project-architecture)
- [Database Models & Relationships](#-database-models--relationships)
- [API Routes & Endpoints](#-api-routes--endpoints)
- [Folder Structure](#-folder-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Database Seeding](#database-seeding)
  - [Running the Application](#running-the-application)
- [Security & Validation](#-security--validation)
- [Future Improvements](#-future-improvements)
- [Author & License](#-author--license)

---

## 🌟 About the Project

**WanderLust** is a responsive, full-stack travel and listing platform built following the **MVC (Model-View-Controller)** architectural pattern. 

Whether someone wants to list a beachfront villa, a cozy mountain cabin, or find a place to stay on their next trip, WanderLust provides a seamless platform to:
- Browse places with interactive filters and tax toggles.
- Post listings complete with pictures, descriptions, locations, and pricing in Indian Rupees (₹).
- Leave feedback and star ratings on listings.
- Manage properties securely with user authentication and ownership permissions.

---

## ✨ Key Features

### 🏡 1. Listing Management (CRUD)
- **Explore All Stays**: Browse all available listings in a clean, modern card grid.
- **Add New Listing**: Create a new property listing with title, description, price, location, country, and image.
- **View Listing Details**: See full information about a listing, including host/owner details and pricing.
- **Edit & Update**: Hosts can modify listing information or replace the cover image.
- **Delete Listings**: Hosts can remove their listings. Deleting a listing automatically removes all of its associated reviews (cascade deletion).

### ⭐ 2. Interactive Reviews & Ratings
- Logged-in users can write a review and give a **1 to 5 star rating** using an interactive star rating component.
- Each review displays the author's username and submitted rating.
- Review authors have the ability to delete their own reviews at any time.

### 🔒 3. Authentication & Authorization
- **User Accounts**: Easy registration and login with secure salted & hashed passwords.
- **Smart Redirect**: When a user tries to access a protected page before logging in, they are redirected back to their intended page right after login.
- **Role Permissions (Authorization)**:
  - Only the **owner** of a listing can edit or delete that listing.
  - Only the **author** of a review can delete that review.
  - Guests can view listings and reviews, but must log in to create listings or leave reviews.

### ☁️ 4. Cloud Image Upload
- Images uploaded by hosts are directly uploaded to **Cloudinary** using **Multer**.
- Secure cloud storage ensures fast image loading without burdening the server.
- Supports automatic image transformations (such as thumbnail previews on the edit page).

### 🏷️ 5. Category Filters & Taxes Toggle
- Filter bar with quick icons for popular stay types (Trending, Rooms, Iconic Cities, Mountains, Pools, Camping, Farms, Arctic, Houseboats, Domes).
- **Tax switch**: An interactive toggle button that lets users see the base price or toggle on **+18% GST** taxes dynamically.

### 💬 6. Flash Messages & User Feedback
- Clean alert banners for success (e.g., *"New Listing Created"*, *"Welcome back!"*) and errors (e.g., *"You are not the owner of this listing"*).

---

## 🛠️ Tech Stack

### **Frontend**
- **HTML5 & Vanilla CSS**: Custom responsive styling (`style.css` and `rating.css`).
- **Bootstrap 5**: Responsive layout, cards, navbar, switches, and form components.
- **EJS & EJS-Mate**: Templating engine with layout boilerplate support (`boilerplate.ejs`).
- **FontAwesome**: Modern icons for categories, navigation, and actions.
- **Starability CSS**: Accessible star rating radio button widget.

### **Backend**
- **Node.js**: JavaScript runtime environment.
- **Express.js**: Backend web framework for routing and middleware.
- **Passport.js & Passport-Local**: User authentication and session management.
- **Joi**: Robust server-side data validation schemas.
- **Multer & Cloudinary**: Multi-part form data handling and cloud image hosting.
- **Method-Override**: Enables HTTP `PUT` and `DELETE` methods in standard HTML forms.

### **Database & Session Store**
- **MongoDB**: NoSQL database for flexible document storage.
- **Mongoose**: Object Data Modeling (ODM) library for MongoDB.
- **Connect-Mongo**: MongoDB-backed session store for persistent logins.

---

## 📐 Project Architecture

WanderLust is built using the standard **MVC (Model-View-Controller)** pattern:

```
        ┌───────────────────────────────────┐
        │        Client / Browser           │
        └─────────────────┬─────────────────┘
                          │ HTTP Request
                          ▼
        ┌───────────────────────────────────┐
        │         Express Router            │
        │  (/listings, /reviews, /users)    │
        └─────────────────┬─────────────────┘
                          │ Middleware (Auth, Validation)
                          ▼
        ┌───────────────────────────────────┐
        │           Controllers             │
        │  (Business Logic & Processing)    │
        └───────┬───────────────────┬───────┘
                │                   │
         Read / Write         Render Views
                │                   │
                ▼                   ▼
     ┌──────────────────────┐  ┌──────────────────────┐
     │        Models        │  │        Views         │
     │  (Listing, Review,   │  │   (EJS Templates,    │
     │        User)         │  │   Partials, CSS)     │
     └──────────┬───────────┘  └──────────────────────┘
                │
                ▼
     ┌──────────────────────┐
     │   MongoDB Database   │
     │      (Atlas/Local)   │
     └──────────────────────┘
```

---

## 🗄️ Database Models & Relationships

The application uses three interrelated Mongoose schemas:

### 1. `User` Model
- `email`: User's email address.
- `username` & `password`: Managed by `passport-local-mongoose` (hashed with salt).

### 2. `Listing` Model
- `title`: Name of the stay *(String, required)*.
- `description`: Overview of the property *(String)*.
- `image`: Object containing `url` and `filename` from Cloudinary.
- `price`: Price per night in INR *(Number)*.
- `location`: City or region *(String)*.
- `country`: Country name *(String)*.
- `owner`: Reference `ObjectId` pointing to the `User` who posted it.
- `reviews`: Array of `ObjectId` references pointing to `Review` documents.

### 3. `Review` Model
- `comment`: Text review feedback *(String)*.
- `rating`: Score from 1 to 5 *(Number)*.
- `createdAt`: Date timestamp *(Date, default: Date.now)*.
- `author`: Reference `ObjectId` pointing to the `User` who wrote it.

> **Cascade Delete Hook**: When a listing is removed, a Mongoose `post("findOneAndDelete")` middleware automatically triggers and purges all reviews related to that listing.

---

## 🛣️ API Routes & Endpoints

### 🏠 Listings (`/listings`)
| Method | Route | Description | Protection |
| :--- | :--- | :--- | :--- |
| **GET** | `/listings` | Display all listings (with filters & tax toggle) | Public |
| **GET** | `/listings/new` | Show form to create a new listing | Logged In |
| **POST** | `/listings` | Upload image, validate data, and save new listing | Logged In |
| **GET** | `/listings/:id` | View detailed page of a specific listing | Public |
| **GET** | `/listings/:id/edit` | Show form to edit an existing listing | Owner Only |
| **PUT** | `/listings/:id` | Update listing details and/or cover picture | Owner Only |
| **DELETE** | `/listings/:id` | Delete listing and its reviews | Owner Only |

### 💬 Reviews (`/listings/:id/reviews`)
| Method | Route | Description | Protection |
| :--- | :--- | :--- | :--- |
| **POST** | `/listings/:id/reviews` | Submit a review with star rating | Logged In |
| **DELETE** | `/listings/:id/reviews/:reviewId` | Delete a specific review | Review Author Only |

### 👤 Users & Authentication (`/`)
| Method | Route | Description | Protection |
| :--- | :--- | :--- | :--- |
| **GET** | `/signup` | Render signup form | Public |
| **POST** | `/signup` | Register new user & log them in | Public |
| **GET** | `/login` | Render login form | Public |
| **POST** | `/login` | Authenticate user credentials & redirect | Public |
| **GET** | `/logout` | Log out user and destroy session | Logged In |

---

## 📁 Folder Structure 

```text
project-1/
├── controllers/          # Business logic for routes
│   ├── listings.js       # Handles listing CRUD operations
│   ├── reviews.js        # Handles review creation & deletion
│   └── users.js          # Handles signup, login, and logout
├── models/               # Mongoose data models
│   ├── listings.js       # Listing schema with cascade delete hook
│   ├── review.js         # Review schema with author reference
│   └── user.js           # User schema integrated with Passport
├── routes/               # Express route declarations
│   ├── listing.js        # Listing routes
│   ├── review.js         # Nested review routes
│   └── user.js           # Auth routes
├── views/                # EJS templates
│   ├── includes/         # Reusable template partials (navbar, footer, flash)
│   ├── layouts/          # Base layout wrapper (boilerplate.ejs)
│   ├── listings/         # Listing views (index, show, new, edit)
│   ├── users/            # Auth views (login, signup)
│   └── error.ejs         # Generic error display page
├── public/               # Static assets
│   ├── css/              # Custom stylesheets (style.css, rating.css)
│   └── js/               # Client-side scripts (form validation)
├── init/                 # Database initialization & sample data
│   ├── data.js           # Sample listings dataset
│   └── index.js          # Script to populate database
├── utils/                # Utility helpers
│   ├── ExpressError.js   # Custom error class
│   └── wrapAsync.js      # Async handler to avoid try/catch boilerplate
├── cloudConfig.js        # Cloudinary and Multer storage configuration
├── middleware.js         # Authentication, authorization, and validation guards
├── schema.js             # Joi validation schemas
├── app.js                # Main server entry point
├── package.json          # Project dependencies and metadata
└── README.md             # Documentation
```

---

## 🚀 Getting Started

Follow these steps to set up and run WanderLust on your local machine.

### Prerequisites
Make sure you have installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (either running locally or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster)
- A [Cloudinary](https://cloudinary.com/) account (free tier) for image uploads

### Installation

1. **Clone the repository** (or navigate to the project directory):
   ```bash
   cd project-1
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

### Environment Variables

Create a `.env` file in the root directory:
```bash
touch .env
```

Add the following variables to `.env`:
```env
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
ATLASDB_URL=mongodb://127.0.0.1:27017/wanderLust
SECRET=your_super_secret_session_key
```

> **Note**: For local development, `ATLASDB_URL` can point to your local MongoDB instance (`mongodb://127.0.0.1:27017/wanderLust`) or a remote MongoDB Atlas connection string.

### Database Seeding (Optional)

If you would like to load initial sample listings to test the app right away:
```bash
node init/index.js
```
*This populates your database with sample vacation homes.*

### Running the Application

Start the server:
```bash
node app.js
```

Or, if you have `nodemon` installed for auto-reloading:
```bash
npx nodemon app.js
```

Open your browser and navigate to:
```
http://localhost:8080/listings
```

---

## 🛡️ Security & Validation

- **Client-Side Validation**: Forms use Bootstrap's `.needs-validation` validation class to provide instant feedback before submitting.
- **Server-Side Validation**: All incoming requests are validated against strict **Joi** schemas (`schema.js`) before hitting database logic.
- **Sanitized Session Cookies**: Express sessions are stored in MongoDB via `connect-mongo` with `httpOnly: true` flags and expiration limits.
- **Protected Actions**: Sensitive actions (editing or deleting listings and reviews) verify ownership on the server side via custom middleware (`isOwner` and `isReviewAuthor`), preventing unauthorized URL manipulations.

---

## 🔮 Future Improvements

- [ ] **Interactive Maps**: Integrate Mapbox / Leaflet to display exact geographic pin locations for listings.
- [ ] **Search by Query**: Add live destination and country search in the search bar.
- [ ] **Booking & Reservations**: Calendar booking system with date range selection.
- [ ] **Category Filtering**: Connect the UI category buttons to query MongoDB by tag/category.
- [ ] **Payment Gateway**: Integration with Stripe or Razorpay for instant booking reservations.

---

## 📄 License & Acknowledgments

This project was built for educational and portfolio purposes as a comprehensive demonstration of full-stack web development with Node.js, Express, and MongoDB.

Feel free to star ⭐ the repository if you found this project helpful!

LIVE URL-https://project-1-mc5t.onrender.com/listings
