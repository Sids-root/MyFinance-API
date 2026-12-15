// aquivo de migração para criar a tabela "categories" no banco de dados
'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('categories', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },
            user_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: 'users', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },
            name: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            type: {
                type: Sequelize.ENUM('income', 'expense'),
                allowNull: false
            },
            color: {
                type: Sequelize.STRING(7),
                allowNull: true
            },
            icon: {
                type: Sequelize.STRING(50),
                allowNull: true
            },
            is_default: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false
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

        await queryInterface.addIndex('categories', ['user_id']);
    },

    async down(queryInterface) {
        await queryInterface.dropTable('categories');
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_categories_type";');
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_categories_status";');
    }
};