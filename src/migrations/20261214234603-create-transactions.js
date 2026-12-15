// aquivo de migração para criar a tabela "transactions" no banco de dados
'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('transactions', {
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
            category_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: 'categories', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },
            type: {
                type: Sequelize.ENUM('income', 'expense'),
                allowNull: false
            },
            description: {
                type: Sequelize.STRING(255),
                allowNull: false
            },
            amount: {
                type: Sequelize.DECIMAL(15, 2),
                allowNull: false
            },
            competence_date: {
                type: Sequelize.DATEONLY,
                allowNull: false
            },
            due_date: {
                type: Sequelize.DATEONLY,
                allowNull: true
            },
            payment_date: {
                type: Sequelize.DATEONLY,
                allowNull: true
            },
            status: {
                type: Sequelize.ENUM('pending', 'paid', 'received', 'cancelled'),
                allowNull: false,
                defaultValue: 'pending'
            },
            notes: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.fn('NOW')
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.fn('NOW')
            }
        });

        await queryInterface.sequelize.query(
            'ALTER TABLE transactions ADD CONSTRAINT transactions_amount_positive CHECK (amount > 0);'
        );

        await queryInterface.addIndex('transactions', ['user_id', 'competence_date']);
        await queryInterface.addIndex('transactions', ['user_id', 'status']);
        await queryInterface.addIndex('transactions', ['account_id']);
        await queryInterface.addIndex('transactions', ['category_id']);
    },

    async down(queryInterface) {
        await queryInterface.dropTable('transactions');
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_transactions_type";');
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_transactions_status";');
    }
};