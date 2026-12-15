// Middleware para validar os dados de entrada usando o Zod, garantindo que os dados enviados pelo usuário estejam corretos antes de serem processados
const validate = (schema, source = 'body') => (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});

    if (!result.success) {
        return res.status(400).json({
            message: 'Dados inválidos',
            errors: result.error.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message
            }))
        });
    }

    if (source === 'query') {
        req.validatedQuery = result.data;
    } else {
        req[source] = result.data;
    }

    next();
};

module.exports = validate;