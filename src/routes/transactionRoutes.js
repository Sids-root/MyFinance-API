const { Router } = require('express');
const transactionController = require('../controllers/transactionController');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');
const { idParamSchema } = require('../validators/commonValidator');
const {
    createTransactionSchema,
    updateTransactionSchema,
    listTransactionsQuerySchema,
    settleTransactionSchema
} = require('../validators/transactionValidator');

const router = Router();

router.use(authenticate);

router.get('/', validate(listTransactionsQuerySchema, 'query'), transactionController.list);
router.get('/:id', validate(idParamSchema, 'params'), transactionController.getById);
router.post('/', validate(createTransactionSchema), transactionController.create);
router.put(
    '/:id',
    validate(idParamSchema, 'params'),
    validate(updateTransactionSchema),
    transactionController.update
);
router.delete('/:id', validate(idParamSchema, 'params'), transactionController.cancel);

router.patch(
    '/:id/pay',
    validate(idParamSchema, 'params'),
    validate(settleTransactionSchema),
    transactionController.pay
);
router.patch(
    '/:id/receive',
    validate(idParamSchema, 'params'),
    validate(settleTransactionSchema),
    transactionController.receive
);

module.exports = router;