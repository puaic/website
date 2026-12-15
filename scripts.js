// TOGGLE ICON NAVBAR
let menuIcon = document.querySelector("#menu-icon");
let navMenu = document.querySelector(".navbar ul"); // Target the ul inside navbar

menuIcon.onclick = () => {
  menuIcon.classList.toggle("fa-xmark"); // Toggle the icon
  navMenu.classList.toggle("active"); // Toggle menu visibility
};

document.addEventListener("DOMContentLoaded", function () {
  const accordions = document.querySelectorAll(".accordion");

  accordions.forEach((accordion) => {
    accordion.addEventListener("click", function () {
      this.classList.toggle("active");
      const panel = this.nextElementSibling;
      if (panel.style.display === "block") {
        panel.style.display = "none";
      } else {
        panel.style.display = "block";
      }
    });
  });
});

// Function to highlight the active navbar item based on the current page
function setActiveNavItem() {
  const navItems = document.querySelectorAll(".nav-item");
  const currentUrl = window.location.href; // Get the current page URL

  navItems.forEach((item) => {
    const link = new URL(item.getAttribute("href"), window.location.origin)
      .pathname;
    if (currentUrl.includes(link)) {
      item.classList.add("active"); // Add 'active' class to the matching link
    } else {
      item.classList.remove("active"); // Remove 'active' class from non-matching links
    }
  });
}

// Call the function when the page is loaded
window.onload = setActiveNavItem;
