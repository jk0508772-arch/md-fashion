const User = require('../models/User');

exports.getLogin = (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('login', { title: 'Login - MD Shop', page: 'login' });
};

exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/auth/login');
    }
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin
    };
    req.flash('success', `Welcome back, ${user.name}!`);
    const redirectTo = req.session.returnTo || '/';
    delete req.session.returnTo;
    res.redirect(redirectTo);
  } catch (err) {
    req.flash('error', 'Something went wrong. Please try again.');
    res.redirect('/auth/login');
  }
};

exports.getRegister = (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('register', { title: 'Sign Up - MD Shop', page: 'register' });
};

exports.postRegister = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;
    if (password !== confirmPassword) {
      req.flash('error', 'Passwords do not match.');
      return res.redirect('/auth/register');
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash('error', 'An account with this email already exists.');
      return res.redirect('/auth/register');
    }
    const user = await User.create({ name, email, password });
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin
    };
    req.flash('success', `Welcome to MD Shop, ${user.name}! Your account has been created.`);
    res.redirect('/');
  } catch (err) {
    req.flash('error', 'Registration failed. Please try again.');
    res.redirect('/auth/register');
  }
};

exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect('/');
};
