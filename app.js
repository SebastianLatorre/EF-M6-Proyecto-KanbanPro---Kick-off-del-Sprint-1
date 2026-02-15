const express = require('express');
const hbs = require('hbs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));
hbs.registerPartials(path.join(__dirname, 'views', 'partials'));

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// Helpers
const getData = () => {
    const data = fs.readFileSync(path.join(__dirname, 'data.json'), 'utf-8');
    return JSON.parse(data);
};

const saveData = (data) => {
    fs.writeFileSync(path.join(__dirname, 'data.json'), JSON.stringify(data, null, 2));
};

// Routes
app.get('/', (req, res) => {
    res.render('home', { title: 'Bienvenido a KanbanPro' });
});

app.get('/register', (req, res) => {
    res.render('register', { title: 'Registro' });
});

app.get('/login', (req, res) => {
    res.render('login', { title: 'Iniciar Sesión' });
});

app.get('/dashboard', (req, res) => {
    const data = getData();
    res.render('dashboard', { 
        title: 'Dashboard - KanbanPro',
        project: data.boards[0] 
    });
});

app.post('/nueva-tarjeta', (req, res) => {
    const { listId, title } = req.body;
    if (!title || !listId) {
        return res.status(400).send('Título y ID de lista requeridos');
    }

    const data = getData();
    const board = data.boards[0];
    const list = board.lists.find(l => l.id === listId);

    if (list) {
        const newCard = {
            id: Date.now(),
            title: title
        };
        list.cards.push(newCard);
        saveData(data);
    }

    res.redirect('/dashboard');
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
