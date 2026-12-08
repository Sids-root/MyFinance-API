module.exports = (err, req, res, next) => {
    if (err.statusCode) {
        return res.status(err.statusCode).json({ message: err.message });
    }

    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ message: 'Registro já existe' });
    }

    console.error(err);
    res.status(500).json({ message: 'Erro interno do servidor' });
};