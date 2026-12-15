// função para validar o parâmetro de ID em rotas que exigem um ID numérico positivo
const { z } = require('zod');

const idParamSchema = z.object({// Define um esquema de validação para o parâmetro de ID usando Zod
    id: z.coerce.number().int().positive('ID inválido')
});

const paginationQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20)
});

module.exports = { idParamSchema, paginationQuerySchema };

