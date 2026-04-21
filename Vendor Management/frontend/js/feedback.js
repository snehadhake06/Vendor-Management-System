const API = "http://localhost:5000/api";

document.addEventListener("DOMContentLoaded", async () => {

  const orderId = localStorage.getItem("pendingOrderId");

  if(!orderId){
    alert("No feedback pending");
    window.location.href = "browse.html";
    return;
  }

  try {
    // ✅ FETCH ORDER
    const orderRes = await fetch(API + "/orders/" + orderId);
    const order = await orderRes.json();

    // ✅ FETCH VENDOR
    const vendorRes = await fetch(API + "/vendors/" + order.vendorId);
    const vendor = await vendorRes.json();

    // ✅ DISPLAY DETAILS
    document.getElementById("orderInfo").innerHTML = `
      <b>Ordered From: </b> ${vendor.brandName}<br>
      <b>Order Details: </b> ${order.details}<br>
      <b>Quantity: </b> ${order.quantity}
    `;

  } catch(err){
    console.log(err);
    document.getElementById("orderInfo").innerText =
      "Error loading order details";
  }

  // ⭐⭐⭐⭐⭐ STAR LOGIC STARTS HERE ⭐⭐⭐⭐⭐

  const stars = document.querySelectorAll("#stars span");
  const ratingInput = document.getElementById("rating");

  let selectedRating = 0;

  stars.forEach((star, index) => {

    // CLICK → SAVE
    star.addEventListener("click", () => {
      selectedRating = index + 1;
      ratingInput.value = selectedRating;
      updateStars(selectedRating);
    });

    // HOVER → PREVIEW
    star.addEventListener("mouseover", () => {
      updateStars(index + 1);
    });

  });

  // RESET AFTER HOVER
  document.getElementById("stars").addEventListener("mouseleave", () => {
    updateStars(selectedRating);
  });

  function updateStars(rating){
    stars.forEach((star, i) => {
      if(i < rating){
        star.classList.add("active");
      } else {
        star.classList.remove("active");
      }
    });
  }

  // ⭐⭐⭐⭐⭐ STAR LOGIC ENDS HERE ⭐⭐⭐⭐⭐

});

// 🚫 BLOCK BACK BUTTON
history.pushState(null, null, location.href);
window.onpopstate = function () {
  history.go(1);
};


// ✅ SUBMIT FEEDBACK
function submitFeedback(){

  const orderId = localStorage.getItem("pendingOrderId");

  const rating = document.getElementById("rating").value;
  const comment = document.getElementById("comment").value.trim();

  if(!rating || rating < 1 || rating > 5){
    alert("Rating is Compulsory!");
    return;
  }

  if(!comment){
    alert("Feedback is Compulsory!");
    return;
  }

  fetch(API + "/orders/feedback/" + orderId, {
    method: "PUT",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({rating, comment})
  })
  .then(res => res.json())
  .then(() => {

    alert("✅ Feedback submitted successfully");

    localStorage.removeItem("pendingOrderId");

    window.location.href = "browse.html";
  })
  .catch(err => {
    console.log(err);
    alert("Error submitting feedback");
  });

}