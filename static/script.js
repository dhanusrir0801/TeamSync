/**
 * TeamSync Frontend Application
 * Communicates with Flask backend (/members and /members/<id>) using Fetch API.
 * Uses safe DOM creation (createElement & textContent) and server-confirmed state.
 */

const AVATAR_URLS = [
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=180&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=180&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=180&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=180&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=180&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=180&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=180&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=180&q=80",
];

// Application State
let membersState = [];
let activeFilter = "all"; // "all" | "available" | "unavailable"
let searchQuery = "";
const inFlightIds = new Set();

// DOM References
const currentDateText = document.getElementById("current-date-text");
const statTotalEl = document.getElementById("stat-total");
const statAvailableEl = document.getElementById("stat-available");
const statUnavailableEl = document.getElementById("stat-unavailable");

const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const refreshBtn = document.getElementById("refresh-btn");
const refreshIcon = document.getElementById("refresh-icon");

const loadingBanner = document.getElementById("loading-banner");
const errorBanner = document.getElementById("error-banner");
const errorBannerMessage = document.getElementById("error-banner-message");
const emptyState = document.getElementById("empty-state");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const membersGrid = document.getElementById("members-grid");
const toastContainer = document.getElementById("toast-container");

const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
const mainNav = document.getElementById("main-nav");

/**
 * Format and display the current date in the header.
 */
function renderCurrentDate() {
  if (!currentDateText) return;
  const now = new Date();
  currentDateText.textContent = now.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Display a non-intrusive toast notification.
 */
function showToast(message, variant = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${variant}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "all 0.2s ease";
    setTimeout(() => toast.remove(), 220);
  }, 3000);
}

/**
 * Show or hide top-level error banner.
 */
function setErrorMessage(msg) {
  if (!msg) {
    errorBanner.classList.add("hidden");
    errorBannerMessage.textContent = "";
    return;
  }
  errorBannerMessage.textContent = msg;
  errorBanner.classList.remove("hidden");
}

/**
 * Set loading indicators for fetching / refreshing team members.
 */
function setFetchingState(isLoading) {
  loadingBanner.classList.toggle("hidden", !isLoading);
  refreshBtn.disabled = isLoading;
  refreshIcon.classList.toggle("spin-anim", isLoading);
}

/**
 * Recalculate and update the 3 summary cards from membersState.
 */
function updateStatistics() {
  const total = membersState.length;
  const availableCount = membersState.filter((m) => Boolean(m.available)).length;
  const unavailableCount = total - availableCount;

  statTotalEl.textContent = String(total);
  statAvailableEl.textContent = String(availableCount);
  statUnavailableEl.textContent = String(unavailableCount);
}

/**
 * Filter members by active availability filter and search text.
 */
function getFilteredMembers() {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return membersState.filter((member) => {
    const isAvail = Boolean(member.available);

    if (activeFilter === "available" && !isAvail) return false;
    if (activeFilter === "unavailable" && isAvail) return false;

    if (normalizedQuery) {
      const nameMatch = (member.name || "").toLowerCase().includes(normalizedQuery);
      const roleMatch = (member.role || "").toLowerCase().includes(normalizedQuery);
      return nameMatch || roleMatch;
    }

    return true;
  });
}

/**
 * Build a single team member card DOM element using safe DOM methods.
 */
function createMemberCard(member, index) {
  const isAvailable = Boolean(member.available);
  const isUpdating = inFlightIds.has(member.id);

  const card = document.createElement("article");
  card.className = `member-card ${isAvailable ? "is-available" : "is-unavailable"}`;
  card.dataset.memberId = String(member.id);

  // Top section: Avatar + Name + Role
  const top = document.createElement("div");
  top.className = "member-top";

  const avatar = document.createElement("img");
  avatar.className = "member-avatar";
  avatar.src = AVATAR_URLS[index % AVATAR_URLS.length];
  avatar.alt = `${member.name} avatar`;
  avatar.loading = "lazy";

  const details = document.createElement("div");
  details.className = "member-details";

  const nameHeading = document.createElement("h3");
  nameHeading.className = "member-name";
  nameHeading.textContent = member.name;

  const rolePara = document.createElement("p");
  rolePara.className = "member-role";
  rolePara.textContent = member.role;

  details.appendChild(nameHeading);
  details.appendChild(rolePara);
  top.appendChild(avatar);
  top.appendChild(details);

  // Bottom section: Status Badge + Toggle Switch
  const bottom = document.createElement("div");
  bottom.className = "member-bottom";

  const badge = document.createElement("span");
  badge.className = `status-badge ${isAvailable ? "available" : "unavailable"}`;

  const dot = document.createElement("span");
  dot.className = "status-dot";
  dot.setAttribute("aria-hidden", "true");

  const badgeLabel = document.createElement("span");
  badgeLabel.textContent = isAvailable ? "Available" : "Unavailable";

  badge.appendChild(dot);
  badge.appendChild(badgeLabel);

  const toggleControl = document.createElement("div");
  toggleControl.className = "toggle-control";

  if (isUpdating) {
    const updatingLabel = document.createElement("span");
    updatingLabel.className = "updating-indicator";
    updatingLabel.textContent = "Saving...";
    toggleControl.appendChild(updatingLabel);
  }

  const switchLabel = document.createElement("label");
  switchLabel.className = "toggle-switch";
  switchLabel.setAttribute("aria-label", `Toggle availability for ${member.name}`);

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = isAvailable;
  checkbox.disabled = isUpdating;

  const slider = document.createElement("span");
  slider.className = "toggle-slider";

  checkbox.addEventListener("change", () => {
    handleToggleAvailability(member.id, checkbox.checked, checkbox);
  });

  switchLabel.appendChild(checkbox);
  switchLabel.appendChild(slider);
  toggleControl.appendChild(switchLabel);

  bottom.appendChild(badge);
  bottom.appendChild(toggleControl);

  card.appendChild(top);
  card.appendChild(bottom);

  return card;
}

/**
 * Render filtered team member cards and handle empty state.
 */
function renderMembers() {
  updateStatistics();
  const filtered = getFilteredMembers();

  membersGrid.textContent = "";

  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  filtered.forEach((member, idx) => {
    const card = createMemberCard(member, idx);
    membersGrid.appendChild(card);
  });
}

/**
 * Send PATCH /members/<id> and update UI only after server confirmation.
 * Reverts checkbox and shows error if the request fails.
 */
async function handleToggleAvailability(memberId, desiredAvailable, checkboxEl) {
  if (inFlightIds.has(memberId)) {
    checkboxEl.checked = !desiredAvailable;
    return;
  }

  const previousAvailable = !desiredAvailable;
  inFlightIds.add(memberId);
  renderMembers();

  try {
    const response = await fetch(`/members/${memberId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ available: desiredAvailable }),
    });

    const data = await response.json();

    if (!response.ok || !data.member) {
      throw new Error(data.error || "Failed to update availability.");
    }

    // Apply authoritative server state
    membersState = membersState.map((item) =>
      item.id === memberId ? data.member : item
    );

    setErrorMessage("");
    showToast(
      `${data.member.name} is now ${data.member.available ? "Available" : "Unavailable"}.`,
      "success"
    );
  } catch (err) {
    // Revert toggle state in memory and UI on failure
    membersState = membersState.map((item) =>
      item.id === memberId ? { ...item, available: previousAvailable } : item
    );
    const errorMsg = err.message || "Could not update availability. Reverted change.";
    setErrorMessage(errorMsg);
    showToast(errorMsg, "error");
  } finally {
    inFlightIds.delete(memberId);
    renderMembers();
  }
}

/**
 * Fetch all team members from Flask backend (GET /members).
 */
async function fetchMembers(showSuccessToast = false) {
  setFetchingState(true);
  setErrorMessage("");

  try {
    const response = await fetch("/members", { method: "GET" });
    const data = await response.json();

    if (!response.ok || !Array.isArray(data.members)) {
      throw new Error(data.error || "Unable to retrieve team members.");
    }

    membersState = data.members;
    renderMembers();

    if (showSuccessToast) {
      showToast("Team availability refreshed.", "success");
    }
  } catch (err) {
    const message = err.message || "Failed to load team members from server.";
    setErrorMessage(message);
    showToast(message, "error");
  } finally {
    setFetchingState(false);
  }
}

// Event Listeners: Search, Filter Pills, Refresh, Reset & Mobile Nav
searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  renderMembers();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter || "all";
    filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    renderMembers();
  });
});

refreshBtn.addEventListener("click", () => {
  fetchMembers(true);
});

resetFiltersBtn.addEventListener("click", () => {
  activeFilter = "all";
  searchQuery = "";
  searchInput.value = "";
  filterButtons.forEach((b) => b.classList.toggle("active", b.dataset.filter === "all"));
  renderMembers();
});

mobileMenuToggle.addEventListener("click", () => {
  const expanded = mobileMenuToggle.getAttribute("aria-expanded") === "true";
  mobileMenuToggle.setAttribute("aria-expanded", String(!expanded));
  mainNav.classList.toggle("open", !expanded);
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenuToggle.setAttribute("aria-expanded", "false");
    mainNav.classList.remove("open");
  });
});

document.addEventListener("DOMContentLoaded", () => {
  renderCurrentDate();
  fetchMembers(false);
});