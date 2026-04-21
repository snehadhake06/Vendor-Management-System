const router = require("express").Router();
const Order = require("../models/Order");
const Vendor = require("../models/Vendor");


// ================= PLACE ORDER =================
router.post("/", async (req,res)=>{
  const { quantity } = req.body;

  if(!quantity || quantity <= 0){
    return res.status(400).json({
      message: "Quantity must be greater than 0"
    });
  }

  const order = new Order(req.body);
  await order.save();

  res.json({message:"Order Placed Successfully"});
});


// ================= CLIENT ORDERS =================
router.get("/client/:email", async (req,res)=>{
  const orders = await Order.find({clientEmail: req.params.email});
  res.json(orders);
});


// ================= VENDOR ORDERS =================
router.get("/vendor/:vendorId", async (req,res)=>{
  try {
    const orders = await Order.find({vendorId: req.params.vendorId});
    res.json(orders);
  } catch(err){
    console.log(err);
    res.status(500).json({message:"Error fetching orders"});
  }
});


// ================= COMPLETE ORDER =================
router.put("/complete/:id", async (req,res)=>{

  try {
    const order = await Order.findById(req.params.id);

    if(!order){
      return res.status(404).json({message:"Order not found"});
    }

    // ✅ update order
    order.status = "completed";
    order.feedbackGiven = false;
    await order.save();

    // ✅ increment vendor order count
    await Vendor.findByIdAndUpdate(order.vendorId, {
      $inc: { orders: 1 }
    });

    res.json({message:"Order completed"});

  } catch(err){
    console.log(err);
    res.status(500).json({message:"Error completing order"});
  }

});


// ================= FEEDBACK =================
router.put("/feedback/:id", async (req,res)=>{

  try {
    const {rating, comment} = req.body;

    const order = await Order.findById(req.params.id);

    if(!order){
      return res.status(404).json({message:"Order not found"});
    }

    const numRating = Number(rating);

    // SAVE IN ORDER
    order.rating = numRating;
    order.comment = comment;
    order.feedbackGiven = true;
    await order.save();

    // UPDATE VENDOR
    const vendor = await Vendor.findById(order.vendorId);

    if(!vendor.feedbacks){
      vendor.feedbacks = [];
    }

    vendor.feedbacks.push({
      rating: numRating,
      comment
    });

    // 🔥 AVERAGE CALCULATION
    const total = vendor.feedbacks.reduce((sum, f) => sum + f.rating, 0);
    vendor.avgRating = (total / vendor.feedbacks.length).toFixed(1);

    await vendor.save();

    res.json({message:"Feedback saved"});

  } catch(err){
    console.log(err);
    res.status(500).json({message:"Error saving feedback"});
  }

});


// ================= GET SINGLE ORDER (KEEP LAST) =================
router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if(!order){
      return res.status(404).json({message: "Order not found"});
    }

    res.json(order);

  } catch(err){
    console.log(err);
    res.status(500).json({message: "Error fetching order"});
  }
});


module.exports = router;