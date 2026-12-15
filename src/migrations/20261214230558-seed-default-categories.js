// aquivo de migração para popular a tabela "categories" com categorias padrão de despesas e receitas
'use strict';

const expenseCategories = [
    ['Alimentação', '#F97316'],
    ['Moradia', '#8B5CF6'],
    ['Transporte', '#3B82F6'],
    ['Saúde', '#EF4444'],
    ['Educação', '#0EA5E9'],
    ['Lazer', '#EC4899'],
    ['Compras', '#F59E0B'],
    ['Contas domésticas', '#64748B'],
    ['Assinaturas', '#A855F7'],
    ['Viagens', '#14B8A6'],
    ['Outros', '#6B7280']
];

const incomeCategories = [
    ['Salário', '#22C55E'],
    ['Freelance', '#10B981'],
    ['Vendas', '#84CC16'],
    ['Investimentos', '#06B6D4'],
    ['Rendimentos', '#059669'],
    ['Outros', '#6B7280']
];

module.exports = {
    async up(queryInterface) {
        const now = new Date();

        const buildRow = (type) => ([name, color]) => ({
            user_id: null,
            name,
            type,
            color,
            icon: null,
            is_default: true,
            status: 'active',
            created_at: now,
            updated_at: now
        });

        await queryInterface.bulkInsert('categories', [
            ...expenseCategories.map(buildRow('expense')),
            ...incomeCategories.map(buildRow('income'))
        ]);
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete('categories', {
            user_id: null,
            is_default: true
        });
    }
};