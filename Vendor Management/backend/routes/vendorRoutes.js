const router = require("express").Router();
const Vendor = require("../models/Vendor");

const multer = require("multer");

// STORAGE CONFIG
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

// CREATE UPLOAD OBJECT ✅
const upload = multer({ storage });

// ================= GET ALL VENDORS (FILTER) =================
router.get("/", async (req, res) => {

  const { city, type } = req.query;

  let filter = {};

  if(city){
    filter.city = city.toLowerCase();
  }

  if(type){
    filter.type = type.toLowerCase();
  }

  const vendors = await Vendor.find(filter);

  res.json(vendors);
});


// ================= GET VENDOR BY ID =================
router.get("/:id", async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);

    if(!vendor){
      return res.status(404).json({ message: "Vendor not found" });
    }

    res.json(vendor);

  } catch(err){
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});


// ================= GET VENDOR BY USER ID =================
router.get("/user/:userId", async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.params.userId });
    res.json(vendor);
  } catch(err){
    res.status(500).json({ message: "Error fetching vendor" });
  }
});


// ================= UPDATE EMAIL =================
router.put("/update-email/:id", async (req, res) => {
  await Vendor.findByIdAndUpdate(req.params.id, {
    vendorEmail: req.body.vendorEmail
  });
  res.json({msg:"Email updated"});
});


// ================= UPDATE CONTACT =================
router.put("/update-contact/:id", async (req, res) => {
  await Vendor.findByIdAndUpdate(req.params.id, {
    vendorContact: req.body.vendorContact
  });
  res.json({msg:"Contact updated"});
});

// ================= UPDATE IMAGES =================
router.put("/update-images/:id", upload.array("images"), async (req, res) => {
  const imagePaths = req.files.map(file => file.path);

  await Vendor.findByIdAndUpdate(req.params.id, {
    $push: { images: { $each: imagePaths } }
  });

  res.json({ message: "Images updated" });
});

module.exports = router;