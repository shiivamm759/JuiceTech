import Juice from '../models/Juice.js';
import { getDBStatus } from '../config/db.js';
import { mockJuices } from './mockStore.js';

/**
 * @desc    Get all juices with optional filter & search
 * @route   GET /api/juices
 * @access  Public
 */
export const getJuices = async (req, res) => {
  try {
    const { category, search, sort } = req.query;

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
        return res.json({ success: true, count: juices.length, data: juices });
      } catch (dbError) {
        console.warn('⚠️ MongoDB query issue, serving fallback data:', dbError.message);
      }
    }

    // In-Memory Fallback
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

    res.json({ success: true, count: filtered.length, data: filtered });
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

    if (getDBStatus()) {
      const juice = await Juice.findById(id);
      if (juice) return res.json({ success: true, data: juice });
    }

    const mock = mockJuices.find((j) => j._id === id);
    if (mock) {
      return res.json({ success: true, data: mock });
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

    const juiceData = {
      name,
      tagline: tagline || '',
      category: category || 'Pure Fruit',
      description,
      basePrice: Number(basePrice),
      image,
      ingredients: Array.isArray(ingredients) ? ingredients : (ingredients || '').split(',').map((s) => s.trim()).filter(Boolean),
      sizes: [
        { volume: '250ml', priceMultiplier: 0.8 },
        { volume: '500ml', priceMultiplier: 1.0 },
        { volume: '1000ml', priceMultiplier: 1.8 },
      ],
      nutrition: { calories: 110, carbs: '24g', protein: '2g', vitaminC: '80%', sugar: '16g' },
      benefits: ['100% Raw cold-pressed', 'No refined sugars', 'Fresh delivery'],
      inStock: true,
      rating: 4.8,
      isFeatured: false,
    };

    if (getDBStatus()) {
      const created = await Juice.create(juiceData);
      return res.status(201).json({ success: true, message: 'Juice product created successfully!', data: created });
    }

    const newMock = {
      _id: 'juice_' + Date.now(),
      ...juiceData,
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

    if (getDBStatus()) {
      const updated = await Juice.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
      if (updated) {
        return res.json({ success: true, message: 'Juice updated successfully.', data: updated });
      }
    }

    const index = mockJuices.findIndex((j) => j._id === id);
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

    if (getDBStatus()) {
      await Juice.findByIdAndDelete(id);
      return res.json({ success: true, message: 'Juice product removed.' });
    }

    const index = mockJuices.findIndex((j) => j._id === id);
    if (index !== -1) {
      mockJuices.splice(index, 1);
      return res.json({ success: true, message: 'Juice product removed.' });
    }

    res.status(404).json({ success: false, message: 'Juice not found.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete juice.' });
  }
};
