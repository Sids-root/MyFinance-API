const { Op } = require('sequelize');
const { sequelize, Transaction, Account, Category, FinancialMovement } = require('../models');
const AppError = require('../utils/AppError');
const { todayISO } = require('../utils/date');

const relations = [
    { model: Account, as: 'account', attributes: ['id', 'name', 'type'] },
    { model: Category, as: 'category', attributes: ['id', 'name', 'color', 'type'] }
];

async function validateAccountAndCategory(userId, accountId, categoryId, type) {
    const account = await Account.findOne({
        where: { id: accountId, user_id: userId }
    });

    if (!account) {
        throw new AppError('Conta não encontrada', 404);
    }

    if (account.status !== 'active') {
        throw new AppError('A conta está desativada', 400);
    }

    const category = await Category.findOne({
        where: {
            id: categoryId,
            [Op.or]: [{ user_id: null }, { user_id: userId }]
        }
    });

    if (!category) {
        throw new AppError('Categoria não encontrada', 404);
    }

    if (category.status !== 'active') {
        throw new AppError('A categoria está desativada', 400);
    }

    if (category.type !== type) {
        throw new AppError('O tipo da categoria não corresponde ao tipo do lançamento', 400);
    }
}

async function findOwnedTransaction(userId, transactionId) {
    const transaction = await Transaction.findOne({
        where: { id: transactionId, user_id: userId },
        include: relations
    });

    if (!transaction) {
        throw new AppError('Lançamento não encontrado', 404);
    }

    return transaction;
}

async function create(userId, data) {
    await validateAccountAndCategory(userId, data.account_id, data.category_id, data.type);

    const transaction = await Transaction.create({
        user_id: userId,
        account_id: data.account_id,
        category_id: data.category_id,
        type: data.type,
        description: data.description,
        amount: data.amount,
        competence_date: data.competence_date,
        due_date: data.due_date,
        notes: data.notes,
        status: 'pending'
    });

    return findOwnedTransaction(userId, transaction.id);
}

async function list(userId, filters) {
    const { type, status, account_id, category_id, start_date, end_date, page, limit } = filters;

    const where = { user_id: userId };

    if (type) where.type = type;
    if (account_id) where.account_id = account_id;
    if (category_id) where.category_id = category_id;

    if (status === 'overdue') {
        where.type = 'expense';
        where.status = 'pending';
        where.due_date = { [Op.lt]: todayISO() };
    } else if (status) {
        where.status = status;
    }

    if (start_date || end_date) {
        where.competence_date = {};
        if (start_date) where.competence_date[Op.gte] = start_date;
        if (end_date) where.competence_date[Op.lte] = end_date;
    }

    const { rows, count } = await Transaction.findAndCountAll({
        where,
        include: relations,
        order: [['competence_date', 'DESC'], ['id', 'DESC']],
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

async function getById(userId, transactionId) {
    return findOwnedTransaction(userId, transactionId);
}

async function update(userId, transactionId, data) {
    const transaction = await findOwnedTransaction(userId, transactionId);

    if (transaction.status !== 'pending') {
        throw new AppError('Apenas lançamentos pendentes podem ser editados', 409);
    }

    await validateAccountAndCategory(
        userId,
        data.account_id,
        data.category_id,
        transaction.type
    );

    await transaction.update({
        account_id: data.account_id,
        category_id: data.category_id,
        description: data.description,
        amount: data.amount,
        competence_date: data.competence_date,
        due_date: data.due_date ?? null,
        notes: data.notes ?? null
    });

    return findOwnedTransaction(userId, transactionId);
}

async function ensureActiveAccount(userId, accountId, dbTransaction) {
    const account = await Account.findOne({
        where: { id: accountId, user_id: userId },
        transaction: dbTransaction
    });

    if (!account) {
        throw new AppError('Conta não encontrada', 404);
    }

    if (account.status !== 'active') {
        throw new AppError('A conta está desativada', 400);
    }
}

async function settle(userId, transactionId, expectedType, { payment_date, account_id }) {
    const paymentDate = payment_date ?? todayISO();

    if (paymentDate > todayISO()) {
        throw new AppError('A data do pagamento não pode ser futura', 400);
    }

    // "t" é a transação do BANCO DE DADOS (tudo ou nada).
    // "transaction" é o LANÇAMENTO (receita ou despesa).
    await sequelize.transaction(async (t) => {
        const transaction = await Transaction.findOne({
            where: { id: transactionId, user_id: userId },
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        if (!transaction) {
            throw new AppError('Lançamento não encontrado', 404);
        }

        if (transaction.type !== expectedType) {
            throw new AppError(
                expectedType === 'expense'
                    ? 'Receitas devem ser registradas como recebidas (/receive)'
                    : 'Despesas devem ser registradas como pagas (/pay)',
                400
            );
        }

        if (transaction.status !== 'pending') {
            throw new AppError('Apenas lançamentos pendentes podem ser pagos ou recebidos', 409);
        }

        const accountId = account_id ?? transaction.account_id;
        await ensureActiveAccount(userId, accountId, t);

        await transaction.update(
            {
                status: expectedType === 'expense' ? 'paid' : 'received',
                payment_date: paymentDate,
                account_id: accountId
            },
            { transaction: t }
        );

        await FinancialMovement.create(
            {
                user_id: userId,
                account_id: accountId,
                transaction_id: transaction.id,
                type: expectedType === 'expense' ? 'out' : 'in',
                amount: transaction.amount,
                movement_date: paymentDate,
                description: transaction.description,
                is_reversal: false
            },
            { transaction: t }
        );
    });

    return findOwnedTransaction(userId, transactionId);
}

async function pay(userId, transactionId, data) {
    return settle(userId, transactionId, 'expense', data);
}

async function receive(userId, transactionId, data) {
    return settle(userId, transactionId, 'income', data);
}

async function cancel(userId, transactionId) {
    await sequelize.transaction(async (t) => {
        const transaction = await Transaction.findOne({
            where: { id: transactionId, user_id: userId },
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        if (!transaction) {
            throw new AppError('Lançamento não encontrado', 404);
        }

        if (transaction.status === 'cancelled') {
            throw new AppError('O lançamento já está cancelado', 409);
        }

        if (transaction.status === 'paid' || transaction.status === 'received') {
            await FinancialMovement.create(
                {
                    user_id: userId,
                    account_id: transaction.account_id,
                    transaction_id: transaction.id,
                    type: transaction.type === 'expense' ? 'in' : 'out',
                    amount: transaction.amount,
                    movement_date: todayISO(),
                    description: `Estorno: ${transaction.description}`.slice(0, 255),
                    is_reversal: true
                },
                { transaction: t }
            );
        }

        await transaction.update({ status: 'cancelled' }, { transaction: t });
    });

    return findOwnedTransaction(userId, transactionId);
}

module.exports = { create, list, getById, update, cancel, pay, receive };