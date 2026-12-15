
const { z } = require('zod');

const accountTypes = ['checking', 'savings', 'wallet', 'digital', 'cash'];

const createAccountSchema = z.object({
    name: z.string().trim().min(2, 'O nome deve ter no mínimo 2 caracteres').max(100),
    type: z.enum(accountTypes, { error: 'Tipo de conta inválido' }),
    institution: z.string().trim().max(100).optional(),
    initial_balance: z
        .number({ error: 'O saldo inicial é obrigatório e deve ser um número' })
        .multipleOf(0.01, 'O saldo deve ter no máximo 2 casas decimais')
});

const updateAccountSchema = z.object({
    name: z.string().trim().min(2, 'O nome deve ter no mínimo 2 caracteres').max(100),
    type: z.enum(accountTypes, { error: 'Tipo de conta inválido' }),
    institution: z.string().trim().max(100).nullable().optional()
});

module.exports = { createAccountSchema, updateAccountSchema };