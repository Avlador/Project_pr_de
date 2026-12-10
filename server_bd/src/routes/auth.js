const express = require('express');
const { User } = require('../models');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { login } = req.body || {};

    if (!login || typeof login !== 'string' || !login.trim()) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const user = await User.findOne({
      where: { login: login.trim() },
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    return res.status(200).json({
      id: user.id,
      login: user.login,
      fullName: user.fullName,
      role: user.role,
    });
  } catch (error) {
    console.error('POST /api/auth/login error:', error);
    return res.status(500).json({ error: 'Ошибка при выполнении входа' });
  }
});

module.exports = router;