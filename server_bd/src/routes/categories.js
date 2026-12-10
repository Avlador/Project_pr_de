const express = require('express');
const { Category } = require('../models');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [['id', 'ASC']],
    });

    return res.status(200).json(categories);
  } catch (error) {
    console.error('GET /api/categories error:', error);
    return res.status(500).json({ error: 'Ошибка при получении категорий' });
  }
});

module.exports = router;