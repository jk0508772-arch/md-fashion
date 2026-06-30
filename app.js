require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const path = require('path');
const connectDB = require('./config/db');
const { setLocals } = require('./middleware/auth');

const app = express();

// Connect to MongoDB (non-blocking — won't crash serverless on failure)
connectDB().catch(err => console.error('DB init error:', err.message));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

app.use(session({
  secret: process.env.SESSION_SECRET || 'mdshop-secret-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === 'production'
  }
}));

app.use(flash());
app.use(setLocals);

app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/auth'));
app.use('/cart', require('./routes/cart'));
app.use('/orders', require('./routes/orders'));
app.use('/wishlist', require('./routes/wishlist'));
app.use('/admin', require('./routes/admin'));

app.use((req, res) => {
  res.status(404).render('404', { title: '404 - Page Not Found', page: '404' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('404', { title: 'Server Error', page: 'error' });
});

if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`\n🛍️  MD Shop running at http://localhost:${PORT}`);
    console.log(`📦 Admin panel: http://localhost:${PORT}/admin`);
    console.log(`🌱 Run 'npm run seed' to populate the database\n`);
  });
}

module.exports = app;
