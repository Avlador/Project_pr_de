const { Op } = require('sequelize');
const { Order } = require('../models');

const DISCOUNT_PERCENT = 25;
const DAYS_WINDOW = 30;

function getMonthAgoDate() {
  const date = new Date();
  date.setDate(date.getDate() - DAYS_WINDOW);
  return date;
}

function buildDiscountData(price, hasRecentOrder) {
  const discountPercent = hasRecentOrder ? 0 : DISCOUNT_PERCENT;
  const finalPrice = hasRecentOrder ? price : Math.round(price * 0.75);

  return {
    discountPercent,
    finalPrice,
  };
}

/**
 * Возвращает Set с productId товаров, у которых за последние 30 дней
 * был хотя бы один неотменённый заказ.
 */
async function getRecentOrderedProductIds(productIds, transaction) {
  if (!productIds.length) {
    return new Set();
  }

  const monthAgo = getMonthAgoDate();

  const recentOrders = await Order.findAll({
    attributes: ['productId'],
    where: {
      productId: { [Op.in]: productIds },
      status: { [Op.ne]: 'cancelled' },
      createdAt: { [Op.gte]: monthAgo },
    },
    group: ['productId'],
    transaction,
  });

  return new Set(recentOrders.map((order) => order.productId));
}

/**
 * Расчёт скидки для одного товара.
 */
async function getProductDiscount(productId, price, transaction) {
  const monthAgo = getMonthAgoDate();

  const recentOrder = await Order.findOne({
    attributes: ['id'],
    where: {
      productId,
      status: { [Op.ne]: 'cancelled' },
      createdAt: { [Op.gte]: monthAgo },
    },
    transaction,
  });

  return buildDiscountData(price, Boolean(recentOrder));
}

module.exports = {
  buildDiscountData,
  getRecentOrderedProductIds,
  getProductDiscount,
};