const express = require('express');
const app = express();
const bodyparser = require('body-parser');
const mysql = require('mysql2/promise');
const cors = require('cors');
const axios = require('axios');

app.use(bodyparser.json());
app.use(cors());

const host = 'localhost';
const port = 8001;

let users = [];
let conn = null;

//Check mySQL for port usage
const initMySQL = async () => {
    conn = await mysql.createConnection({
        host:'localhost',
        user: 'root',
        password: 'root',
        database: 'calendar_notes',
        dateStrings: true, // Prevents automatic UTC timezone conversion
        port: 3306
    })
}
const validateData_notes = (userData) => {
        let errors = [];
        if (!userData.topic) {
            errors.push('กรุณาระบุหัวข้อ');
        }
        return errors;
}
const validateData_reminders = (userData) => {
        let errors = [];
        if (!userData.topic) {
            errors.push('กรุณาระบุหัวข้อ');
        }
        return errors;
}

app.get('/calendar_notes/notes', async (req, res) => {
    try {
        const notes = await conn.query('SELECT * FROM notes');
        res.json(notes[0]);
    }
    catch (error) {
        console.error('Error fetching users:', error.message);
        res.status(500).json({error: 'Error fetching users.'});
    }
})

app.get('/calendar_notes/reminders', async (req, res) => {
    try {
        const reminders = await conn.query('SELECT * FROM reminders');
        res.json(reminders[0]);
    }
    catch (error) {
        console.error('Error fetching users:', error.message);
        res.status(500).json({error: 'Error fetching users.'});
    }
})

app.get('/calendar_notes/notes/:id', async (req, res) => {
    try {
        let id = req.params.id;

        // let selectedIndex = users.findIndex(user => (user.id == id));
        const note = await conn.query('SELECT * FROM notes WHERE id = ?', id);
        // res.json(users[selectedIndex]);

        if (note[0].length > 0){
            res.json(note[0][0]);
        }
        else {
            res.status(404).json({
                message: 'Not Found'
            })
        }
        
        }
    catch (error) {
        console.error('Error fetching users:', error.message);
        res.status(500).json({error: 'Error fetching users.'});
    }
})
app.get('/calendar_notes/reminders/:id', async (req, res) => {
    try {
        let id = req.params.id;

        // let selectedIndex = users.findIndex(user => (user.id == id));
        const reminder = await conn.query('SELECT * FROM reminders WHERE id = ?', id);
        // res.json(users[selectedIndex]);

        if (reminder[0].length > 0){
            res.json(reminder[0][0]);
        }
        else {
            res.status(404).json({
                message: 'Not Found'
            })
        }
        
        }
    catch (error) {
        console.error('Error fetching users:', error.message);
        res.status(500).json({error: 'Error fetching users.'});
    }
})

app.post('/calendar_notes/notes', async (req, res) => {
    try {
        let user = req.body;

        const errors = validateData_notes(user);
        if (errors.length > 0){
            throw {
                message: 'กรอกข้อมูลไม่ครบ',
                errors: errors
            }
        }

        const results = await conn.query('INSERT INTO notes SET ?', user);

        res.json({
            message: 'insert completed',
            data: results
        });
    }
    catch (error){
        const errorMessage = error.message || 'something wrong';
        const errors = error.errors || [];
        console.log('error message', error.message);
        res.status(500).json({
            message: errorMessage,
            errors: errors
        })
    }
});

app.post('/calendar_notes/reminders', async (req, res) => {
    try {
        let user = req.body;

        const errors = validateData_reminders(user);
        if (errors.length > 0){
            throw {
                message: 'กรอกข้อมูลไม่ครบ',
                errors: errors
            }
        }

        const results = await conn.query('INSERT INTO reminders SET ?', user);

        res.json({
            message: 'insert completed',
            data: results
        });
    }
    catch (error){
        const errorMessage = error.message || 'something wrong';
        const errors = error.errors || [];
        console.log('error message', error.message);
        res.status(500).json({
            message: errorMessage,
            errors: errors
        })
    }
});

app.put('/calendar_notes/notes/:id', async (req, res) => {
    try {
        let id = req.params.id;
        let updateUser = req.body;
  
        const note = await conn.query('UPDATE notes SET ? WHERE id = ?', [updateUser, id]);

        res.json({
            message: 'update completed',
            data: note
        });
    }
    catch (error){
        console.log('error message', error.message)
        res.status(500).json({
            message: 'something is wrong',
        })
    }
})
app.put('/calendar_notes/reminders/:id', async (req, res) => {
    try {
        let id = req.params.id;
        let updateUser = req.body;
  
        const reminder = await conn.query('UPDATE reminders SET ? WHERE id = ?', [updateUser, id]);

        res.json({
            message: 'update completed',
            data: reminder
        });
    }
    catch (error){
        console.log('error message', error.message)
        res.status(500).json({
            message: 'something is wrong',
        })
    }
})

app.delete('/calendar_notes/notes/:id', async (req, res) => {
    try {
        let id = req.params.id;

        const note = await conn.query('DELETE from notes WHERE id = ?', id);
        res.json({
            message: 'delete completed'
        })
    }
    catch (error) {
        console.log('error message', error.message)
        res.status(500).json({
            message: 'something is wrong',
        })
    }
})
app.delete('/calendar_notes/reminders/:id', async (req, res) => {
    try {
        let id = req.params.id;

        const reminder = await conn.query('DELETE from reminders WHERE id = ?', id);
        res.json({
            message: 'delete completed'
        })
    }
    catch (error) {
        console.log('error message', error.message)
        res.status(500).json({
            message: 'something is wrong',
        })
    }
})

//เชื่อมต่อ MySQL database
app.listen(port, async (req, res) => {
    await initMySQL();
    console.log('http server run at http://'+ host + ':' + port);
});