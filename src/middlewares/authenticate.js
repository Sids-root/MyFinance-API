// Middleware para autenticar usuários usando tokens JWT, garantindo que apenas usuários autorizados possam acessar determinadas rotas
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

async function authenticate(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        throw new AppError('Token não informado', 401);
    }

    const token = header.split(' ')[1];

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        throw new AppError('Token inválido ou expirado', 401);
    }

    const user = await User.findByPk(payload.id);

    if (!user || user.status !== 'active') {
        throw new AppError('Usuário não autorizado', 401);
    }

    req.user = { id: user.id, role: user.role };

    next();
}

module.exports = authenticate;