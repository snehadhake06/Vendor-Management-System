const API = "http://localhost:5000/api";
const vendorId = localStorage.getItem("vendorId");

// ================= LOAD DASHBOARD =================
document.addEventListener("DOMContentLoaded", () => {
  loadVendor();
  loadOrders();
});

// ================= LOAD VENDOR =================
function loadVendor(){
  fetch(API + "/vendors/" + vendorId)
  .then(res => res.json())
  .then(v => {

    document.getElementById("brandName").innerText = v.brandName;
    document.getElementById("basicInfo").innerText =
      v.city + " | " + v.type;

    document.getElementById("vendorEmail").innerText = v.vendorEmail;
    document.getElementById("vendorContact").innerText = v.vendorContact;

   // IMAGES
const imgDiv = document.getElementById("images");
imgDiv.innerHTML = "";

if(v.images && v.images.length > 0){
  v.images.forEach(img => {
    imgDiv.innerHTML += `<img src="http://localhost:5000/${img}">`;
  });
} else {
  imgDiv.innerHTML = "<p>No images</p>";
}

    // FEEDBACK
    const fb = document.getElementById("feedbacks");
    fb.innerHTML = "";

    if(v.feedbacks && v.feedbacks.length){
      v.feedbacks.forEach(f => {
        fb.innerHTML += `<p>⭐ ${f.rating} - ${f.comment}</p>`;
      });
    } else {
      fb.innerHTML = "No feedback yet";
    }

  });
}

// ================= TOGGLE EDIT =================
function toggleEdit(id){
  const box = document.getElementById(id);
  box.classList.toggle("hidden");
}

// ================= UPDATE EMAIL =================
function updateEmail(){
  const email = document.getElementById("newEmail").value;

  fetch(API + "/vendors/update-email/" + vendorId, {
    method: "PUT",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({vendorEmail: email})
  })
  .then(res => res.json())
  .then(() => {
    alert("Updated");
    loadVendor();
  });
}

// ================= UPDATE CONTACT =================
function updateContact(){
  const contact = document.getElementById("newContact").value;

  fetch(API + "/vendors/update-contact/" + vendorId, {
    method: "PUT",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({vendorContact: contact})
  })
  .then(res => res.json())
  .then(() => {
    alert("Updated");
    loadVendor();
  });
}

// ================= UPDATE IMAGES =================
function updateImages(){
  const files = document.getElementById("newImages").files;

  if(files.length === 0){
    alert("Please select images");
    return;
  }

  const formData = new FormData();

  for(let i=0;i<files.length;i++){
    formData.append("images", files[i]);
  }

  fetch(API + "/vendors/update-images/" + vendorId, {
    method: "PUT",
    body: formData
  })
  .then(res => res.json())
  .then(data => {
    alert(data.message || "Images Updated");
    loadVendor(); // reload images
  })
  .catch(() => {
    alert("Image update failed");
  });
}

// ================= LOAD ORDERS =================
function loadOrders(){

  fetch(API + "/orders/vendor/" + vendorId)
  .then(res => res.json())
  .then(data => {

    const container = document.getElementById("orders");
    container.innerHTML = "";

    let completed = 0;
    let pending = 0;

    if(!data || data.length === 0){
      container.innerHTML = "<p>No orders yet</p>";
      document.getElementById("orderStats").innerText =
        "Total: 0 | Completed: 0 | Pending: 0";
      return;
    }

    data.forEach(o => {

      if(o.status === "completed") completed++;
      else pending++;

      container.innerHTML += `
  <div style="
    background:#f5f5f5;
    padding:15px;
    border-radius:10px;
    margin-bottom:15px;
  ">

    <p><b>From:</b> ${o.contactEmail}</p>
    <p><b>Description:</b> ${o.details}</p>
    <p><b>Quantity:</b> ${o.quantity}</p>
    <p><b>Address:</b> ${o.address}</p>
    <p><b>Deadline:</b> ${o.deadline}</p>

    <p><b>Status:</b> 
      <span style="color:${o.status === 'completed' ? 'green' : 'orange'};">
        ${o.status}
      </span>
    </p>

    ${
      o.status === "pending"
      ? `<button onclick="completeOrder('${o._id}')">Complete</button>`
      : `<span style="color:green;">✔ Completed</span>`
    }

  </div>
`;
    });

    const total = completed + pending;

    document.getElementById("orderStats").innerText =
      `Total: ${total} | Completed: ${completed} | Pending: ${pending}`;

  })
  .catch(() => {
    document.getElementById("orders").innerHTML = "Error loading orders";
  });
}

// ================= COMPLETE ORDER =================
function completeOrder(id){
  fetch(API + "/orders/complete/" + id, {
    method: "PUT"
  })
  .then(res => res.json())
  .then(() => {
    alert("Order Completed");
    loadOrders(); // refresh list
  })
  .catch(() => {
    alert("Failed to update order");
  });
}

function logout(){
  localStorage.clear();
  window.location.href = "index.html";
  alert("Logged out successfully");
}

function deleteAccount(){

  const user = JSON.parse(localStorage.getItem("user"));

  if(!user){
    alert("User not found");
    return;
  }

  // ✅ CONFIRM BOX (YES / NO)
  const confirmDelete = confirm("Are you sure you want to delete your account?");

  if(!confirmDelete){
    return; // ❌ NO clicked → do nothing
  }

  // ✅ YES clicked → delete
  fetch("http://localhost:5000/api/auth/delete/" + user._id, {
    method: "DELETE",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ email: user.email })
  })
  .then(res => res.json())
  .then(data => {

    alert(data.message);

    // 🔥 CLEAR STORAGE
    localStorage.clear();

    // 🔥 REDIRECT TO LOGIN
    window.location.href = "index.html";

  })
  .catch(err => {
    console.log(err);
    alert("Error deleting account");
  });
}