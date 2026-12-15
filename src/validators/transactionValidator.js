const { z } = require('zod');

const isoDate = z.iso.date('Data inválida. Use o formato AAAA-MM-DD');

const amount = z
    .number({ error: 'O valor é obrigatório e deve ser um número' })
    .positive('O valor deve ser maior que zero')
    .multipleOf(0.01, 'O valor deve ter no máximo 2 casas decimais');

const description = z
    .string({ error: 'A descrição é obrigatória' })
    .trim()
    .min(2, 'A descrição deve ter no mínimo 2 caracteres')
    .max(255);

const createTransactionSchema = z.object({
    type: z.enum(['income', 'expense'], { error: 'O tipo deve ser income ou expense' }),
    account_id: z.number({ error: 'A conta é obrigatória' }).int().positive(),
    category_id: z.number({ error: 'A categoria é obrigatória' }).int().positive(),
    description,
    amount,
    competence_date: isoDate,
    due_date: isoDate.optional(),
    notes: z.string().trim().max(1000).optional()
});

const updateTransactionSchema = z.object({
    account_id: z.number({ error: 'A conta é obrigatória' }).int().positive(),
    category_id: z.number({ error: 'A categoria é obrigatória' }).int().positive(),
    description,
    amount,
    competence_date: isoDate,
    due_date: isoDate.nullable().optional(),
    notes: z.string().trim().max(1000).nullable().optional()
});

const listTransactionsQuerySchema = z
    .object({
        type: z.enum(['income', 'expense']).optional(),
        status: z.enum(['pending', 'paid', 'received', 'cancelled', 'overdue']).optional(),
        account_id: z.coerce.number().int().positive().optional(),
        category_id: z.coerce.number().int().positive().optional(),
        start_date: isoDate.optional(),
        end_date: isoDate.optional(),
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20)
    })
    .refine((query) => !query.start_date || !query.end_date || query.start_date <= query.end_date, {
        message: 'start_date não pode ser maior que end_date',
        path: ['start_date']
    });

    const settleTransactionSchema = z.object({
    payment_date: isoDate.optional(),
    account_id: z.number().int().positive().optional()
});

module.exports = {
    createTransactionSchema,
    updateTransactionSchema,
    listTransactionsQuerySchema,
    settleTransactionSchema
};