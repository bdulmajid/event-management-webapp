// ===== 1. Predefined array of event objects =====
const events = [
  { id: 1, name: "Peshawar Tech Summit", date: "2027-01-23", description: "Talks and project stalls by students and local software houses." },
  { id: 2, name: "Qawwali Night", date: "2026-10-17", description: "An open-air evening of Sufi music with dinner served on the lawn." },
  { id: 3, name: "Spring Book Fair", date: "2027-03-06", description: "Publishers, author signings and a reading corner for children." },
  { id: 4, name: "Independence Day Gala", date: "2026-08-14", description: "Flag ceremony, cultural performances and fireworks." },
  { id: 5, name: "Startup Pitch Day", date: "2027-02-12", description: "Young founders present their ideas to a panel of mentors." }
];

let nextId = events.length + 1;

// ===== 2. Elements from the page =====
const form = document.getElementById("event-form");
const nameInput = document.getElementById("event-name");
const dateInput = document.getElementById("event-date");
const descriptionInput = document.getElementById("event-description");
const warning = document.getElementById("form-warning");
const success = document.getElementById("form-success");
const searchInput = document.getElementById("search");
const eventList = document.getElementById("event-list");
const emptyMessage = document.getElementById("empty-message");

// ===== 3. Date helpers =====
// "2027-01-23" -> a local Date object at midnight
function toDate(text) {
  const [year, month, day] = text.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Whole days from today: negative = past, 0 = today
function daysFromToday(text) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((toDate(text) - today) / 86400000);
}

function longDate(text) {
  return toDate(text).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function countdown(days) {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return "In " + days + " days";
  if (days === -1) return "Yesterday";
  return Math.abs(days) + " days ago";
}

// ===== 4. Build one ticket card =====
// textContent is used so typed text is never run as HTML
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createCard(event) {
  const days = daysFromToday(event.date);
  const isPast = days < 0;
  const date = toDate(event.date);

  const card = createElement("article", "ticket " + (isPast ? "past" : "upcoming"));

  const stub = createElement("div", "stub");
  stub.append(
    createElement("span", "stub-day", String(date.getDate())),
    createElement("span", "stub-month", date.toLocaleDateString("en-GB", { month: "short" })),
    createElement("span", "stub-year", String(date.getFullYear()))
  );

  const body = createElement("div", "ticket-body");
  const meta = createElement("p", "meta");
  meta.append(
    createElement("span", "badge", isPast ? "Past" : "Upcoming"),
    createElement("span", "countdown", countdown(days))
  );

  const deleteButton = createElement("button", "btn-delete", "Delete");
  deleteButton.type = "button";
  deleteButton.setAttribute("aria-label", "Delete " + event.name);
  deleteButton.addEventListener("click", () => deleteEvent(event.id));

  body.append(
    meta,
    createElement("h3", "", event.name),
    createElement("p", "full-date", longDate(event.date)),
    createElement("p", "description", event.description),
    deleteButton
  );

  card.append(stub, body);
  return card;
}

// ===== 5. Search by name or date =====
function matchesSearch(event, query) {
  const date = toDate(event.date);
  const shortDate = date.toLocaleDateString("en-GB"); // 23/01/2027
  const searchable = [event.name, event.date, longDate(event.date), shortDate].join(" | ").toLowerCase();
  return searchable.includes(query);
}

// ===== 6. Sort, filter and display =====
function renderEvents() {
  events.sort((a, b) => toDate(a.date) - toDate(b.date)); // ascending

  const query = searchInput.value.trim().toLowerCase();
  const visible = events.filter(event => matchesSearch(event, query));

  eventList.replaceChildren(...visible.map(createCard));

  emptyMessage.hidden = visible.length > 0;
  emptyMessage.textContent = events.length === 0 ? "No events yet. Add the first one." : "No events match your search.";

  const pastCount = events.filter(event => daysFromToday(event.date) < 0).length;
  document.getElementById("count-upcoming").textContent = events.length - pastCount;
  document.getElementById("count-past").textContent = pastCount;
  document.getElementById("count-total").textContent = events.length;
}

// ===== 7. Delete an event =====
function deleteEvent(id) {
  const index = events.findIndex(event => event.id === id);
  if (index !== -1) events.splice(index, 1);
  success.hidden = true;
  renderEvents();
}

// ===== 8. Validate the form and add an event =====
form.addEventListener("submit", e => {
  e.preventDefault();
  success.hidden = true;

  const fields = [
    { input: nameInput, label: "Event Name" },
    { input: dateInput, label: "Event Date" },
    { input: descriptionInput, label: "Event Description" }
  ];
  const missing = fields.filter(field => field.input.value.trim() === "");
  fields.forEach(field => field.input.classList.toggle("invalid", missing.includes(field)));

  if (missing.length > 0) {
    warning.textContent = "Please fill in: " + missing.map(field => field.label).join(", ") + ".";
    warning.hidden = false;
    missing[0].input.focus();
    return;
  }

  events.push({
    id: nextId++,
    name: nameInput.value.trim(),
    date: dateInput.value,
    description: descriptionInput.value.trim()
  });

  warning.hidden = true;
  success.textContent = "\"" + nameInput.value.trim() + "\" was added to the line-up.";
  success.hidden = false;
  form.reset();
  searchInput.value = "";
  renderEvents();
});

// Remove the red outline as soon as the user types
form.addEventListener("input", e => {
  e.target.classList.remove("invalid");
  if (!form.querySelector(".invalid")) warning.hidden = true;
});
searchInput.addEventListener("input", renderEvents);

// ===== 9. Start =====
document.getElementById("year").textContent = new Date().getFullYear();
renderEvents();
