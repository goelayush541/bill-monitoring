const express = require('express');
const {
  getBills,
  getBill,
  createBill,
  updateBill,
  deleteBill,
  markAsPaid
} = require('../controllers/billController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getBills)
  .post(createBill);

router.route('/:id')
  .get(getBill)
  .put(updateBill)
  .delete(deleteBill);

router.put('/:id/paid', markAsPaid);

module.exports = router;