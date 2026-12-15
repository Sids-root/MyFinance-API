const { Router } = require('express');
const accountController = require('../controllers/accountController');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');
const { idParamSchema, paginationQuerySchema } = require('../validators/commonValidator');
const { createAccountSchema, updateAccountSchema } = require('../validators/accountValidator');

const router = Router();

router.use(authenticate);

router.get('/', accountController.list);
router.get('/:id', validate(idParamSchema, 'params'), accountController.getById);
router.post('/', validate(createAccountSchema), accountController.create);
router.put(
    '/:id',
    validate(idParamSchema, 'params'),
    validate(updateAccountSchema),
    accountController.update
);

router.get('/:id/balance', validate(idParamSchema, 'params'), accountController.getBalance);
router.get(
    '/:id/movements',
    validate(idParamSchema, 'params'),
    validate(paginationQuerySchema, 'query'),
    accountController.listMovements
);
router.delete('/:id', validate(idParamSchema, 'params'), accountController.deactivate);

module.exports = router;