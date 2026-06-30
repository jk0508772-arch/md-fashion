const Order = require('../models/Order');
const Product = require('../models/Product');

exports.getCheckout = (req, res) => {
  const cart = req.session.cart || [];
  if (cart.length === 0) {
    req.flash('info', 'Your cart is empty.');
    return res.redirect('/cart');
  }
  const itemsPrice = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingPrice = itemsPrice >= 100 ? 0 : 10;
  const taxPrice = parseFloat((itemsPrice * 0.05).toFixed(2));
  const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));
  res.render('checkout', {
    title: 'Checkout - MD Shop',
    page: 'checkout',
    cart,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    user: req.session.user || null
  });
};

exports.placeOrder = async (req, res) => {
  try {
    const cart = req.session.cart || [];
    if (cart.length === 0) {
      req.flash('error', 'Your cart is empty.');
      return res.redirect('/cart');
    }
    const { fullName, phone, address, city, state, postalCode, country, paymentMethod, notes } = req.body;
    const itemsPrice = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shippingPrice = itemsPrice >= 100 ? 0 : 10;
    const taxPrice = parseFloat((itemsPrice * 0.05).toFixed(2));
    const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));

    const order = await Order.create({
      user: req.session.user ? req.session.user._id : null,
      guestEmail: !req.session.user ? req.body.email : null,
      orderItems: cart.map(i => ({
        product: i.productId,
        name: i.name,
        image: i.image,
        price: i.price,
        quantity: i.quantity
      })),
      shippingAddress: { fullName, phone, address, city, state, postalCode, country: country || 'Pakistan' },
      paymentMethod: paymentMethod || 'Cash on Delivery',
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      notes
    });

    for (const item of cart) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity, sold: item.quantity }
      });
    }

    req.session.cart = [];
    req.session.lastOrderId = order._id.toString();
    res.redirect(`/orders/confirmation/${order._id}`);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Order placement failed. Please try again.');
    res.redirect('/checkout');
  }
};

exports.getOrderConfirmation = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      req.flash('error', 'Order not found.');
      return res.redirect('/');
    }
    res.render('order-confirmation', { title: 'Order Confirmed - MD Shop', page: 'order', order });
  } catch (err) {
    req.flash('error', 'Order not found.');
    res.redirect('/');
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.session.user._id }).sort({ createdAt: -1 });
    res.render('my-orders', { title: 'My Orders - MD Shop', page: 'account', orders });
  } catch (err) {
    req.flash('error', 'Could not load orders.');
    res.redirect('/');
  }
};
