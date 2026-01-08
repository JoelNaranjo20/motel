const path = require('path');
var Datastore = require('nedb')
var rooms, transactions, products, sales, sessions, configuration, users, business, turns

// Get data path from args or fallback to app userData
let basePath;
try {
    const userDataArg = process.argv.find(arg => arg.startsWith('--user-data-path='));
    if (userDataArg) {
        basePath = userDataArg.split('=')[1];
    } else {
        // Fallback for development if not passed
        const electron = require('electron');
        const app = electron.app || (electron.remote && electron.remote.app);
        if (app) {
            basePath = app.getPath('userData');
        } else {
            // If we are still in a renderer that doesn't have app enabled
            basePath = './';
        }
    }
} catch (e) {
    console.error("Error determining database path:", e);
    basePath = './'; // Last resort fallback
}

const dataDir = path.join(basePath, 'Data');
const fs = require('fs');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

rooms = new Datastore({ filename: path.join(dataDir, 'Rooms'), autoload: true });
transactions = new Datastore({ filename: path.join(dataDir, 'Transactions'), autoload: true });
products = new Datastore({ filename: path.join(dataDir, 'Products'), autoload: true });
sales = new Datastore({ filename: path.join(dataDir, 'Sales'), autoload: true });
sessions = new Datastore({ filename: path.join(dataDir, 'Sessions'), autoload: true });
configuration = new Datastore({ filename: path.join(dataDir, 'Configuration'), autoload: true });
users = new Datastore({ filename: path.join(dataDir, 'Users'), autoload: true })
business = new Datastore({ filename: path.join(dataDir, 'Business'), autoload: true })
turns = new Datastore({ filename: path.join(dataDir, 'Turns'), autoload: true })

transactions.ensureIndex({ fieldName: 'room_id' }, function (err) {
    if (err) console.log(err)
});

transactions.ensureIndex({ fieldName: 'session_id' }, function (err) {
    if (err) console.log(err)
})

turns.ensureIndex({ fieldName: 'session_id' }, function (err) {
    if (err) console.log(err)
})

module.exports = {
    rooms,
    transactions,
    products,
    sales,
    sessions,
    configuration,
    users,
    business,
    turns
}