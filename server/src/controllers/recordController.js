const mongoose = require('mongoose');
const axios = require('axios');
const Record = require('../models/Record');
const asyncHandler = require('../utils/asyncHandler');

// Convert request query parameters into a MongoDB filter scoped to the current user.
const buildRecordQuery = (userId, query) => {
  const filters = { userId };

  if (query.search) {
    filters.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { artist: { $regex: query.search, $options: 'i' } },
    ];
  }

  if (query.genre) {
    filters.genre = query.genre;
  }

  if (query.condition) {
    filters.condition = query.condition;
  }

  if (query.year) {
    const parsedYear = Number(query.year);
    if (!Number.isNaN(parsedYear)) {
      filters.year = parsedYear;
    }
  }

  return filters;
};

const getRecords = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 8));
  const skip = (page - 1) * limit;

  const filters = buildRecordQuery(req.user._id, req.query);

  // Fetch page data and total count in parallel for responsive pagination.
  const [records, total] = await Promise.all([
    Record.find(filters).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Record.countDocuments(filters),
  ]);

  return res.status(200).json({
    records,
    page,
    totalPages: Math.ceil(total / limit) || 1,
    total,
  });
});

const getRecordById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid record ID');
  }

  const record = await Record.findOne({ _id: id, userId: req.user._id });
  if (!record) {
    res.status(404);
    throw new Error('Record not found');
  }

  return res.status(200).json(record);
});

const createRecord = asyncHandler(async (req, res) => {
  const record = await Record.create({
    ...req.body,
    userId: req.user._id,
  });

  return res.status(201).json(record);
});

const updateRecord = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid record ID');
  }

  const existingRecord = await Record.findOne({ _id: id, userId: req.user._id });
  if (!existingRecord) {
    res.status(404);
    throw new Error('Record not found');
  }

  Object.assign(existingRecord, req.body);
  const updatedRecord = await existingRecord.save();

  return res.status(200).json(updatedRecord);
});

const deleteRecord = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid record ID');
  }

  const record = await Record.findOne({ _id: id, userId: req.user._id });
  if (!record) {
    res.status(404);
    throw new Error('Record not found');
  }

  await record.deleteOne();

  return res.status(200).json({ message: 'Record deleted successfully' });
});

const getRecordStats = asyncHandler(async (req, res) => {
  const records = await Record.find({ userId: req.user._id });

  const totalRecords = records.length;
  const totalValue = records.reduce((sum, item) => sum + (item.price || 0), 0);

  // Build a histogram used by the dashboard cards and chart.
  const genreCount = records.reduce((acc, item) => {
    acc[item.genre] = (acc[item.genre] || 0) + 1;
    return acc;
  }, {});

  const mostFrequentGenre =
    Object.entries(genreCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  return res.status(200).json({
    totalRecords,
    totalValue,
    mostFrequentGenre,
    genreBreakdown: genreCount,
  });
});

const searchDiscogs = asyncHandler(async (req, res) => {
  const { query } = req.query;
  if (!query) {
    res.status(400);
    throw new Error('Query is required for Discogs search');
  }

  if (!process.env.DISCOGS_TOKEN) {
    return res.status(200).json({
      results: [],
      message: 'Discogs token not configured, returning empty results',
    });
  }

  const response = await axios.get('https://api.discogs.com/database/search', {
    params: {
      q: query,
      type: 'release',
      token: process.env.DISCOGS_TOKEN,
      per_page: 5,
    },
  });

  const results = (response.data.results || []).map((item) => ({
    title: item.title || '',
    year: item.year || '',
    genre: item.genre?.[0] || '',
    coverImage: item.cover_image || '',
  }));

  return res.status(200).json({ results });
});

module.exports = {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
  getRecordStats,
  searchDiscogs,
};
