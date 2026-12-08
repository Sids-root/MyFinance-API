const bcrypt = require('bcrypt');
const User = require('../models/User');
const AppError = require('../utils/AppError');

async function register({ name, email, password, phone, birth_date }) {
    const existingUser = await User.findOne({ where: { email } });

    if (existingUser) {
        throw new AppError('E-mail já cadastrado', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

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

module.exports = { register };