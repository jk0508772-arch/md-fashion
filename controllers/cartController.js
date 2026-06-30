const Product = require('../models/Product');

const getCart = (req) => req.session.cart || [];

exports.getCart = (req, res) => {
  const cart = getCart(req);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  res.render('cart', { title: 'Your Cart - MD Shop', page: 'cart', cart, total, itemCount });
};

exports.addToCart = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      req.flash('error', 'Product not found.');
      return res.redirect('/shop');
    }
    if (product.stock < 1) {
      req.flash('error', 'This item is out of stock.');
      return res.redirect(`/product/${product._id}`);
    }

    const cart = getCart(req);
    const existingIndex = cart.findIndex(i => i.productId === product._id.toString());
    const qty = parseInt(req.body.quantity) || 1;

    if (existingIndex > -1) {
      cart[existingIndex].quantity = Math.min(cart[existingIndex].quantity + qty, product.stock);
    } else {
      cart.push({
        productId: product._id.toString(),
        name: product.name,
        price: product.discountPrice || product.price,
        image: product.images[0] || '',
        category: product.category,
        quantity: qty,
        stock: product.stock
      });
    }
    req.session.cart = cart;
    req.flash('success', `"${product.name}" added to your cart!`);

    const redirectTo = req.body.redirect || req.get('Referer') || '/cart';
    res.redirect(redirectTo);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Could not add item to cart.');
    res.redirect('/shop');
  }
};

exports.removeFromCart = (req, res) => {
  const cart = getCart(req);
  req.session.cart = cart.filter(i => i.productId !== req.params.id);
  req.flash('success', 'Item removed from cart.');
  res.redirect('/cart');
};

exports.updateCart = (req, res) => {
  const cart = getCart(req);
  const { quantity } = req.body;
  const index = cart.findIndex(i => i.productId === req.params.id);
  if (index > -1) {
    const qty = parseInt(quantity);
    if (qty < 1) {
      cart.splice(index, 1);
    } else {
      cart[index].quantity = Math.min(qty, cart[index].stock);
    }
  }
  req.session.cart = cart;
  res.redirect('/cart');
};

exports.clearCart = (req, res) => {
  req.session.cart = [];
  res.redirect('/cart');
};
