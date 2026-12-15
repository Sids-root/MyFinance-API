// Controlador para gerenciar as operações relacionadas às categorias de transações financeiras do usuário
const categoryService = require('../services/categoryService');

async function list(req, res) {
    const categories = await categoryService.list(req.user.id, req.query.type);
    res.status(200).json(categories);
}

async function create(req, res) {
    const category = await categoryService.create(req.user.id, req.body);
    res.status(201).json(category);
}

async function update(req, res) {
    const category = await categoryService.update(req.user.id, req.params.id, req.body);
    res.status(200).json(category);
}

async function deactivate(req, res) {
    const category = await categoryService.deactivate(req.user.id, req.params.id);
    res.status(200).json(category);
}

module.exports = { list, create, update, deactivate };