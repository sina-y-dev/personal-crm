const fs = require('fs');

const FILE = './users.json';

// Read users from JSON file
function getUsers() {
    const data = fs.readFileSync(FILE, 'utf8');
    return JSON.parse(data);
}

// Save users to JSON file
function saveUsers(users) {
    fs.writeFileSync(FILE, JSON.stringify(users, null, 2));
}

module.exports = {
    getUsers,
    saveUsers
};