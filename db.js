const fs = require('fs');

const FILE = './contacts.json';

// Read contacts from JSON file
function getContacts() {
    const data = fs.readFileSync(FILE, 'utf8');
    return JSON.parse(data);
}

// Save contacts to JSON file
function saveContacts(contacts) {
    fs.writeFileSync(FILE, JSON.stringify(contacts, null, 2));
}

module.exports = {
    getContacts,
    saveContacts
};