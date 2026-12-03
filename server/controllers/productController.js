import mongoose from 'mongoose';
import Product from '../models/Product.js';

const SORT_OPTIONS = {
  featured: { featured: -1, rating: -1, createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1, numReviews: -1 },
  newest: { createdAt: -1 }
};

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getProducts(req, res, next) {
  try {
    const {
      category,
      search,
      sort = 'featured',
      minPrice,
      maxPrice,
      inStock,
      page = 1,
      limit = 12
    } = req.query;

    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [
        { name: regex },
        { brand: regex },
        { description: regex },
        { category: regex }
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        filter.price.$lte = Number(maxPrice);
      }
    }

    if (inStock === 'true') {
      filter.countInStock = { $gt: 0 };
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(48, Math.max(1, Number(limit) || 12));
    const sortQuery = SORT_OPTIONS[sort] || SORT_OPTIONS.featured;

    const [products, total, categories] = await Promise.all([
      Product.find(filter)
        .sort(sortQuery)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Product.countDocuments(filter),
      Product.distinct('category')
    ]);

    res.json({
      products,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      total,
      categories: categories.sort()
    });
  } catch (err) {
    next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const product = await Product.findOne(query);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }

    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function createProductReview(req, res, next) {
  try {
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || '').trim();

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      res.status(400);
      throw new Error('Rating must be a number between 1 and 5.');
    }
    if (!comment) {
      res.status(400);
      throw new Error('Review comment is required.');
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }

    const existing = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (existing) {
      existing.rating = rating;
      existing.comment = comment;
      existing.name = req.user.name;
    } else {
      product.reviews.push({
        user: req.user._id,
        name: req.user.name,
        rating,
        comment
      });
    }

    product.numReviews = product.reviews.length;
    const avg =
      product.reviews.reduce((sum, item) => sum + item.rating, 0) / product.numReviews;
    product.rating = Math.round(avg * 10) / 10;

    await product.save();
    res.status(existing ? 200 : 201).json({ product });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }
    res.json({ message: 'Product removed.' });
  } catch (err) {
    next(err);
  }
}
