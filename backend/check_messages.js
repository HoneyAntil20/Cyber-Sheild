const { db } = require('./db');
db.all('SELECT * FROM messages ORDER BY id DESC LIMIT 10', [], (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log(JSON.stringify(rows, null, 2));
    }
    process.exit(0);
});
