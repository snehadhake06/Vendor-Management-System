const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());
app.use("/uploads", express.static("uploads"));

mongoose.connect("mongodb://admin:SnEhA1966DhAkE@ac-k7affou-shard-00-00.m111zop.mongodb.net:27017,ac-k7affou-shard-00-01.m111zop.mongodb.net:27017,ac-k7affou-shard-00-02.m111zop.mongodb.net:27017/?ssl=true&replicaSet=atlas-bbm24o-shard-0&authSource=admin&appName=vendor-management-cluster")
.then(()=>console.log("MongoDB Connected"))
.catch(err=>console.log(err));

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/vendors", require("./routes/vendorRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/feedback", require("./routes/feedbackRoutes"));

app.listen(5000, ()=> console.log("Server running on port 5000"));