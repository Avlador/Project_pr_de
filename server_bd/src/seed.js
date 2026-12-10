const fs = require('fs');
const path = require('path');
const { sequelize, Category, User, Product, Order } = require('./models');

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

async function resetSequence(model) {
  const tableName = model.getTableName();
  await sequelize.query(
    `SELECT setval(
      pg_get_serial_sequence('"${tableName}"', 'id'),
      COALESCE((SELECT MAX(id) FROM "${tableName}"), 1),
      (SELECT COUNT(*) > 0 FROM "${tableName}")
    );`
  );
}

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const mockPath = path.resolve(
      __dirname,
      '../../demo_project/src/data/mockData.json'
    );
    const rawJson = fs.readFileSync(mockPath, 'utf-8');
    const mockData = JSON.parse(rawJson);
    const variantA = mockData.variantA;

    if (!variantA) {
      throw new Error('Секция variantA не найдена в mockData.json');
    }

   for (const cat of variantA.categories) {
      await Category.findOrCreate({
        where: { id: cat.id },
        defaults: {
          id: cat.id,
          name: cat.name,
        },
      });
    }

    for (const usr of variantA.users) {
      await User.findOrCreate({
        where: { id: usr.id },
        defaults: {
          id: usr.id,
          login: usr.login,
          fullName: usr.full_name,
          role: usr.role_code,
        },
      });
    }

    for (const prod of variantA.products) {
      const totalStock = Array.isArray(prod.variants)
        ? prod.variants.reduce((sum, v) => sum + Number(v.quantity || 0), 0)
        : 0;

      const normalizedImage =
        prod.image && String(prod.image).trim() !== '' ? prod.image : null;

      await Product.findOrCreate({
        where: { id: prod.id },
        defaults: {
          id: prod.id,
          name: prod.name,
          description: prod.description,
          manufacturerName: prod.manufacturer_name,
          composition: prod.composition,
          price: prod.base_price,
          stock: totalStock,
          image: normalizedImage,
          categoryId: prod.category_id,
        },
      });
    }


    let flatOrderId = 1;

    for (const order of variantA.orders) {
      const orderDate = order.id === 1 ? daysAgo(15) : daysAgo(60);

      for (const item of order.items) {
        await Order.findOrCreate({
          where: { id: flatOrderId },
          defaults: {
            id: flatOrderId,
            userId: order.user_id,
            productId: item.product_id,
            quantity: item.quantity,
            totalPrice: item.quantity * item.unit_price,
            status: 'completed',
            createdAt: orderDate,
          },
        });
        flatOrderId += 1;
      }
    }

    for (const model of [Category, User, Product, Order]) {
      await resetSequence(model);
    }

    console.log('База данных успешно заполнена стартовыми данными (variantA).');
  } catch (error) {
    console.error('Ошибка при заполнении БД:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

seed();