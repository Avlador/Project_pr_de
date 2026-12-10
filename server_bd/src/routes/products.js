const express = require('express');
const { Op } = require('sequelize');
const { Product, Category } = require('../models');
const {
  buildDiscountData,
  getRecentOrderedProductIds,
  getProductDiscount,
} = require('../utils/discount');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { search, categoryId, sort } = req.query;
    const where = {};

    if (search && String(search).trim()) {
      const pattern = `%${String(search).trim()}%`;
      where[Op.or] = [
        { name: { [Op.iLike]: pattern } },
        { description: { [Op.iLike]: pattern } },
      ];
    }

    if (categoryId !== undefined && String(categoryId).trim() !== '') {
      if (!/^\d+$/.test(String(categoryId).trim())) {
        return res.status(400).json({ error: 'Некорректный параметр categoryId' });
      }
      where.categoryId = Number(categoryId);
    }

    const products = await Product.findAll({
      where,
      include: [{ model: Category }],
      order: [['id', 'ASC']],
    });

    const productIds = products.map((p) => p.id);
    const recentOrderedIds = await getRecentOrderedProductIds(productIds);

    const enrichedProducts = products.map((product) => {
      const plain = product.toJSON();
      const { discountPercent, finalPrice } = buildDiscountData(
        plain.price,
        recentOrderedIds.has(plain.id)
      );

      return {
        ...plain,
        discountPercent,
        finalPrice,
      };
    });

    if (sort === 'price_asc') {
      enrichedProducts.sort((a, b) => a.finalPrice - b.finalPrice);
    } else if (sort === 'price_desc') {
      enrichedProducts.sort((a, b) => b.finalPrice - a.finalPrice);
    }

    return res.status(200).json(enrichedProducts);
  } catch (error) {
    console.error('GET /api/products error:', error);
    return res.status(500).json({ error: 'Ошибка при получении списка товаров' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({ error: 'Некорректный ID товара' });
    }

    const product = await Product.findByPk(Number(req.params.id), {
      include: [{ model: Category }],
    });

    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const plain = product.toJSON();
    const { discountPercent, finalPrice } = await getProductDiscount(
      plain.id,
      plain.price
    );

    return res.status(200).json({
      ...plain,
      discountPercent,
      finalPrice,
    });
  } catch (error) {
    console.error('GET /api/products/:id error:', error);
    return res.status(500).json({ error: 'Ошибка при получении товара' });
  }
});

module.exports = router;