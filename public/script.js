
const contactForm = document.getElementById('contact-form');
const contactsList = document.getElementById('contacts-list');

const authSection = document.getElementById('auth-section');
const crmSection = document.getElementById('crm-section');

const registerForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');
const logoutButton = document.getElementById('logout-button');
const authMessage = document.getElementById('auth-message');

const relationshipStrengthInput = document.getElementById('relationship_strength');

let editingContactId = null;

// Show the CRM after login
function showCRM() {
    authSection.hidden = true;
    crmSection.hidden = false;
}

// Show the login and registration forms
function showAuth() {
    authSection.hidden = false;
    crmSection.hidden = true;
}

// Register a new user
registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const newUser = {
        name: document.getElementById('register-name').value,
        email: document.getElementById('register-email').value,
        password: document.getElementById('register-password').value
    };

    const response = await fetch('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
    });

    const result = await response.json();

    authMessage.textContent = result.message;

    if (response.ok) {
        registerForm.reset();
    }
});

// Log in an existing user
loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const credentials = {
        email: document.getElementById('login-email').value,
        password: document.getElementById('login-password').value
    };

    const response = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
    });

    const result = await response.json();

    authMessage.textContent = result.message;

    if (response.ok) {
        loginForm.reset();
        showCRM();
        loadContacts();
    }
});

// Log out
logoutButton.addEventListener('click', async () => {
    await fetch('/logout', { method: 'POST' });

    contactsList.innerHTML = '';
    contactForm.reset();
    editingContactId = null;

    showAuth();
    authMessage.textContent = 'You have logged out.';
});

// Load and display contacts
async function loadContacts() {
    const response = await fetch('/contacts');

    if (!response.ok) return;

    const contacts = await response.json();

    contactsList.innerHTML = '';

    contacts.forEach(contact => {
        const contactCard = document.createElement('div');
        contactCard.className = 'contact-card';

        const name = document.createElement('h3');
        name.textContent = contact.name;

        const email = document.createElement('p');
        email.textContent = `Email: ${contact.email}`;

        const notes = document.createElement('p');
        notes.textContent = `Notes: ${contact.notes || 'No notes'}`;

        const followUp = document.createElement('p');
        followUp.textContent = `Follow-up: ${contact.follow_up_date || 'No follow-up date'}`;

        const relationshipStrength = document.createElement('p');
        relationshipStrength.textContent =
            `Relationship Strength: ${contact.relationship_strength || 'Acquaintance'}`;

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => editContact(contact.id));

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener('click', () => deleteContact(contact.id));

        contactCard.append(
            name,
            email,
            notes,
            followUp,
            relationshipStrength,
            editButton,
            deleteButton
        );

        contactsList.appendChild(contactCard);
    });
}

// Add or update a contact
contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const newContact = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        notes: document.getElementById('notes').value,
        follow_up_date: document.getElementById('follow_up_date').value,
        relationship_strength: relationshipStrengthInput.value
    };

    const url = editingContactId
        ? `/contacts/${editingContactId}`
        : '/contacts';

    const method = editingContactId ? 'PUT' : 'POST';

    const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newContact)
    });

    if (response.ok) {
        contactForm.reset();
        editingContactId = null;
        relationshipStrengthInput.value = 'Acquaintance';
        loadContacts();
    }
});

// Load a contact into the form for editing
async function editContact(id) {
    const response = await fetch(`/contacts/${id}`);

    if (!response.ok) return;

    const contact = await response.json();

    editingContactId = id;

    document.getElementById('name').value = contact.name;
    document.getElementById('email').value = contact.email;
    document.getElementById('notes').value = contact.notes || '';
    document.getElementById('follow_up_date').value = contact.follow_up_date || '';
    relationshipStrengthInput.value =
        contact.relationship_strength || 'Acquaintance';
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

// Check whether the visitor is already logged in
async function checkLogin() {
    const response = await fetch('/me');
    const result = await response.json();

    if (result.authenticated) {
        showCRM();
        loadContacts();
    } else {
        showAuth();
    }
}

checkLogin();
