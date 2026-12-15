const sequelize = require('../config/database');
const User = require('./User');
const Account = require('./Account');
const Category = require('./Category');
const Transaction = require('./Transaction');
const FinancialMovement = require('./FinancialMovement');

User.hasMany(Account, { foreignKey: 'user_id', as: 'accounts' });
Account.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Category, { foreignKey: 'user_id', as: 'categories' });
Category.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Transaction, { foreignKey: 'user_id', as: 'transactions' });
Transaction.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Account.hasMany(Transaction, { foreignKey: 'account_id', as: 'transactions' });
Transaction.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });

Category.hasMany(Transaction, { foreignKey: 'category_id', as: 'transactions' });
Transaction.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

User.hasMany(FinancialMovement, { foreignKey: 'user_id', as: 'movements' });
FinancialMovement.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Account.hasMany(FinancialMovement, { foreignKey: 'account_id', as: 'movements' });
FinancialMovement.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });

Transaction.hasMany(FinancialMovement, { foreignKey: 'transaction_id', as: 'movements' });
FinancialMovement.belongsTo(Transaction, { foreignKey: 'transaction_id', as: 'transaction' });

module.exports = { sequelize, User, Account, Category, Transaction, FinancialMovement };