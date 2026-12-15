'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('accounts', {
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
            name: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            type: {
                type: Sequelize.ENUM('checking', 'savings', 'wallet', 'digital', 'cash'),
                allowNull: false
            },
            institution: {
                type: Sequelize.STRING(100),
                allowNull: true
            },
            initial_balance: {
                type: Sequelize.DECIMAL(15, 2),
                allowNull: false,
                defaultValue: 0
            },
            status: {
                type: Sequelize.ENUM('active', 'inactive'),
                allowNull: false,
                defaultValue: 'active'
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

        await queryInterface.addIndex('accounts', ['user_id']);
    },

    async down(queryInterface) {
        await queryInterface.dropTable('accounts');
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_accounts_type";');
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_accounts_status";');
    }
};