const express = require('express');
const { sequelize, Order, Product, User, Category } = require('../models');
const authMiddleware = require('../middleware/auth');
const { getProductDiscount } = require('../utils/discount');

const router = express.Router();
const ALLOWED_STATUSES = ['new', 'completed', 'cancelled'];

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const where =
      req.user.role === 'manager' || req.user.role === 'admin'
        ? {}
        : { userId: req.user.id };

    const orders = await Order.findAll({
      where,
      include: [
        {
          model: Product,
          include: [{ model: Category }],
        },
        {
          model: User,
          attributes: ['id', 'login', 'fullName', 'role'],
        },
      ],
      order: [
        ['createdAt', 'DESC'],
        ['id', 'DESC'],
      ],
    });

    return res.status(200).json(orders);
  } catch (error) {
    console.error('GET /api/orders error:', error);
    return res.status(500).json({ error: 'Ошибка при получении заказов' });
  }
});

router.post('/', async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { productId, quantity } = req.body || {};

    const parsedProductId = Number(productId);
    const parsedQuantity = Number(quantity);

    if (
      !Number.isInteger(parsedProductId) ||
      parsedProductId < 1 ||
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1
    ) {
      await t.rollback();
      return res.status(400).json({
        error: 'Поля productId и quantity должны быть целыми числами >= 1',
      });
    }

    const product = await Product.findByPk(parsedProductId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!product) {
      await t.rollback();
      return res.status(400).json({ error: 'Указанный товар не найден' });
    }

    if (product.stock < parsedQuantity) {
      await t.rollback();
      return res.status(400).json({
        error: `Недостаточно товара на складе. Доступно: ${product.stock}`,
      });
    }

    const { discountPercent, finalPrice } = await getProductDiscount(
      product.id,
      product.price,
      t
    );

    product.stock -= parsedQuantity;
    await product.save({ transaction: t });

    const createdOrder = await Order.create(
      {
        userId: req.user.id,
        productId: product.id,
        quantity: parsedQuantity,
        totalPrice: finalPrice * parsedQuantity,
        status: 'new',
      },
      { transaction: t }
    );

    const orderWithDetails = await Order.findByPk(createdOrder.id, {
      include: [
        { model: Product },
        { model: User, attributes: ['id', 'login', 'fullName', 'role'] },
      ],
      transaction: t,
    });

    await t.commit();

    return res.status(201).json({
      ...orderWithDetails.toJSON(),
      appliedDiscountPercent: discountPercent,
      unitFinalPrice: finalPrice,
    });
  } catch (error) {
    if (!t.finished) {
      await t.rollback();
    }
    console.error('POST /api/orders error:', error);
    return res.status(500).json({ error: 'Ошибка при создании заказа' });
  }
});

router.patch('/:id', async (req, res) => {
  const t = await sequelize.transaction();

  try {
    if (!/^\d+$/.test(req.params.id)) {
      await t.rollback();
      return res.status(400).json({ error: 'Некорректный ID заказа' });
    }

    const { status } = req.body || {};

    if (!ALLOWED_STATUSES.includes(status)) {
      await t.rollback();
      return res.status(400).json({
        error: `Некорректный статус. Допустимые значения: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findByPk(Number(req.params.id), {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!order) {
      await t.rollback();
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    if (req.user.role === 'client' && order.userId !== req.user.id) {
      await t.rollback();
      return res.status(403).json({
        error: 'Клиент может изменять только собственные заказы',
      });
    }

    if (order.status === 'cancelled' && status === 'cancelled') {
      await t.rollback();
      return res.status(400).json({ error: 'Заказ уже отменён' });
    }

    if (order.status === 'cancelled' && status !== 'cancelled') {
      await t.rollback();
      return res.status(400).json({
        error: 'Нельзя изменить статус уже отменённого заказа',
      });
    }

    if (status === 'cancelled') {
      const product = await Product.findByPk(order.productId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (product) {
        product.stock += order.quantity;
        await product.save({ transaction: t });
      }
    }

    order.status = status;
    await order.save({ transaction: t });

    const updatedOrder = await Order.findByPk(order.id, {
      include: [
        { model: Product },
        { model: User, attributes: ['id', 'login', 'fullName', 'role'] },
      ],
      transaction: t,
    });

    await t.commit();
    return res.status(200).json(updatedOrder);
  } catch (error) {
    if (!t.finished) {
      await t.rollback();
    }
    console.error('PATCH /api/orders/:id error:', error);
    return res.status(500).json({ error: 'Ошибка при обновлении статуса заказа' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Удаление заказов доступно только администратору',
      });
    }

    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({ error: 'Некорректный ID заказа' });
    }

    const order = await Order.findByPk(Number(req.params.id));

    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    await order.destroy();

    return res.status(200).json({
      message: 'Заказ успешно удалён',
      deletedOrderId: order.id,
    });
  } catch (error) {
    console.error('DELETE /api/orders/:id error:', error);
    return res.status(500).json({ error: 'Ошибка при удалении заказа' });
  }
});

module.exports = router;