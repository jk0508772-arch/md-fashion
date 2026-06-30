const Product = require('../models/Product');

exports.getHomePage = async (req, res) => {
  try {
    const [featured, trending, bestSellers, newArrivals] = await Promise.all([
      Product.find({ featured: true }).limit(4),
      Product.find({ trending: true }).limit(8),
      Product.find({ bestSeller: true }).limit(4),
      Product.find({ newArrival: true }).limit(4)
    ]);
    res.render('index', { title: 'MD Shop - Luxury Ladies Bags', page: 'home', featured, trending, bestSellers, newArrivals });
  } catch (err) {
    console.error(err);
    res.render('index', { title: 'MD Shop', page: 'home', featured: [], trending: [], bestSellers: [], newArrivals: [] });
  }
};

exports.getShopPage = async (req, res) => {
  try {
    const { category, sort, minPrice, maxPrice, q, page: pageNum } = req.query;
    const page = parseInt(pageNum) || 1;
    const limit = 12;
    const skip = (page - 1) * limit;

    let query = {};
    if (category && category !== 'all') query.category = category;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price-asc') sortOption = { price: 1 };
    else if (sort === 'price-desc') sortOption = { price: -1 };
    else if (sort === 'popular') sortOption = { sold: -1 };
    else if (sort === 'rating') sortOption = { ratings: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    const [products, total] = await Promise.all([
      Product.find(query).sort(sortOption).skip(skip).limit(limit),
      Product.countDocuments(query)
    ]);

    const categories = ['Handbags', 'Shoulder Bags', 'Clutches', 'Tote Bags', 'Crossbody', 'Mini Bags'];
    const totalPages = Math.ceil(total / limit);

    res.render('shop', {
      title: 'Shop - MD Shop',
      page: 'shop',
      products,
      categories,
      currentCategory: category || 'all',
      currentSort: sort || 'newest',
      minPrice: minPrice || '',
      maxPrice: maxPrice || '',
      searchQuery: q || '',
      currentPage: page,
      totalPages,
      total
    });
  } catch (err) {
    console.error(err);
    res.render('shop', { title: 'Shop', page: 'shop', products: [], categories: [], currentCategory: 'all', currentSort: 'newest', minPrice: '', maxPrice: '', searchQuery: '', currentPage: 1, totalPages: 1, total: 0 });
  }
};

exports.getProductDetail = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('reviews.user', 'name');
    if (!product) {
      req.flash('error', 'Product not found.');
      return res.redirect('/shop');
    }
    const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4);
    const wishlist = req.session.wishlist || [];
    const inWishlist = wishlist.includes(product._id.toString());
    res.render('product', { title: `${product.name} - MD Shop`, page: 'shop', product, related, inWishlist });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Product not found.');
    res.redirect('/shop');
  }
};

exports.addReview = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ success: false, message: 'Please login to leave a review.' });
    }
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const alreadyReviewed = product.reviews.find(r => r.user.toString() === req.session.user._id.toString());
    if (alreadyReviewed) return res.status(400).json({ success: false, message: 'You have already reviewed this product.' });

    product.reviews.push({ user: req.session.user._id, name: req.session.user.name, rating: Number(rating), comment });
    product.calculateRatings();
    await product.save();

    res.json({ success: true, message: 'Review added!', ratings: product.ratings, numReviews: product.numReviews });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add review.' });
  }
};

exports.getAbout = (req, res) => {
  res.render('about', { title: 'About Us - MD Shop', page: 'about' });
};

exports.getContact = (req, res) => {
  res.render('contact', { title: 'Contact Us - MD Shop', page: 'contact' });
};

exports.postContact = (req, res) => {
  const { name, email, subject, message } = req.body;
  console.log('Contact form submission:', { name, email, subject, message });
  req.flash('success', 'Thank you for your message! We will get back to you within 24 hours.');
  res.redirect('/contact');
};
