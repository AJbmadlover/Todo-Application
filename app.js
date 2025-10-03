require('dotenv').config();

const express = require('express');

const path = require('path');

const session = require('express-session');

const MongoStore = require('connect-mongo');

const morgan = require('morgan');

const helmet = require('helmet');

const logger = require('./middleware/logger');

const connectDB = require('./config/ds'); 

const authRoutes = require('./routes/auth');

const tasksRoutes = require('./routes/tasks');

const errorHandler = require('./middleware/errorHandler'); 

const expressLayouts = require('express-ejs-layouts');

const app = express();

// view engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout'); // default layout file: views/layout.ejs

// middlewares
app.use(helmet());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// logging
app.use(morgan('combined', { stream: { write: msg => logger.info(msg.trim()) } }));

// session
const MONGO_URI = process.env.MONGO_URI;
const sessionStore = MongoStore.create({
  mongoUrl: MONGO_URI,
  collectionName: 'sessions'
});

app.use(session({
  name: 'sid',
  secret: process.env.SESSION_SECRET || 'keyboard cat',
  resave: false,
  saveUninitialized: false,
  store: sessionStore,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // set to true in prod
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

// routes
app.use('/', authRoutes);        // signup/login/logout
app.use('/dashboard', tasksRoutes); // dashboard & task actions

// root route - show login/signup
app.get('/', (req, res) => {
  if (req.session?.userId) return res.redirect('/dashboard');
  res.render('index');
});

// API example to get tasks as JSON (protect)
app.get('/api/tasks', async (req, res) => {
  if (!req.session?.userId) return res.status(401).json({ error: 'Unauthorized' });
  const Task = require('./models/Task');
  const tasks = await Task.find({ userId: req.session.userId });
  res.json(tasks);
});

// error handler
app.use(errorHandler);

// connect DB if not connected (server.js will connect for production)
// For tests we will connect separately.
if (process.env.MONGO_URI && process.env.NODE_ENV !== 'test') {
  connectDB(process.env.MONGO_URI).catch(err => {
    logger.error('DB connection failed', { message: err.message });
    process.exit(1);
  });
}

module.exports = app;