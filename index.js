const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

// ---- Exercise Tracker ----

// Middlewares para leer formularios
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Base de datos en memoria
let users = [];
let exercises = [];

// Crear usuario
app.post('/api/users', (req, res) => {
  const username = req.body.username;

  const newUser = {
    username,
    _id: crypto.randomUUID()
  };

  users.push(newUser);

  res.json(newUser);
});

// Obtener todos los usuarios
app.get('/api/users', (req, res) => {
  res.json(users);
});

// Agregar ejercicio
app.post('/api/users/:_id/exercises', (req, res) => {
  const userId = req.params._id;
  const { description, duration, date } = req.body;

  const user = users.find(u => u._id === userId);
  if (!user) return res.json({ error: "User not found" });

  const exerciseDate = date ? new Date(date) : new Date();
  const exerciseObj = {
    _id: userId,
    username: user.username,
    description: description,
    duration: Number(duration),
    date: exerciseDate.toDateString()
  };

  // Guardar log (solo la parte necesaria)
  exercises.push({
    userId,
    description,
    duration: Number(duration),
    date: exerciseDate
  });

  res.json({
    username: user.username,
    description: description,
    duration: Number(duration),
    date: exerciseDate.toDateString(),
    _id: userId
  });
});

// Obtener logs de un usuario
app.get('/api/users/:_id/logs', (req, res) => {
  const userId = req.params._id;

  const { from, to, limit } = req.query;

  const user = users.find(u => u._id === userId);
  if (!user) return res.json({ error: "User not found" });

  let userLogs = exercises.filter(e => e.userId === userId);

  // Filtrar por rango de fechas
  let fromDate = from ? new Date(from) : null;
  let toDate = to ? new Date(to) : null;

  if (fromDate) {
    userLogs = userLogs.filter(e => e.date >= fromDate);
  }
  if (toDate) {
    userLogs = userLogs.filter(e => e.date <= toDate);
  }

  // Aplicar limit
  if (limit) {
    userLogs = userLogs.slice(0, Number(limit));
  }

  const logFormatted = userLogs.map(e => ({
    description: e.description,
    duration: e.duration,
    date: e.date.toDateString()
  }));

  res.json({
    username: user.username,
    count: logFormatted.length,
    _id: userId,
    log: logFormatted
  });
});




const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
