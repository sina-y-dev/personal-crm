# Personal CRM

A web-based Personal Customer Relationship Management (CRM) application that allows users to manage their personal contacts.

## Features

- User registration and login
- Secure password hashing
- Session-based authentication
- Add, view, edit, and delete contacts
- Store contact names, email addresses, notes, and follow-up dates
- Separate contact data for each user
- Server-side input validation
- Protection against Cross-Site Scripting (XSS)

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- JSON file storage
- bcryptjs
- express-session

## Installation and Setup

1. Clone the repository.
2. Install dependencies:

   `npm install`

3. Create a `.env` file in the project root and add:

   `SESSION_SECRET=your_secret_key`

4. Start the application:

   `node server.js`

5. Open your browser and visit:

   `http://localhost:3000`

## Data Storage

The application uses JSON files to store user accounts and contact information.

- `users.json` stores registered user accounts.
- `contacts.json` stores contact records.

Passwords are hashed before being stored.

## Security

- Passwords are hashed using bcrypt.
- Protected routes require authentication.
- Users can only access their own contacts.
- Server-side validation checks submitted information.
- User-provided contact information is displayed safely to prevent XSS.

## Limitations

- The application currently uses local JSON file storage.
- Session data uses the default in-memory session store.
- Persistent cloud deployment requires additional configuration.

## Future Improvements

- Deploy the application online.
- Add more contact management features.
- Improve session storage and database management.