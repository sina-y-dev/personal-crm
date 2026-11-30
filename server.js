
const express = require('express');

const db = require('./db');

const app = express();

const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

// Get all contacts
app.get('/contacts', (req, res) => {
    const contacts = db.getContacts();

    res.json(contacts);
});

// Get one contact by ID
app.get('/contacts/:id', (req, res) => {
    const id = Number(req.params.id);

    const contacts = db.getContacts();

    const contact = contacts.find(contact => contact.id === id);

    if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
    }

    res.json(contact);
});

// Create a new contact
app.post('/contacts', (req, res) => {
    const contacts = db.getContacts();

    const newContact = {
        id: contacts.length > 0
            ? Math.max(...contacts.map(contact => contact.id)) + 1
            : 1,
        name: req.body.name,
        email: req.body.email,
        notes: req.body.notes || null,
        follow_up_date: req.body.follow_up_date || null
    };

    contacts.push(newContact);

    db.saveContacts(contacts);

    res.status(201).json(newContact);
});

// Update a contact
app.put('/contacts/:id', (req, res) => {
    const id = Number(req.params.id);

    const contacts = db.getContacts();

    const index = contacts.findIndex(contact => contact.id === id);

    if (index === -1) {
        return res.status(404).json({ message: 'Contact not found' });
    }

    contacts[index] = {
        id: id,
        name: req.body.name,
        email: req.body.email,
        notes: req.body.notes || null,
        follow_up_date: req.body.follow_up_date || null
    };

    db.saveContacts(contacts);

    res.json(contacts[index]);
});

// Delete a contact
app.delete('/contacts/:id', (req, res) => {
    const id = Number(req.params.id);

    const contacts = db.getContacts();

    const index = contacts.findIndex(contact => contact.id === id);

    if (index === -1) {
        return res.status(404).json({ message: 'Contact not found' });
    }

    contacts.splice(index, 1);

    db.saveContacts(contacts);

    res.json({ message: 'Contact deleted successfully' });
});

// Homepage route
app.get('/', (req, res) => {
    res.send('Welcome to Personal CRM!');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
