


const contactForm = document.getElementById('contact-form');
const contactsList = document.getElementById('contacts-list');

let editingContactId = null;

// Load and display all contacts
async function loadContacts() {
    const response = await fetch('/contacts');
    const contacts = await response.json();

    contactsList.innerHTML = '';

    contacts.forEach(contact => {
        const contactCard = document.createElement('div');

        contactCard.className = 'contact-card';

        contactCard.innerHTML = `
            <h3>${contact.name}</h3>
            <p>Email: ${contact.email}</p>
            <p>Notes: ${contact.notes || 'No notes'}</p>
            <p>Follow-up: ${contact.follow_up_date || 'No follow-up date'}</p>

            <button onclick="editContact(${contact.id})">Edit</button>
            <button onclick="deleteContact(${contact.id})">Delete</button>
        `;

        contactsList.appendChild(contactCard);
    });
}

// Add a new contact or update an existing one
contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const newContact = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        notes: document.getElementById('notes').value,
        follow_up_date: document.getElementById('follow_up_date').value
    };

    const url = editingContactId
        ? `/contacts/${editingContactId}`
        : '/contacts';

    const method = editingContactId ? 'PUT' : 'POST';

    const response = await fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(newContact)
    });

    if (response.ok) {
        contactForm.reset();
        editingContactId = null;
        loadContacts();
    }
});

// Load one contact into the form for editing
async function editContact(id) {
    const response = await fetch(`/contacts/${id}`);
    const contact = await response.json();

    editingContactId = id;

    document.getElementById('name').value = contact.name;
    document.getElementById('email').value = contact.email;
    document.getElementById('notes').value = contact.notes || '';
    document.getElementById('follow_up_date').value = contact.follow_up_date || '';
}

// Delete a contact
async function deleteContact(id) {
    const response = await fetch(`/contacts/${id}`, {
        method: 'DELETE'
    });

    if (response.ok) {
        loadContacts();
    }
}

// Load contacts when the page opens
loadContacts();
