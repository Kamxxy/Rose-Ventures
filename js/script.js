const toast = (message) => {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  window.setTimeout(() => el.classList.remove("show"), 2600);
};
document.querySelector("#year").textContent = new Date().getFullYear();

// Mobile navigation
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.textContent = isOpen ? "✕" : "☰";
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.textContent = "☰";
}));

// Furniture collection search (categories and designs)
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const productCards = [...document.querySelectorAll(".product-card")];

if (searchForm) {
  searchForm.addEventListener("submit", event => {
    event.preventDefault();
    const term = searchInput.value.trim().toLowerCase();
    if (!term) return toast("Please enter a product or category.");

    // finding a DESIGN in collections.js
    // e.g. "sofa" -> Contemporary Sofa Set in living-room
    let designMatch = null;
    if (typeof collections !== 'undefined') {
      for (const col of collections) {
        for (const design of col.designs) {
          const text = `${design.name} ${design.desc} ${col.name}`.toLowerCase();
          if (text.includes(term)) {
            designMatch = col;
            break;
          }
        }
        if (designMatch) break;
      }
    }

    // If design is found, goes to its collection page
    if (designMatch) {
      toast(`Found in ${designMatch.name}. Opening collection...`);
      setTimeout(() => {
        window.location.href = `collection-detail.html?category=${designMatch.id}`;
      }, 600);
      return;
    }

    // Fallback: filter the 4 category cards
    const matches = productCards.filter(card => card.innerText.toLowerCase().includes(term));
    productCards.forEach(card => card.classList.toggle("search-hidden", matches.length > 0 && !matches.includes(card)));
    
    if (matches.length) {
      document.querySelector("#collection").scrollIntoView({ behavior: "smooth" });
      toast(`${matches.length} matching ${matches.length === 1 ? "category" : "categories"} found.`);
    } else {
      productCards.forEach(card => card.classList.remove("search-hidden"));
      toast("No exact match. Showing all categories.");
    }
  });

  searchInput.addEventListener("input", () => {
    if (!searchInput.value.trim()) productCards.forEach(card => card.classList.remove("search-hidden"));
  });
}

// Customer testimonial slider
let reviewIndex = 0;
function moveReviews(direction) {
  const track = document.querySelector("#review-track");
  const cards = [...track.children];
  const visible = window.innerWidth <= 720 ? 1 : window.innerWidth <= 950 ? 2 : 3;
  const maxIndex = Math.max(0, cards.length - visible);
  reviewIndex = Math.max(0, Math.min(maxIndex, reviewIndex + direction));
  const cardWidth = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(cards[0]).marginRight);
  track.style.transform = `translateX(${-reviewIndex * cardWidth}px)`;
}
document.querySelector("#prev-review").addEventListener("click", () => moveReviews(-1));
document.querySelector("#next-review").addEventListener("click", () => moveReviews(1));
window.addEventListener("resize", () => {
  reviewIndex = 0;
  document.querySelector("#review-track").style.transform = "translateX(0)";
});

// Contact form opens WhatsApp with the visitor's details.
// To change the destination, edit the phone number below (country code + number, no + or spaces).
document.querySelector("#contact-form").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = [
    "Hello Rose Furniture, I'd like to enquire about a project.",
    
    `Name: ${data.get("name")}`,
    `Phone: ${data.get("phone")}`,
    `Service: ${data.get("service")}`,
    `Message: ${data.get("message") || "Please contact me."}`
  ].join("\n");
  const whatsappNumber = "2349026705989";
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
});
