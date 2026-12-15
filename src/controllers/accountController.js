// Controller para gerenciar as operações relacionadas às contas bancárias do usuário
const accountService = require('../services/accountService');

async function create(req, res) { // Cria uma nova conta bancária para o usuário autenticado
    const account = await accountService.create(req.user.id, req.body);
    res.status(201).json(account);
}

async function list(req, res) { // Lista todas as contas bancárias do usuário autenticado
    const accounts = await accountService.list(req.user.id);
    res.status(200).json(accounts);
}

async function getById(req, res) { // Obtém os detalhes de uma conta bancária específica do usuário autenticado
    const account = await accountService.getById(req.user.id, req.params.id);
    res.status(200).json(account);
}

async function update(req, res) {   // Atualiza os detalhes de uma conta bancária específica do usuário autenticado
    const account = await accountService.update(req.user.id, req.params.id, req.body);
    res.status(200).json(account);
}

async function deactivate(req, res) {  // Desativa uma conta bancária específica do usuário autenticado
    const account = await accountService.deactivate(req.user.id, req.params.id);
    res.status(200).json(account);
}

async function getBalance(req, res) {
    const balance = await accountService.getBalance(req.user.id, req.params.id);
    res.status(200).json(balance);
}

async function listMovements(req, res) {
    const result = await accountService.listMovements(
        req.user.id,
        req.params.id,
        req.validatedQuery
    );
    res.status(200).json(result);
}

module.exports = { create, list, getById, update, deactivate, getBalance, listMovements };
