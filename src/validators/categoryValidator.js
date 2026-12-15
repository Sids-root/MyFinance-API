// Validador para as categorias de transações financeiras, garantindo que os dados enviados pelo usuário estejam corretos antes de serem processados
const { z } = require('zod');

const hexColor = z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'A cor deve estar no formato hexadecimal, como #FF9900');

const createCategorySchema = z.object({
    name: z.string().trim().min(2, 'O nome deve ter no mínimo 2 caracteres').max(100),
    type: z.enum(['income', 'expense'], { error: 'O tipo deve ser income ou expense' }),
    color: hexColor.optional(),
    icon: z.string().trim().max(50).optional()
});

const updateCategorySchema = z.object({
    name: z.string().trim().min(2, 'O nome deve ter no mínimo 2 caracteres').max(100),
    color: hexColor.nullable().optional(),
    icon: z.string().trim().max(50).nullable().optional()
});

module.exports = { createCategorySchema, updateCategorySchema };