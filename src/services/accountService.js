//função para validar o parâmetro de ID em rotas que exigem um ID numérico positivo
const Account = require('../models/Account');
const AppError = require('../utils/AppError');
const { QueryTypes } = require('sequelize');
const sequelize = require('../config/database');
const FinancialMovement = require('../models/FinancialMovement');

async function findOwnedAccount(userId, accountId) {
    const account = await Account.findOne({
        where: { id: accountId, user_id: userId }
    });

    if (!account) {
        throw new AppError('Conta não encontrada', 404);
    }

    return account;
}

async function create(userId, { name, type, institution, initial_balance }) {
    return Account.create({
        user_id: userId,
        name,
        type,
        institution,
        initial_balance
    });
}

async function list(userId) {
    return Account.findAll({
        where: { user_id: userId },
        order: [['name', 'ASC']]
    });
}

async function getById(userId, accountId) {
    return findOwnedAccount(userId, accountId);
}

async function update(userId, accountId, { name, type, institution }) {
    const account = await findOwnedAccount(userId, accountId);

    await account.update({
        name,
        type,
        institution: institution ?? null
    });

    return account;
}

async function deactivate(userId, accountId) {
    const account = await findOwnedAccount(userId, accountId);

    await account.update({ status: 'inactive' });

    return account;
}

async function getBalance(userId, accountId) {
    await findOwnedAccount(userId, accountId);

    const [balance] = await sequelize.query(
        `SELECT
            a.id AS account_id,
            a.initial_balance,
            COALESCE(SUM(m.amount) FILTER (WHERE m.type = 'in'), 0) AS total_in,
            COALESCE(SUM(m.amount) FILTER (WHERE m.type = 'out'), 0) AS total_out,
            a.initial_balance
                + COALESCE(SUM(m.amount) FILTER (WHERE m.type = 'in'), 0)
                - COALESCE(SUM(m.amount) FILTER (WHERE m.type = 'out'), 0) AS current_balance
        FROM accounts a
        LEFT JOIN financial_movements m ON m.account_id = a.id
        WHERE a.id = :accountId AND a.user_id = :userId
        GROUP BY a.id`,
        {
            replacements: { accountId, userId },
            type: QueryTypes.SELECT
        }
    );

    return balance;
}

async function listMovements(userId, accountId, { page, limit }) {
    await findOwnedAccount(userId, accountId);

    const { rows, count } = await FinancialMovement.findAndCountAll({
        where: { account_id: accountId, user_id: userId },
        order: [['movement_date', 'DESC'], ['id', 'DESC']],
        limit,
        offset: (page - 1) * limit
    });

    return {
        data: rows,
        pagination: {
            page,
            limit,
            total: count,
            total_pages: Math.ceil(count / limit)
        }
    };
}

module.exports = { create, list, getById, update, deactivate, getBalance, listMovements };