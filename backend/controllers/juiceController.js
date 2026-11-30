import Juice from '../models/Juice.js';
import { getDBStatus } from '../config/db.js';
import { supabase, isSupabaseReady } from '../config/supabase.js';
import { mockJuices } from './mockStore.js';

/**
 * Helper: Map Supabase snake_case columns to camelCase for React frontend compatibility
 */
const mapSupabaseJuice = (row) => ({
  _id: row.id,
  id: row.id,
  name: row.name,
  tagline: row.tagline,
  category: row.category,
  description: row.description,
  basePrice: Number(row.base_price),
  image: row.image,
  ingredients: row.ingredients || [],
  sizes: row.sizes || [],
  nutrition: row.nutrition || {},
  benefits: row.benefits || [],
  inStock: Boolean(row.in_stock),
  rating: Number(row.rating),
  isFeatured: Boolean(row.is_featured),
  createdAt: row.created_at,
});

/**
 * @desc    Get all juices with optional filter & search
 * @route   GET /api/juices
 * @access  Public
 */
export const getJuices = async (req, res) => {
  try {
    const { category, search, sort } = req.query;

    // 1. Supabase PostgreSQL Integration
    if (isSupabaseReady()) {
      try {
        let query = supabase.from('juices').select('*');

        if (category && category !== 'All') {
          query = query.ilike('category', category);
        }
        if (search) {
          query = query.ilike('name', `%${search}%`);
        }

        if (sort === 'price-low') query = query.order('base_price', { ascending: true });
        else if (sort === 'price-high') query = query.order('base_price', { ascending: false });
        else if (sort === 'rating') query = query.order('rating', { ascending: false });
        else query = query.order('created_at', { ascending: true });

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          const mapped = data.map(mapSupabaseJuice);
          return res.json({ success: true, count: mapped.length, data: mapped, source: 'supabase' });
        }
      } catch (sbError) {
        console.warn('⚠️ Supabase juices query failed, falling back:', sbError.message);
      }
    }

    // 2. MongoDB Mongoose Integration (if available)
    if (getDBStatus()) {
      try {
        let query = {};
        if (category && category !== 'All') {
          query.category = category;
        }
        if (search) {
          query.name = { $regex: search, $options: 'i' };
        }

        let queryObj = Juice.find(query);
        if (sort === 'price-low') queryObj = queryObj.sort({ basePrice: 1 });
        else if (sort === 'price-high') queryObj = queryObj.sort({ basePrice: -1 });
        else if (sort === 'rating') queryObj = queryObj.sort({ rating: -1 });

        const juices = await queryObj;
        return res.json({ success: true, count: juices.length, data: juices, source: 'mongodb' });
      } catch (dbError) {
        console.warn('⚠️ MongoDB query issue, serving fallback data:', dbError.message);
      }
    }

    // 3. In-Memory Mock Store Fallback (Guaranteed to always work for viva)
    let filtered = [...mockJuices];
    if (category && category !== 'All') {
      filtered = filtered.filter((j) => j.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      filtered = filtered.filter((j) =>
        j.name.toLowerCase().includes(search.toLowerCase()) ||
        j.description.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (sort === 'price-low') filtered.sort((a, b) => a.basePrice - b.basePrice);
    else if (sort === 'price-high') filtered.sort((a, b) => b.basePrice - a.basePrice);
    else if (sort === 'rating') filtered.sort((a, b) => b.rating - a.rating);

    res.json({ success: true, count: filtered.length, data: filtered, source: 'fallback_memory' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch juices.', error: error.message });
  }
};

/**
 * @desc    Get single juice by ID
 * @route   GET /api/juices/:id
 * @access  Public
 */
export const getJuiceById = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Supabase Check
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase.from('juices').select('*').eq('id', id).maybeSingle();
        if (!error && data) {
          return res.json({ success: true, data: mapSupabaseJuice(data), source: 'supabase' });
        }
      } catch (err) {
        console.warn('⚠️ Supabase single juice lookup error:', err.message);
      }
    }

    // 2. MongoDB Check
    if (getDBStatus()) {
      const juice = await Juice.findById(id);
      if (juice) return res.json({ success: true, data: juice, source: 'mongodb' });
    }

    // 3. Mock Check
    const mock = mockJuices.find((j) => j._id === id || j.id === id);
    if (mock) {
      return res.json({ success: true, data: mock, source: 'fallback_memory' });
    }

    res.status(404).json({ success: false, message: 'Juice not found.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving juice details.' });
  }
};

/**
 * @desc    Create a new juice product
 * @route   POST /api/juices
 * @access  Private (Admin only)
 */
export const createJuice = async (req, res) => {
  try {
    const { name, category, description, basePrice, image, ingredients, tagline } = req.body;

    if (!name || !description || !basePrice || !image) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields.' });
    }

    const newId = 'juice_' + Date.now();
    const parsedIngredients = Array.isArray(ingredients)
      ? ingredients
      : (ingredients || '').split(',').map((s) => s.trim()).filter(Boolean);

    const sizes = [
      { volume: '250ml', priceMultiplier: 0.8 },
      { volume: '500ml', priceMultiplier: 1.0 },
      { volume: '1000ml', priceMultiplier: 1.8 },
    ];
    const nutrition = { calories: 110, carbs: '24g', protein: '2g', vitaminC: '80%', sugar: '16g' };
    const benefits = ['100% Raw cold-pressed', 'No refined sugars', 'Fresh daily delivery'];

    // 1. Supabase Create
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase.from('juices').insert([
          {
            id: newId,
            name,
            tagline: tagline || '',
            category: category || 'Pure Fruit',
            description,
            base_price: Number(basePrice),
            image,
            ingredients: parsedIngredients,
            sizes,
            nutrition,
            benefits,
            in_stock: true,
            rating: 4.8,
            is_featured: false,
          },
        ]).select().single();

        if (!error && data) {
          return res.status(201).json({
            success: true,
            message: 'Juice created in Supabase database!',
            data: mapSupabaseJuice(data),
          });
        }
      } catch (err) {
        console.warn('⚠️ Supabase create failed:', err.message);
      }
    }

    // 2. MongoDB Create
    if (getDBStatus()) {
      const created = await Juice.create({
        name,
        tagline: tagline || '',
        category: category || 'Pure Fruit',
        description,
        basePrice: Number(basePrice),
        image,
        ingredients: parsedIngredients,
        sizes,
        nutrition,
        benefits,
        inStock: true,
        rating: 4.8,
        isFeatured: false,
      });
      return res.status(201).json({ success: true, message: 'Juice product created successfully in MongoDB!', data: created });
    }

    // 3. Mock Create
    const newMock = {
      _id: newId,
      id: newId,
      name,
      tagline: tagline || '',
      category: category || 'Pure Fruit',
      description,
      basePrice: Number(basePrice),
      image,
      ingredients: parsedIngredients,
      sizes,
      nutrition,
      benefits,
      inStock: true,
      rating: 4.8,
      isFeatured: false,
    };
    mockJuices.unshift(newMock);

    res.status(201).json({ success: true, message: 'Juice created successfully (Demo Mode)!', data: newMock });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create juice product.', error: error.message });
  }
};

/**
 * @desc    Update a juice product
 * @route   PUT /api/juices/:id
 * @access  Private (Admin only)
 */
export const updateJuice = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Supabase Update
    if (isSupabaseReady()) {
      try {
        const updatePayload = {};
        if (req.body.name) updatePayload.name = req.body.name;
        if (req.body.tagline !== undefined) updatePayload.tagline = req.body.tagline;
        if (req.body.category) updatePayload.category = req.body.category;
        if (req.body.description) updatePayload.description = req.body.description;
        if (req.body.basePrice !== undefined) updatePayload.base_price = Number(req.body.basePrice);
        if (req.body.image) updatePayload.image = req.body.image;
        if (req.body.inStock !== undefined) updatePayload.in_stock = Boolean(req.body.inStock);

        const { data, error } = await supabase
          .from('juices')
          .update(updatePayload)
          .eq('id', id)
          .select()
          .maybeSingle();

        if (!error && data) {
          return res.json({ success: true, message: 'Juice updated in Supabase.', data: mapSupabaseJuice(data) });
        }
      } catch (err) {
        console.warn('⚠️ Supabase update failed:', err.message);
      }
    }

    // 2. MongoDB Update
    if (getDBStatus()) {
      const updated = await Juice.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
      if (updated) {
        return res.json({ success: true, message: 'Juice updated successfully in MongoDB.', data: updated });
      }
    }

    // 3. Mock Update
    const index = mockJuices.findIndex((j) => j._id === id || j.id === id);
    if (index !== -1) {
      mockJuices[index] = { ...mockJuices[index], ...req.body };
      return res.json({ success: true, message: 'Juice updated successfully.', data: mockJuices[index] });
    }

    res.status(404).json({ success: false, message: 'Juice not found.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update juice.' });
  }
};

/**
 * @desc    Delete a juice product
 * @route   DELETE /api/juices/:id
 * @access  Private (Admin only)
 */
export const deleteJuice = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Supabase Delete
    if (isSupabaseReady()) {
      try {
        const { error } = await supabase.from('juices').delete().eq('id', id);
        if (!error) {
          return res.json({ success: true, message: 'Juice product removed from Supabase.' });
        }
      } catch (err) {
        console.warn('⚠️ Supabase delete error:', err.message);
      }
    }

    // 2. MongoDB Delete
    if (getDBStatus()) {
      await Juice.findByIdAndDelete(id);
      return res.json({ success: true, message: 'Juice product removed from MongoDB.' });
    }

    // 3. Mock Delete
    const index = mockJuices.findIndex((j) => j._id === id || j.id === id);
    if (index !== -1) {
      mockJuices.splice(index, 1);
      return res.json({ success: true, message: 'Juice product removed.' });
    }

    res.status(404).json({ success: false, message: 'Juice not found.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete juice.' });
  }
};
