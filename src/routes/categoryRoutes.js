const { Router } = require('express');
const categoryController = require('../controllers/categoryController');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');
const { idParamSchema } = require('../validators/commonValidator');
const { createCategorySchema, updateCategorySchema } = require('../validators/categoryValidator');

const router = Router();

router.use(authenticate);

router.get('/', categoryController.list);
router.post('/', validate(createCategorySchema), categoryController.create);
router.put(
    '/:id',
    validate(idParamSchema, 'params'),
    validate(updateCategorySchema),
    categoryController.update
);
router.delete('/:id', validate(idParamSchema, 'params'), categoryController.deactivate);

module.exports = router;