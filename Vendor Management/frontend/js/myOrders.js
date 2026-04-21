const API = "http://localhost:5000/api";

function getStars(rating){

  if(!rating) return "Not given";

  let stars = "";

  for(let i = 1; i <= 5; i++){
    if(i <= rating){
      stars += `<span class="star active">⭐</span>`;
    } else {
      stars += `<span class="star">⭐</span>`;
    }
  }

  return stars;
}

document.addEventListener("DOMContentLoaded", loadMyOrders);

function loadMyOrders(){

  const user = JSON.parse(localStorage.getItem("user"));

  if(!user || !user.email){
    alert("Please login");
    window.location.href = "index.html";
    return;
  }

  fetch(API + "/orders/client/" + user.email)
  .then(res => res.json())
  .then(async (orders) => {

    const container = document.getElementById("orders");
    container.innerHTML = "";

    if(!orders.length){
      container.innerHTML = "<p style='text-align:center;'>No orders yet</p>";
      return;
    }

    for(let o of orders){

      // fetch vendor name
      const vRes = await fetch(API + "/vendors/" + o.vendorId);
      const vendor = await vRes.json();

      container.innerHTML += `
        <div class="order-card">

          <p><b>Vendor:</b> ${vendor.brandName}</p>
          <p><b>Description:</b> ${o.details}</p>
          <p><b>Quantity:</b> ${o.quantity}</p>
          <p><b>Address:</b> ${o.address}</p>
          <p><b>Your Contact Email:</b> ${o.contactEmail}</p>
          <p><b>Deadline:</b> ${o.deadline}</p>

          <p><b>Status:</b> 
            <span class="${o.status === "completed" ? "completed" : "pending"}">
              ${o.status}
            </span>
          </p>

          ${
           o.status === "completed"
          ? `<p><b>Rating:</b> ${getStars(o.rating)} <br><br>
            <b>Feedback:</b> ${o.comment || "Not given"}</p>`
          : ""
          }

        </div>
      `;
    }

  });
}


// LOGOUT
function logout(){
  localStorage.clear();
  window.location.href = "index.html";
  alert("Logged out successfully");
}