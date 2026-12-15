const transactionService = require('../services/transactionService');

async function create(req, res) {
    const transaction = await transactionService.create(req.user.id, req.body);
    res.status(201).json(transaction);
}

async function list(req, res) {
    const result = await transactionService.list(req.user.id, req.validatedQuery);
    res.status(200).json(result);
}

async function getById(req, res) {
    const transaction = await transactionService.getById(req.user.id, req.params.id);
    res.status(200).json(transaction);
}

async function update(req, res) {
    const transaction = await transactionService.update(req.user.id, req.params.id, req.body);
    res.status(200).json(transaction);
}

async function cancel(req, res) {
    const transaction = await transactionService.cancel(req.user.id, req.params.id);
    res.status(200).json(transaction);
}

async function pay(req, res) {
    const transaction = await transactionService.pay(req.user.id, req.params.id, req.body);
    res.status(200).json(transaction);
}

async function receive(req, res) {
    const transaction = await transactionService.receive(req.user.id, req.params.id, req.body);
    res.status(200).json(transaction);
}

module.exports = { create, list, getById, update, cancel, pay, receive };