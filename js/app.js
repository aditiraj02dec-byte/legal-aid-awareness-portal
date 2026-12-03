const DATA_URL = "../data/legal-data.json";

let allHelplines = [];
let selectedCategory = "All";
let searchQuery = "";

const container = document.getElementById("helpline-container");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const resultsCount = document.getElementById("results-count");

async function loadHelplines() {
  if (!container) return;

  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }
    allHelplines = await response.json();
    renderHelplines();
  } catch (error) {
    console.error("Failed to load legal-data.json:", error);
    container.innerHTML =
      "<p>Unable to load helplines right now. Please run the project using a local server (such as VS Code Live Server).</p>";
  }
}

function getFilteredHelplines() {
  const query = searchQuery.trim().toLowerCase();

  return allHelplines.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;

    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      String(item.number).toLowerCase().includes(query);

    return matchesCategory && matchesQuery;
  });
}

function renderHelplines() {
  const filtered = getFilteredHelplines();

  if (resultsCount) {
    resultsCount.textContent = `Showing ${filtered.length} of ${allHelplines.length} helplines`;
  }

  if (filtered.length === 0) {
    container.innerHTML = "<p>No matching helplines found. Try another keyword or category.</p>";
    return;
  }

  container.innerHTML = filtered
    .map(
      (item) => `
      <article class="helpline-card">
        <span>${item.category}</span>
        <h2>${item.title}</h2>
        <p><strong>Helpline:</strong> ${item.number} (${item.availability})</p>
        <p>${item.description}</p>
        <div>
          <button type="button" class="copy-btn" data-number="${item.number}">
            Copy Number
          </button>
          <a href="${item.portal}" target="_blank" rel="noopener noreferrer">
            Official Portal
          </a>
        </div>
      </article>
    `
    )
    .join("");
}

if (searchInput) {
  searchInput.addEventListener("input", (event) => {
    searchQuery = event.target.value;
    renderHelplines();
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;

    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    renderHelplines();
  });
});

if (container) {
  container.addEventListener("click", async (event) => {
    const copyBtn = event.target.closest(".copy-btn");
    if (!copyBtn) return;

    const numberToCopy = copyBtn.dataset.number;
    try {
      await navigator.clipboard.writeText(numberToCopy);
      const originalText = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 1500);
    } catch {
      copyBtn.textContent = "Copy failed";
    }
  });
}

loadHelplines();