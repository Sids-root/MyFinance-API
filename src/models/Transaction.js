const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { todayISO } = require('../utils/date');

const Transaction = sequelize.define('Transaction', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    account_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    category_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('income', 'expense'),
        allowNull: false
    },
    description: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    competence_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    due_date: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    payment_date: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('pending', 'paid', 'received', 'cancelled'),
        allowNull: false,
        defaultValue: 'pending'
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    is_overdue: {
        type: DataTypes.VIRTUAL,
        get() {
            return (
                this.type === 'expense' &&
                this.status === 'pending' &&
                Boolean(this.due_date) &&
                this.due_date < todayISO()
            );
        }
    }
}, {
    tableName: 'transactions',
    timestamps: true,
    underscored: true
});

module.exports = Transaction;