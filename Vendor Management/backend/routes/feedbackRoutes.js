const router = require("express").Router();
const Feedback = require("../models/Feedback");

router.post("/", async (req,res)=>{
    const fb = new Feedback(req.body);
    await fb.save();
    res.json({message:"Feedback added"});
});

module.exports = router;