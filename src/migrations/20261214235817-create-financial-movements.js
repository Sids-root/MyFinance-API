'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('financial_movements', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },
            user_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: 'users', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },
            account_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: 'accounts', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },
            transaction_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: 'transactions', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },
            type: {
                type: Sequelize.ENUM('in', 'out'),
                allowNull: false
            },
            amount: {
                type: Sequelize.DECIMAL(15, 2),
                allowNull: false
            },
            movement_date: {
                type: Sequelize.DATEONLY,
                allowNull: false
            },
            description: {
                type: Sequelize.STRING(255),
                allowNull: false
            },
            is_reversal: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.fn('NOW')
            }
        });

        await queryInterface.sequelize.query(
            'ALTER TABLE financial_movements ADD CONSTRAINT financial_movements_amount_positive CHECK (amount > 0);'
        );

        await queryInterface.addIndex('financial_movements', ['account_id', 'movement_date']);
        await queryInterface.addIndex('financial_movements', ['user_id']);
        await queryInterface.addIndex('financial_movements', ['transaction_id', 'is_reversal'], {
            unique: true,
            name: 'financial_movements_transaction_reversal_unique'
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable('financial_movements');
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_financial_movements_type";');
    }
};