const Bill = require('../models/Bill');

// Get all bills for user
exports.getBills = async (req, res, next) => {
  try {
    const bills = await Bill.find({ user: req.user.id }).sort({ dueDate: 1 });
    res.json({
      success: true,
      count: bills.length,
      data: bills
    });
  } catch (error) {
    next(error);
  }
};

// Get single bill
exports.getBill = async (req, res, next) => {
  try {
    const bill = await Bill.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    res.json({
      success: true,
      data: bill
    });
  } catch (error) {
    next(error);
  }
};

// Create new bill
exports.createBill = async (req, res, next) => {
  try {
    req.body.user = req.user.id;
    const bill = await Bill.create(req.body);

    res.status(201).json({
      success: true,
      data: bill
    });
  } catch (error) {
    next(error);
  }
};

// Update bill
exports.updateBill = async (req, res, next) => {
  try {
    let bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    // Make sure user owns the bill
    if (bill.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this bill' });
    }

    bill = await Bill.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      data: bill
    });
  } catch (error) {
    next(error);
  }
};

// Delete bill
exports.deleteBill = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    // Make sure user owns the bill
    if (bill.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to delete this bill' });
    }

    await Bill.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Bill removed successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Mark bill as paid
exports.markAsPaid = async (req, res, next) => {
  try {
    let bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    // Make sure user owns the bill
    if (bill.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this bill' });
    }

    bill = await Bill.findByIdAndUpdate(
      req.params.id, 
      { 
        isPaid: true, 
        paidDate: Date.now() 
      }, 
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      data: bill
    });
  } catch (error) {
    next(error);
  }
};