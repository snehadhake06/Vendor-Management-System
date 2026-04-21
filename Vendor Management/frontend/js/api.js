console.log("API JS LOADED");

const API = "http://localhost:5000/api";


// ================= REGISTER =================
function handleRegister(){
  event?.preventDefault();

  console.log("REGISTER BUTTON CLICKED");

  let name = document.getElementById("name").value.trim();
  let email = document.getElementById("email").value.trim();
  let password = document.getElementById("password").value.trim();
  let role = document.getElementById("role").value;

  if(!name || !email || !password){
    alert("All fields are required");
    return;
  }

  if(role === ""){
    alert("Select a role");
    return;
  }

  const formData = new FormData();

  formData.append("name", name);
  formData.append("email", email);
  formData.append("password", password);
  formData.append("role", role);

  if(role === "vendor"){

    const brandName = document.getElementById("brandName").value.trim();
    const vendorCity = document.getElementById("vendorCity").value.trim();
    const year = document.getElementById("year").value;
    const vendorType = document.getElementById("vendorType").value;
    const vendorContact = document.getElementById("vendorContact").value;
    const vendorEmail = document.getElementById("vendorEmail").value;
    const files = document.getElementById("images").files;

    if(!brandName || !vendorCity || !year || !vendorType || !vendorContact || !vendorEmail){
      alert("Fill all vendor details");
      return;
    }

    const currentYear = new Date().getFullYear();
    if(year < 1950 || year > currentYear){
      alert("Enter valid year");
      return;
    }

    if(files.length === 0){
      alert("Upload at least one image");
      return;
    }

    formData.append("brandName", brandName);
    formData.append("vendorCity", vendorCity);
    formData.append("year", year);
    formData.append("vendorType", vendorType);
    formData.append("vendorContact", vendorContact);
    formData.append("vendorEmail", vendorEmail);

    for(let i=0;i<files.length;i++){
      formData.append("images", files[i]);
    }
  }

  fetch(API + "/auth/register", {
    method: "POST",
    body: formData
  })
  .then(res => res.json())
  .then(data => {

  console.log("REGISTER RESPONSE:", data);

  if(!data || !data.message){
    alert("Unexpected response from server");
    return;
  }

  alert(data.message);

  if(data.message === "Registration Successful"){
    window.location.replace("index.html");
  }

})
}


// ================= LOGIN =================
document.addEventListener("DOMContentLoaded", () => {

  const loginForm = document.getElementById("loginForm");

  if(loginForm){
    loginForm.addEventListener("submit", function(e){
      e.preventDefault();

      let email = document.getElementById("email").value.trim();
      let password = document.getElementById("password").value.trim();

      if(!email || !password){
        alert("All fields are required");
        return;
      }

      if(!email.includes("@")){
        alert("Enter valid email");
        return;
      }

      if(password.length < 6){
        alert("Password must be at least 6 characters");
        return;
      }

      fetch(API + "/auth/login", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({email, password})
      })
      .then(res => res.json())
      .then(data => {

        if(data.msg){
          alert(data.msg);
          return;
        }

        alert("Login successful");

        localStorage.setItem("user", JSON.stringify(data.user));

        if(data.vendorId){
          localStorage.setItem("vendorId", data.vendorId);
        }

        if(data.pendingFeedbackOrderId){
          localStorage.setItem("pendingOrderId", data.pendingFeedbackOrderId);
          window.location.href = "feedback.html";
          return;
        }

        if(data.user.role === "vendor"){
          window.location.href = "vendorDashboard.html";
        } else {
          window.location.href = "browse.html";
        }

      })
      .catch(err => {
        console.log(err);
        alert("Login failed");
      });

    });
  }

});


// ================= PASSWORD TOGGLE =================
function togglePassword(){
  const passwordField = document.getElementById("password");

  passwordField.type =
    passwordField.type === "password" ? "text" : "password";
}


// ================= SHOW/HIDE VENDOR FIELDS =================
function toggleFields(){
  const role = document.getElementById("role").value;
  const vendorFields = document.getElementById("vendorFields");

  vendorFields.style.display = role === "vendor" ? "block" : "none";
}


// ================= YEAR LIMIT =================
document.addEventListener("DOMContentLoaded", () => {
  const yearInput = document.getElementById("year");

  if(yearInput){
    const currentYear = new Date().getFullYear();
    yearInput.max = currentYear;
    yearInput.min = 1950;
  }
});
