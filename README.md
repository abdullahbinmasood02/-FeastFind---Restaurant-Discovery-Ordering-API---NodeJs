# FeastFind API

FeastFind is a REST API for a restaurant discovery and ordering app, built with Node.js, Express and MongoDB. Restaurant owners list their restaurants and menu items, customers find restaurants near them and review them, and a menu item can be paid for through Stripe Checkout.

## Features

- **Nearby restaurants:** find restaurants within a set distance of a point, or list them by distance from it, using MongoDB geospatial queries.
- **Accounts:** sign up, log in, change your password, reset a forgotten one through an emailed link that expires after 10 minutes, and deactivate your account. Passwords are hashed with bcrypt, and logins use JSON Web Tokens.
- **Roles:** users are customers, owners, delivery agents or admins. For example, owners and admins add restaurants and manage menu items, only customers write reviews, and only admins delete restaurants or manage users.
- **Ratings:** adding, editing or deleting a review recalculates the restaurant's average rating and review count.
- **Lists:** list endpoints support filtering, sorting, choosing fields and paging.
- **Images:** restaurant photos and profile photos are resized and saved as JPEG with Sharp.
- **Emails:** welcome and password reset emails use Pug templates and are sent with Nodemailer, through SMTP in development and SendGrid in production.
- **Payments:** creates a Stripe Checkout session for a menu item, charged in US dollars at its price minus any discount. Completed payments are not saved as orders yet.
- **Security:** Helmet headers, a limit of 100 API requests per hour from each IP address, and protection against NoSQL injection, cross-site scripting and HTTP parameter pollution.
- **Errors:** one error handler turns database and token errors into readable messages, with full details in development.

## Tech stack

Node.js, Express 4, MongoDB with Mongoose, JSON Web Tokens, bcrypt, Multer, Sharp, Nodemailer, Pug and Stripe.

## Running it locally

You need Node.js and a MongoDB database, such as a free MongoDB Atlas cluster.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Create a file called `config.env` in the project folder. It is listed in `.gitignore`, so it stays out of the repository.

   ```ini
   NODE_ENV=dev
   PORT=3000

   # The app replaces <PASSWORD> in DB with the value of PASSWORD
   DB=mongodb+srv://<username>:<PASSWORD>@<cluster>/<database>
   PASSWORD=your-database-password

   JWT_SECRET=a-long-random-string
   JWT_EXPIRES_IN=90d
   # Cookie lifetime in days
   JWT_COOKIE_EXPIRES_IN=90

   # Email in development, for example a Mailtrap inbox
   EMAIL_FROM=hello@example.com
   EMAIL_HOST=smtp.example.com
   EMAIL_PORT=587
   EMAIL_USER=your-smtp-username
   EMAIL_PASSWORD=your-smtp-password

   # Email in production (NODE_ENV=prod) goes through SendGrid
   SENDGRID_USERNAME=apikey
   SENDGRID_PASSWORD=your-sendgrid-api-key

   STRIPE_SECRET_KEY=sk_test_your-key
   ```

   `NODE_ENV` is either `dev` or `prod`. In `dev`, error responses include full details, and the signup and login responses include the token.

3. Start the server:

   ```bash
   node server.js
   ```

   You can also run `npx nodemon server.js` to restart it whenever a file changes. The API is then available at `http://localhost:3000/api/v1`.

## Using the API

Protected routes read the token from an `Authorization: Bearer <token>` header. Every route needs a logged-in user except signup, login, the two password reset routes, the restaurant list and the two distance searches.

List endpoints take query parameters for filtering, sorting, choosing fields and paging:

```
GET /api/v1/restaurants?priceRange=moderate&ratingsAverage[gte]=4&sort=-ratingsAverage&fields=name,cuisine,ratingsAverage&pages=2&limit=10
```

New restaurants are saved with `isVerified: false` and stay hidden from most lookups until that is set to `true`.

## Endpoints

All paths start with `/api/v1`. In the distance searches, `:latlng` is written as `latitude,longitude` and `:unit` is `mi` or `km`.

| Method | Path | What it does |
| --- | --- | --- |
| POST | `/users/signup` | Create an account and send a welcome email |
| POST | `/users/login` | Log in |
| POST | `/users/forgotPassword` | Email a password reset link |
| POST | `/users/resetPassword/:token` | Set a new password with the emailed token |
| GET | `/users/getMe` | Get your own profile |
| POST | `/users/updatePassword` | Change your password |
| POST | `/users/updateMe` | Update your name or email, with an optional `photo` upload |
| DELETE | `/users/deleteMe` | Deactivate your account |
| GET, POST | `/users` | List or create users (admin) |
| GET, PATCH, DELETE | `/users/:id` | Read, update or delete a user (admin) |
| GET | `/restaurants` | List restaurants |
| POST | `/restaurants` | Add a restaurant (owner, admin) |
| GET | `/restaurants/:id` | Get one restaurant with its reviews |
| PATCH | `/restaurants/:id` | Update a restaurant, with optional `imageCover` and `images` uploads |
| DELETE | `/restaurants/:id` | Delete a restaurant (admin) |
| GET | `/restaurants/within/:distance/center/:latlng/unit/:unit` | Find restaurants within a distance of a point |
| GET | `/restaurants/distances/:latlng/unit/:unit` | List restaurants by distance from a point |
| GET, POST | `/restaurants/:restaurantId/reviews` | List a restaurant's reviews, or add one (customer) |
| GET, POST | `/menuItems` | List or add menu items (owner, admin) |
| GET, PATCH, DELETE | `/menuItems/:id` | Read, update or delete a menu item (owner, admin) |
| GET, POST | `/reviews` | List reviews, or add one (customer) |
| GET, PATCH, DELETE | `/reviews/:id` | Read a review, or edit or delete it (customer) |
| GET | `/bookings/checkout-session/:menuItemId` | Create a Stripe Checkout session for a menu item |

## Project structure

```
server.js        loads config.env, connects to MongoDB and starts the server
app.js           the Express app, security middleware and routes
routes/          one router for each resource
controllers/     request handlers; factoryHandler.js holds the shared create, read, update and delete handlers
models/          Mongoose schemas for users, restaurants, menu items and reviews
utils/           error class, async error wrapper, list query features and the email sender
views/emails/    Pug templates for the emails
public/img/      uploaded restaurant and profile images
```
