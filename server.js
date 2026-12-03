
require('dotenv').config();

const session = require('express-session');
const users = require('./users');
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
    }
}));

app.use(express.static('public'));

// Allowed relationship strength levels
const relationshipLevels = [
    'New connection',
    'Acquaintance',
    'Good connection',
    'Close connection'
];

// Check whether an email address is valid
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Check whether a date is a real YYYY-MM-DD date
function isValidDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(date + 'T00:00:00Z');

    return !isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date;
}

// Validate contact information
function validateContact(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return 'Invalid contact information';
    }

    const { name, email, notes, follow_up_date, relationship_strength } = body;

    if (typeof name !== 'string' || !name.trim()) {
        return 'Name is required';
    }

    if (name.trim().length > 100) {
        return 'Name cannot exceed 100 characters';
    }

    if (typeof email !== 'string' || !isValidEmail(email.trim())) {
        return 'A valid email is required';
    }

    if (email.trim().length > 254) {
        return 'Email is too long';
    }

    if (notes !== undefined && notes !== null &&
        typeof notes !== 'string') {
        return 'Notes must be text';
    }

    if (typeof notes === 'string' && notes.length > 1000) {
        return 'Notes cannot exceed 1000 characters';
    }

    if (follow_up_date !== undefined &&
        follow_up_date !== null &&
        follow_up_date !== '' &&
        (typeof follow_up_date !== 'string' ||
        !isValidDate(follow_up_date))) {
        return 'Follow-up date is invalid';
    }

    if (relationship_strength !== undefined &&
        !relationshipLevels.includes(relationship_strength)) {
        return 'Invalid relationship strength';
    }

    return null;
}

// Register a new user
app.post('/register', async (req, res) => {
    const { name, email, password } = req.body || {};

    if (typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !name.trim() || !email.trim() || !password) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    if (name.trim().length > 100 ||
        email.trim().length > 254 ||
        !isValidEmail(email.trim())) {
        return res.status(400).json({
            message: 'Please enter a valid name and email'
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: 'Password must be at least 8 characters'
        });
    }

    const allUsers = users.getUsers();

    const existingUser = allUsers.find(
        user => user.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (existingUser) {
        return res.status(409).json({
            message: 'Email is already registered'
        });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = {
        id: allUsers.length > 0
            ? Math.max(...allUsers.map(user => user.id)) + 1
            : 1,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword
    };

    allUsers.push(newUser);
    users.saveUsers(allUsers);

    res.status(201).json({
        message: 'User registered successfully'
    });
});

// Log in an existing user
app.post('/login', async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' ||
        typeof password !== 'string' ||
        !email.trim() || !password) {
        return res.status(400).json({
            message: 'Email and password are required'
        });
    }

    const allUsers = users.getUsers();

    const user = allUsers.find(
        user => user.email === email.trim().toLowerCase()
    );

    if (!user) {
        return res.status(401).json({
            message: 'Invalid email or password'
        });
    }

    const passwordMatch = await bcrypt.compare(
        password,
        user.password
    );

    if (!passwordMatch) {
        return res.status(401).json({
            message: 'Invalid email or password'
        });
    }

    req.session.userId = user.id;

    res.json({
        message: 'Login successful'
    });
});

// Log out the current user
app.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                message: 'Could not log out'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            message: 'Logged out successfully'
        });
    });
});

// Check if a user is logged in
app.get('/me', (req, res) => {
    if (!req.session.userId) {
        return res.json({ authenticated: false });
    }

    const allUsers = users.getUsers();

    const user = allUsers.find(
        user => user.id === req.session.userId
    );

    if (!user) {
        return res.json({ authenticated: false });
    }

    res.json({
        authenticated: true,
        name: user.name
    });
});

// Protect contact routes
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            message: 'Please log in first'
        });
    }

    next();
}

app.use('/contacts', requireLogin);

// Get all contacts belonging to the logged-in user
app.get('/contacts', (req, res) => {
    const contacts = db.getContacts();

    const userContacts = contacts.filter(
        contact => contact.userId === req.session.userId
    );

    res.json(userContacts);
});

// Get one contact by ID
app.get('/contacts/:id', (req, res) => {
    const id = Number(req.params.id);

    const contacts = db.getContacts();

    const contact = contacts.find(
        contact =>
            contact.id === id &&
            contact.userId === req.session.userId
    );

    if (!contact) {
        return res.status(404).json({
            message: 'Contact not found'
        });
    }

    res.json(contact);
});

// Create a new contact
app.post('/contacts', (req, res) => {
    const error = validateContact(req.body);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const contacts = db.getContacts();

    const newContact = {
        id: contacts.length > 0
            ? Math.max(...contacts.map(contact => contact.id)) + 1
            : 1,
        userId: req.session.userId,
        name: req.body.name.trim(),
        email: req.body.email.trim(),
        notes: req.body.notes || null,
        follow_up_date: req.body.follow_up_date || null,
        relationship_strength:
            req.body.relationship_strength || 'Acquaintance'
    };

    contacts.push(newContact);

    db.saveContacts(contacts);

    res.status(201).json(newContact);
});

// Update a contact
app.put('/contacts/:id', (req, res) => {
    const error = validateContact(req.body);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const id = Number(req.params.id);

    const contacts = db.getContacts();

    const index = contacts.findIndex(
        contact =>
            contact.id === id &&
            contact.userId === req.session.userId
    );

    if (index === -1) {
        return res.status(404).json({
            message: 'Contact not found'
        });
    }

    contacts[index] = {
        ...contacts[index],
        name: req.body.name.trim(),
        email: req.body.email.trim(),
        notes: req.body.notes || null,
        follow_up_date: req.body.follow_up_date || null,
        relationship_strength:
            req.body.relationship_strength === undefined
                ? contacts[index].relationship_strength || 'Acquaintance'
                : req.body.relationship_strength
    };

    db.saveContacts(contacts);

    res.json(contacts[index]);
});

// Delete a contact
app.delete('/contacts/:id', (req, res) => {
    const id = Number(req.params.id);

    const contacts = db.getContacts();

    const index = contacts.findIndex(
        contact =>
            contact.id === id &&
            contact.userId === req.session.userId
    );

    if (index === -1) {
        return res.status(404).json({
            message: 'Contact not found'
        });
    }

    contacts.splice(index, 1);

    db.saveContacts(contacts);

    res.json({
        message: 'Contact deleted successfully'
    });
});

// Homepage route
app.get('/', (req, res) => {
    res.send('Welcome to Personal CRM!');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
