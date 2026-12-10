const { User } = require('../models');

async function authMiddleware(req, res, next) {
  try {
    const rawUserId = req.headers['x-user-id'];

    if (!rawUserId || !/^\d+$/.test(String(rawUserId).trim())) {
      return res.status(401).json({
        error: 'Требуется авторизация: передайте корректный заголовок x-user-id',
      });
    }

    const userId = Number(String(rawUserId).trim());
    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(401).json({
        error: 'Пользователь с указанным x-user-id не найден',
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({ error: 'Ошибка проверки авторизации' });
  }
}

module.exports = authMiddleware;