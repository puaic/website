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

// news api
document.addEventListener("DOMContentLoaded", () => {
  const apiKey = "8206ccac394501e8cb44179e47a6db54"; // Replace with your actual API key
  const newsContainer = document.getElementById("news-container");

  async function fetchAINews() {
    const url = `https://gnews.io/api/v4/search?q=artificial%20intelligence&lang=en&country=us&max=6&token=${apiKey}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.articles) {
        displayNews(data.articles);
      } else {
        newsContainer.innerHTML = "<p>No AI news available at the moment.</p>";
      }
    } catch (error) {
      console.error("Error fetching news:", error);
      newsContainer.innerHTML = "<p>Failed to load news.</p>";
    }
  }

  function displayNews(articles) {
    newsContainer.innerHTML = ""; // Clear previous content

    articles.forEach((article) => {
      const newsCard = document.createElement("div");
      newsCard.classList.add("news-card");

      newsCard.innerHTML = `
              <img src="${
                article.image || "https://via.placeholder.com/300"
              }" alt="News Image">
              <h3>${article.title}</h3>
              <p>${article.description || "No description available."}</p>
              <a href="${article.url}" target="_blank">Read More</a>
          `;

      newsContainer.appendChild(newsCard);
    });
  }

  fetchAINews();
});

//contact form
document
  .getElementById("contactForm")
  .addEventListener("submit", function (event) {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !message) {
      alert("Please fill in all fields.");
      event.preventDefault(); // Stop form submission if validation fails
    } else {
      // Allow normal submission and redirection
      this.submit();
    }
  });
