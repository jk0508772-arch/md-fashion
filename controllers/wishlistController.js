const User = require('../models/User');

exports.getWishlist = async (req, res) => {
  try {
    const wishlistIds = req.session.wishlist || [];
    const Product = require('../models/Product');
    const products = wishlistIds.length ? await Product.find({ _id: { $in: wishlistIds } }) : [];
    res.render('wishlist', { title: 'Wishlist - MD Shop', page: 'wishlist', products });
  } catch (err) {
    req.flash('error', 'Could not load wishlist.');
    res.redirect('/');
  }
};

exports.toggleWishlist = async (req, res) => {
  try {
    const productId = req.params.id;
    let wishlist = req.session.wishlist || [];
    let action;
    if (wishlist.includes(productId)) {
      wishlist = wishlist.filter(id => id !== productId);
      action = 'removed';
    } else {
      wishlist.push(productId);
      action = 'added';
    }
    req.session.wishlist = wishlist;

    if (req.session.user) {
      const update = action === 'added'
        ? { $addToSet: { wishlist: productId } }
        : { $pull: { wishlist: productId } };
      await User.findByIdAndUpdate(req.session.user._id, update);
    }

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ success: true, action, count: wishlist.length });
    }
    req.flash('success', action === 'added' ? 'Added to wishlist!' : 'Removed from wishlist.');
    res.redirect('back');
  } catch (err) {
    res.status(500).json({ success: false });
  }
};
