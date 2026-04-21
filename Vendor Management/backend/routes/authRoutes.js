const multer = require("multer");
const router = require("express").Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const Vendor = require("../models/Vendor");
const Order = require("../models/Order"); 

const storage = multer.diskStorage({
  destination: (req,file,cb)=>{
    cb(null, "uploads/");
  },
  filename: (req,file,cb)=>{
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

router.post("/register", upload.array("images", 5), async (req,res)=>{
  try{

    const {name,email,password,role,brandName,vendorCity,year,vendorType,vendorContact,vendorEmail} = req.body;

    const existingUser = await User.findOne({email});
    if(existingUser){
      return res.json({message:"Email already in use"});
    }

    let imagePaths = [];

    // VENDOR VALIDATION
    if(role === "vendor"){

      if(!brandName || !vendorCity || !year || !vendorType || !vendorContact || !vendorEmail){
        return res.json({message:"Vendor details missing"});
      }

      if(!req.files || req.files.length === 0){
        return res.json({message:"Please upload images"});
      }

      // SAFE IMAGE HANDLING
      imagePaths = req.files.map(file => file.path);
    }

    // HASH PASSWORD
    const hashed = await bcrypt.hash(password,10);
    
    const user = new User({name,email,password:hashed,role});
    await user.save();

    if(role === "vendor"){
      const vendor = new Vendor({
        userId: user._id,
        brandName,
        city: vendorCity.toLowerCase(),
        type: vendorType.toLowerCase(),
        year,
        vendorContact,
        vendorEmail,
        images: imagePaths
      });

      await vendor.save();
    }

    res.json({message:"Registration Successful"});

  } catch(err){
    console.log("REGISTER ERROR:", err);  
    res.status(500).json({message:"Server error"});
  }
});

router.post("/login", async (req,res)=>{
    const user = await User.findOne({email:req.body.email});
    if(!user) return res.json({msg:"User not found"});

    const valid = await bcrypt.compare(req.body.password, user.password);
    if(!valid) return res.json({msg:"Wrong password"});

     // ✅ ADD THIS AT TOP OF FILE

// inside login route (after password check)

const pendingFeedback = await Order.findOne({
  clientEmail: user.email,
  status: "completed",
  feedbackGiven: false
});

const Vendor = require("../models/Vendor");

const vendor = await Vendor.findOne({ userId: user._id });

res.json({
  user,
  vendorId: vendor ? vendor._id : null,
  pendingFeedbackOrderId: pendingFeedback ? pendingFeedback._id : null
});
});

// ================= DELETE ACCOUNT =================
router.delete("/delete/:userId", async (req, res) => {
  try {

    const userId = req.params.userId;
    const { email } = req.body;

    // 🧑 DELETE USER
    await User.findByIdAndDelete(userId);

    // 🏪 CHECK IF VENDOR
    const vendor = await Vendor.findOne({ userId });

    if(vendor){
      // 🧾 DELETE VENDOR ORDERS
      await Order.deleteMany({ vendorId: vendor._id });

      // 🏪 DELETE VENDOR
      await Vendor.findByIdAndDelete(vendor._id);
    }

    // 🧾 DELETE CLIENT ORDERS
    await Order.deleteMany({ clientEmail: email });

    res.json({ message: "Account deleted successfully" });

  } catch(err){
    console.log(err);
    res.status(500).json({ message: "Error deleting account" });
  }
});

module.exports = router;