const { DataTypes } = require('sequelize'); // Importa o DataTypes do Sequelize para definir os tipos de dados dos campos do modelo
const sequelize = require('../config/database');

const Account = sequelize.define('Account', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('checking', 'savings', 'wallet', 'digital', 'cash'),
        allowNull: false
    },
    institution: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    initial_balance: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0
    },
    status: {
        type: DataTypes.ENUM('active', 'inactive'),
        allowNull: false,
        defaultValue: 'active'
    }
}, {
    tableName: 'accounts',
    timestamps: true,
    underscored: true
});

module.exports = Account;