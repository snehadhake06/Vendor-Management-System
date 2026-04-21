console.log("APP JS LOADED");

const API = "http://localhost:5000/api";


// ================= LOAD VENDORS =================
function loadVendors(){
  console.log("LOAD VENDORS CALLED");

  // ✅ GET VALUES CORRECTLY
  let city = document.getElementById("city")?.value;
  let type = document.getElementById("type")?.value;

  // ✅ SAFE LOWERCASE
  if(city) city = city.toLowerCase();
  if(type) type = type.toLowerCase();

  let url = API + "/vendors?";

  if(city) url += "city=" + city + "&";
  if(type) url += "type=" + type;

  console.log("API URL:", url); // DEBUG

  fetch(url)
  .then(res => res.json())
  .then(data => {

    console.log("DATA:", data); // DEBUG

    const container = document.getElementById("vendors");
    if(!container) return;

    let html = "";

    if(!data || data.length === 0){
  document.getElementById("vendors").innerHTML =
    "<h2 style='color:black; text-align:center; margin-top:20px;'>No vendors found 😔</h2>";
  return;
}

    data.forEach(v => {
    html += `
<div class="vendor-card" onclick="openProfile('${v._id}')">

  <img src="${v.images?.length ? 'http://localhost:5000/' + v.images[0] : 'https://via.placeholder.com/120'}"/>

  <div class="vendor-info">
    <h3>${v.brandName}</h3>
    <p>${v.city} | ${v.type}</p>
  </div>

  <div class="vendor-rating">
    ⭐ ${v.avgRating ? v.avgRating : "No ratings"} / 5
  </div>

</div>
`;
    });

    container.innerHTML = html;

  })
  .catch(err => {
    console.log(err);
    alert("Error loading vendors");
  });
}

// ================= OPEN PROFILE =================
function openProfile(id){
  localStorage.setItem("vendorId", id);
  window.location.href = "vendorProfile.html";
}


// ================= COMMON DOM LOAD =================
document.addEventListener("DOMContentLoaded", () => {

  // ✅ AUTO LOAD VENDORS
  if(document.getElementById("vendors")){
    loadVendors();
  }

  // ✅ ADD FILTER LISTENERS HERE 👇
  const citySelect = document.getElementById("city");
  const typeSelect = document.getElementById("type");

  if(citySelect){
    citySelect.addEventListener("change", loadVendors);
  }

  if(typeSelect){
    typeSelect.addEventListener("change", loadVendors);
  }

  // ================= ORDER PAGE =================
  const vendorField = document.getElementById("vendorId");
  if(vendorField){
    const id = localStorage.getItem("vendorId");
    vendorField.value = id;
  }

  // ================= PRO TOUCH =================
  const vendorNameText = document.getElementById("vendorName");

  if(vendorNameText){
    const id = localStorage.getItem("vendorId");

    if(id){
      fetch(API + "/vendors/" + id)
      .then(res => res.json())
      .then(v => {
        vendorNameText.innerText = "Ordering from: " + v.brandName;
      })
      .catch(() => {
        vendorNameText.innerText = "Ordering from vendor";
      });
    }
  }

  // ================= ORDER FORM =================
  const form = document.getElementById("orderForm");

  if(form){
    form.addEventListener("submit", async (e)=>{
      e.preventDefault();

      const vendorId = localStorage.getItem("vendorId");

      const details = document.getElementById("details").value.trim();
      const address = document.getElementById("address").value.trim();
      const quantity = document.getElementById("quantity").value;
      const deadline = document.getElementById("deadline").value;
      const user = JSON.parse(localStorage.getItem("user"));

const clientEmail = user.email; 
const contactEmailInput = document.getElementById("contactEmail");

if(!contactEmailInput){
  alert("Contact email field missing");
  return;
}

const contactEmail = contactEmailInput.value.trim();

      if(!vendorId){
        alert("Vendor not selected");
        return;
      }

      if(!details || !quantity || !deadline || !address || !contactEmail){
  alert("All fields are required");
  return;
}

if(!contactEmail.includes("@")){
  alert("Enter valid contact email");
  return;
}

if(quantity <= 0){
  alert("Quantity must be greater than 0");
  return;
}

      if(!clientEmail.includes("@")){
        alert("Enter valid email");
        return;
      }

      const orderData = {
        vendorId,
        details,
        quantity,
        deadline,
        clientEmail,
        contactEmail,
        address
      };

      try{
        const res = await fetch(API + "/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(orderData)
        });

        const data = await res.json();

        alert(data.message);

        if(res.ok){
  form.reset();
  window.location.href = "browse.html";
}
      } catch(err){
        console.log(err);
        alert("Order failed");
      }

    });
  }

});

function goToMyOrders(){
  window.location.href = "myOrders.html";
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