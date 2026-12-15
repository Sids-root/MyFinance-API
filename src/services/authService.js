const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

async function register({ name, email, password, phone, birth_date }) {
    const existingUser = await User.findOne({ where: { email } });

    if (existingUser) {
        throw new AppError('E-mail já cadastrado', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);// security: 10 é o número de rounds de hashing, quanto maior, mais seguro, mas também mais lento.

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        phone,
        birth_date
    });

    const { password: _password, ...userWithoutPassword } = user.toJSON();
    return userWithoutPassword;
}

async function login({ email, password }) {
    const user = await User.findOne({ where: { email } });

    const passwordMatches = user && (await bcrypt.compare(password, user.password));

    if (!passwordMatches) {
        throw new AppError('E-mail ou senha inválidos', 401);
    }

    if (user.status !== 'active') {
        throw new AppError('Conta desativada', 403);
    }

    const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    const { password: _password, ...userWithoutPassword } = user.toJSON();
    return { token, user: userWithoutPassword };
}

async function getProfile(userId) {
    const user = await User.findByPk(userId, {
        attributes: { exclude: ['password'] }
    });

    if (!user) {
        throw new AppError('Usuário não encontrado', 404);
    }

    return user;
}

module.exports = { register, login, getProfile };