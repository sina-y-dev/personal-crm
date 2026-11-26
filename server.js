const express = require('express');

const db = require('./db');

const app = express();

const PORT = 3000;


app.use(express.json());
app.use(express.static('public'));

app.get('/contacts', (req, res) =>{

	const contacts = db.prepare('SELECT * FROM contacts').all();

	res.json(contacts);
});
app.get('/contacts/:id', (req, res) => {
    const id = Number(req.params.id);

    const contact = db.prepare(
        'SELECT * FROM contacts WHERE id = ?'
    ).get(id);

    if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
    }

    res.json(contact);
});

app.post('/contacts', (req, res) => {
    const result = db.prepare(
        'INSERT INTO contacts (name, email, notes, follow_up_date) VALUES (?, ?, ?, ?)'
    ).run(
        req.body.name,
        req.body.email,
        req.body.notes || null,
        req.body.follow_up_date || null
    );

    const newContact = db.prepare(
        'SELECT * FROM contacts WHERE id = ?'
    ).get(result.lastInsertRowid);

    res.status(201).json(newContact);
});

app.put('/contacts/:id', (req, res) => {
    const id = Number(req.params.id);

    const result = db.prepare(
        'UPDATE contacts SET name = ?, email = ?, notes = ?, follow_up_date = ? WHERE id = ?'
    ).run(
        req.body.name,
        req.body.email,
        req.body.notes || null,
        req.body.follow_up_date || null,
        id
    );

    if (result.changes === 0) {
        return res.status(404).json({ message: 'Contact not found' });
    }

    const updatedContact = db.prepare(
        'SELECT * FROM contacts WHERE id = ?'
    ).get(id);

    res.json(updatedContact);
});

app.delete('/contacts/:id', (req, res) => {
    const id = Number(req.params.id);

    const result = db.prepare(
        'DELETE FROM contacts WHERE id = ?'
    ).run(id);

    if (result.changes === 0) {
        return res.status(404).json({ message: 'Contact not found' });
    }

    res.json({ message: 'Contact deleted successfully' });
});
// Homepage route
app.get('/', (req, res) => {
	res.send('Welcome to Personal CRM!');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});