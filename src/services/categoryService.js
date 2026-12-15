// Serviço para gerenciar as operações relacionadas às categorias de transações financeiras do usuário
const { Op, fn, col, where } = require('sequelize');
const Category = require('../models/Category');
const AppError = require('../utils/AppError');

const CATEGORY_TYPES = ['income', 'expense'];

async function ensureNameAvailable(userId, name, type, ignoreId) {
    const conditions = [
        where(fn('lower', col('name')), name.toLowerCase()),
        { type },
        { [Op.or]: [{ user_id: null }, { user_id: userId }] }
    ];

    if (ignoreId) {
        conditions.push({ id: { [Op.ne]: ignoreId } });
    }

    const existing = await Category.findOne({ where: { [Op.and]: conditions } });

    if (existing) {
        throw new AppError('Já existe uma categoria com esse nome para este tipo', 409);
    }
}

async function findEditableCategory(userId, categoryId) {
    const category = await Category.findOne({
        where: {
            id: categoryId,
            [Op.or]: [{ user_id: null }, { user_id: userId }]
        }
    });

    if (!category) {
        throw new AppError('Categoria não encontrada', 404);
    }

    if (category.is_default) {
        throw new AppError('Categorias padrão não podem ser alteradas', 403);
    }

    return category;
}

async function list(userId, type) {
    if (type !== undefined && !CATEGORY_TYPES.includes(type)) {
        throw new AppError('Tipo inválido. Use income ou expense', 400);
    }

    const filters = { [Op.or]: [{ user_id: null }, { user_id: userId }] };

    if (type) {
        filters.type = type;
    }

    return Category.findAll({
        where: filters,
        order: [['is_default', 'DESC'], ['name', 'ASC']]
    });
}

async function create(userId, { name, type, color, icon }) {
    await ensureNameAvailable(userId, name, type);

    return Category.create({
        user_id: userId,
        name,
        type,
        color,
        icon,
        is_default: false
    });
}

async function update(userId, categoryId, { name, color, icon }) {
    const category = await findEditableCategory(userId, categoryId);

    await ensureNameAvailable(userId, name, category.type, category.id);

    await category.update({
        name,
        color: color ?? null,
        icon: icon ?? null
    });

    return category;
}

async function deactivate(userId, categoryId) {
    const category = await findEditableCategory(userId, categoryId);

    await category.update({ status: 'inactive' });

    return category;
}

module.exports = { list, create, update, deactivate };