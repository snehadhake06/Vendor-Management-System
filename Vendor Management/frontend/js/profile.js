console.log("PROFILE JS LOADED");

const API = "http://localhost:5000/api";

document.addEventListener("DOMContentLoaded", () => {

  const vendorId = localStorage.getItem("vendorId");

  if(!vendorId){
    alert("Vendor not selected");
    window.location.href = "browse.html";
    return;
  }

  fetch(API + "/vendors/" + vendorId)
.then(res => {
  if(!res.ok){
    throw new Error("API not found");
  }
  return res.json();
})
.then(v => {

    // NAME
    document.getElementById("brandName").innerText = v.brandName;

    // BASIC INFO
    document.getElementById("basicInfo").innerText =
      v.city + " | " + v.type;

    // IMAGES
    const imgDiv = document.getElementById("images");
    imgDiv.innerHTML = "";

    if(v.images && v.images.length > 0){
      v.images.forEach(img => {
      imgDiv.innerHTML += `<img src="http://localhost:5000/${img.replace(/\\/g, '/')}" />`;
      });
    } else {
      imgDiv.innerHTML = "<p>No images available</p>";
    }

    // CONTACT
    document.getElementById("contact").innerText =
      (v.vendorEmail || "No Email") + " | " +
      (v.vendorContact || "No Contact");

    // FEEDBACK
    const fb = document.getElementById("feedbacks");

if(v.feedbacks && v.feedbacks.length){
  fb.innerHTML = "";   // ✅ correct

  v.feedbacks.forEach(f => {
    fb.innerHTML += `<div class="feedback">⭐ ${f.rating} - ${f.comment}</div>`;
  });
} else {
  fb.innerHTML = "No feedback yet";
}

  })
  .catch(err => {
    console.log(err);
    alert("Error loading profile");
  });

});

// ORDER BUTTON
function goToOrder(){
  window.location.href = "order.html";
}