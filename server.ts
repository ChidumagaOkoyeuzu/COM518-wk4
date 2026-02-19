
import express from 'express';
const app = express();

import Database from 'better-sqlite3';
const db = new Database('wadsongs.db'); 


app.use(express.static('public'))
app.use(express.json());

app.get('/', (req,res)=> {
    res.send('Hello World from Express!');
});


app.get('/artists/:artists', (req, res) => {
    try {
        const stmt = db.prepare("SELECT * FROM wadsongs WHERE artist=?");
        const results = stmt.all(req.params.artists);
        res.json(results);
    } catch(error) {
        res.status(500).json({ error: error });
    }
});

app.get('/title/:title', (req, res) => {
    try {
        const stmt = db.prepare("SELECT * FROM wadsongs WHERE title=?");
        const results = stmt.all(req.params.title);
        res.json(results);
    } catch(error) {
        res.status(500).json({ error: error });
    }
});


app.get('/title/:title/artists/:artists', (req, res) => {
    try {
        const stmt = db.prepare("SELECT * FROM wadsongs WHERE title=? AND  artist=? ");
        const results = stmt.get(req.params.title , req.params.artists);
        res.json(results);
    } catch(error) {
        res.status(500).json({ error: error });
    }
});


app.get('/id/:id', (req, res) => {
    try {
        const stmt = db.prepare("SELECT * FROM  wadsongs WHERE id=?");
        const results = stmt.all(req.params.id);
        res.json(results);
    } catch(error) {
        res.status(500).json({ error: error });
    }
});


app.post('/song/create', (req, res) => {
    try {
        const stmt = db.prepare("INSERT INTO wadsongs(title, artist,year,downloads,price,quantity) VALUES(?,?,?,?,?,?)");
        const info = stmt.run( req.body.title, req.body.artist,req.body.year,req.body.downloads,req.body.price,req.body.quantity);
        res.json({id: info.lastInsertRowid});
    } catch(error) {
        console.log(error); 
        res.status(500).json({ error: error });
    }
});



app.post('/song/buy/:id', (req, res) => {
    try {
		const songId = req.params.id;
        const song = db.prepare("SELECT * FROM wadsongs WHERE id = ?").get(songId);
		 if (!song) {
            return res.status(404).json({ error: "Song not found" });
        }

        if (song.quantity < 1) {
            return res.status(400).json({ error: "Out of stock" });
        }
		const updateStmt = db.prepare("UPDATE wadsongs SET quantity = quantity - 1 WHERE id = ?");
        updateStmt.run(songId);
		
		const orderStmt = db.prepare("INSERT INTO orders (song_id, quantity) VALUES (?, ?)");
        const orderInfo = orderStmt.run(songId, 1);
		
		
        res.json({ order_id: orderInfo.lastInsertRowid});
    } catch(error) {
        console.log(error); 
        res.status(500).json({ error: error });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}.`);
});

