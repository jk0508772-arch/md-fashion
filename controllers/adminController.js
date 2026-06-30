const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

exports.getDashboard = async (req, res) => {
  try {
    const [productCount, orderCount, userCount, orders] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email')
    ]);
    const revenue = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const totalRevenue = revenue[0]?.total || 0;
    res.render('admin/dashboard', {
      title: 'Admin Dashboard - MD Shop',
      page: 'admin',
      productCount, orderCount, userCount, totalRevenue, recentOrders: orders
    });
  } catch (err) {
    console.error(err);
    res.render('admin/dashboard', { title: 'Admin Dashboard', page: 'admin', productCount: 0, orderCount: 0, userCount: 0, totalRevenue: 0, recentOrders: [] });
  }
};

exports.getProducts = async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.render('admin/products', { title: 'Manage Products', page: 'admin', products });
};

exports.getAddProduct = (req, res) => {
  const categories = ['Handbags', 'Shoulder Bags', 'Clutches', 'Tote Bags', 'Crossbody', 'Mini Bags'];
  res.render('admin/add-product', { title: 'Add Product', page: 'admin', categories, product: null });
};

exports.postAddProduct = async (req, res) => {
  try {
    const { name, description, price, discountPrice, category, stock, color, material, images, featured, trending, bestSeller, newArrival, tags } = req.body;
    const imageArray = typeof images === 'string' ? images.split('\n').map(s => s.trim()).filter(Boolean) : [];
    await Product.create({
      name, description,
      price: parseFloat(price),
      discountPrice: discountPrice ? parseFloat(discountPrice) : null,
      category, stock: parseInt(stock) || 10,
      color, material,
      images: imageArray,
      featured: !!featured, trending: !!trending,
      bestSeller: !!bestSeller, newArrival: !!newArrival,
      tags: tags ? tags.split(',').map(t => t.trim()) : []
    });
    req.flash('success', 'Product added successfully!');
    res.redirect('/admin/products');
  } catch (err) {
    req.flash('error', 'Failed to add product: ' + err.message);
    res.redirect('/admin/products/add');
  }
};

exports.getEditProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { req.flash('error', 'Product not found.'); return res.redirect('/admin/products'); }
  const categories = ['Handbags', 'Shoulder Bags', 'Clutches', 'Tote Bags', 'Crossbody', 'Mini Bags'];
  res.render('admin/add-product', { title: 'Edit Product', page: 'admin', categories, product });
};

exports.putEditProduct = async (req, res) => {
  try {
    const { name, description, price, discountPrice, category, stock, color, material, images, featured, trending, bestSeller, newArrival, tags } = req.body;
    const imageArray = typeof images === 'string' ? images.split('\n').map(s => s.trim()).filter(Boolean) : [];
    await Product.findByIdAndUpdate(req.params.id, {
      name, description,
      price: parseFloat(price),
      discountPrice: discountPrice ? parseFloat(discountPrice) : null,
      category, stock: parseInt(stock) || 10,
      color, material,
      images: imageArray,
      featured: !!featured, trending: !!trending,
      bestSeller: !!bestSeller, newArrival: !!newArrival,
      tags: tags ? tags.split(',').map(t => t.trim()) : []
    });
    req.flash('success', 'Product updated successfully!');
    res.redirect('/admin/products');
  } catch (err) {
    req.flash('error', 'Failed to update product.');
    res.redirect('/admin/products');
  }
};

exports.deleteProduct = async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  req.flash('success', 'Product deleted.');
  res.redirect('/admin/products');
};

exports.getOrders = async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).populate('user', 'name email');
  res.render('admin/orders', { title: 'Manage Orders', page: 'admin', orders });
};

exports.updateOrderStatus = async (req, res) => {
  await Order.findByIdAndUpdate(req.params.id, { orderStatus: req.body.status });
  req.flash('success', 'Order status updated.');
  res.redirect('/admin/orders');
};
