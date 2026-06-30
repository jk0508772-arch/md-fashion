const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) return next();
  req.flash('error', 'Please log in to continue.');
  res.redirect('/auth/login');
};

const isAdmin = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.isAdmin) return next();
  req.flash('error', 'Access denied.');
  res.redirect('/');
};

const setLocals = (req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.cartCount = req.session.cart ? req.session.cart.reduce((a, i) => a + i.quantity, 0) : 0;
  res.locals.wishlistCount = req.session.wishlist ? req.session.wishlist.length : 0;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.info = req.flash('info');
  next();
};

module.exports = { isAuthenticated, isAdmin, setLocals };
