const { z } = require('zod');

const registerSchema = z.object({
    name: z.string().trim().min(3, 'O nome deve ter no mínimo 3 caracteres').max(150),
    email: z.string().trim().toLowerCase().email('E-mail inválido'),
    password: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres'),
    phone: z.string().trim().max(20).optional(),
    birth_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'A data deve estar no formato AAAA-MM-DD')
        .optional()
});

const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email('E-mail inválido'),
    password: z.string().min(1, 'A senha é obrigatória')
});

module.exports = { registerSchema, loginSchema };