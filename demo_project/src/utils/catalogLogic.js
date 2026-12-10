// export function hasOrdersInPreviousMonth(productId, orders, today = new Date()) {
//   const prevMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
//   const targetYear = prevMonthDate.getFullYear();
//   const targetMonth = prevMonthDate.getMonth();

//   return orders.some((order) => {
//     const orderDate = new Date(order.order_date);
//     const samePrevMonth =
//       orderDate.getFullYear() === targetYear &&
//       orderDate.getMonth() === targetMonth;

//     if (!samePrevMonth) {
//       return false;
//     }

//     return order.items.some((item) => item.product_id === productId);
//   });
// }

// export function enrichProduct(product, categories, orders) {
//   const totalStock = product.variants.reduce((sum, variant) => {
//     return sum + variant.quantity;
//   }, 0);

//   const hasPrevOrders = hasOrdersInPreviousMonth(product.id, orders);
//   const discountPercent = hasPrevOrders ? 0 : 25;
//   const discountedPrice = Math.round(
//     product.base_price * (1 - discountPercent / 100)
//   );

//   const foundCategory = categories.find(
//     (category) => category.id === product.category_id
//   );

//   return {
//     ...product,
//     categoryName: foundCategory
//       ? foundCategory.name
//       : product.category_name || "Без категории",
//     totalStock,
//     stockLabel: totalStock > 5 ? "много" : "мало",
//     isLowStock: totalStock <= 3,
//     discountPercent,
//     discountedPrice,
//   };
// }

// export function calculateOrderTotal(items) {
//   return items.reduce((sum, item) => {
//     return sum + item.quantity * item.unit_price;
//   }, 0);
// }

export const ROLE_LABELS = {
  client: 'Клиент',
  manager: 'Менеджер',
  admin: 'Администратор',
};

export const ORDER_STATUS_LABELS = {
  new: 'Новый',
  completed: 'Выполнен',
  cancelled: 'Отменён',
};

export function getRoleLabel(role) {
  return ROLE_LABELS[role] || role || 'Гость';
}

export function getOrderStatusLabel(status) {
  return ORDER_STATUS_LABELS[status] || status || 'Неизвестно';
}

export function getStockStatus(stock) {
  return Number(stock) > 5 ? 'много' : 'мало';
}

export function isLowStock(stock) {
  return Number(stock) <= 3;
}

export function formatPrice(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0 ₽';
  return `${num.toLocaleString('ru-RU')} ₽`;
}

export function formatOrderDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return String(dateValue);

  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}


export function getProductImageSrc(image) {
  if (!image) return '/nofoto.png';
  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }
  const fileName = image.replace(/^\/?images\//, '').replace(/^\//, '');
  return `/${fileName}`;
}