import "./style.css";
import { get, set } from "idb-keyval";

interface Task {
  id: number;
  text: string;
  done: boolean;
}

let tasks: Task[] = [];
let filter = "";

const form = document.querySelector<HTMLFormElement>("#task-form")!;
const input = document.querySelector<HTMLInputElement>("#task-input")!;
const list = document.querySelector<HTMLUListElement>("#task-list")!;
const status = document.querySelector<HTMLParagraphElement>("#status")!;
const search = document.querySelector<HTMLInputElement>("#search")!;
const quoteEl = document.querySelector<HTMLParagraphElement>("#quote")!;
const themeBtn = document.querySelector<HTMLButtonElement>("#theme-btn")!;

function announce(message: string) {
  status.textContent = message;
}

async function save() {
  await set("tasks", tasks);
}

function render() {
  list.innerHTML = "";
  const visible = tasks.filter((t) => t.text.toLowerCase().includes(filter));

  if (visible.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No tasks to show.";
    list.append(empty);
    return;
  }

  for (const t of visible) {
    const li = document.createElement("li");
    li.dataset.id = String(t.id);
    if (t.done) li.classList.add("done");

    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = t.done;
    const span = document.createElement("span");
    span.textContent = t.text;
    label.append(box, span);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "delete";
    del.textContent = "Delete";
    del.setAttribute("aria-label", `Delete task: ${t.text}`);

    li.append(label, del);
    list.append(li);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ id: Date.now(), text, done: false });
  input.value = "";
  await save();
  render();
  announce(`Task added: ${text}`);
});

// Event delegation: ONE listener on the list handles every task
list.addEventListener("click", async (e) => {
  const target = e.target as HTMLElement;
  const li = target.closest("li");
  if (!li || !li.dataset.id) return;
  const id = Number(li.dataset.id);

  if (target.matches(".delete")) {
    tasks = tasks.filter((t) => t.id !== id);
    await save();
    render();
    announce("Task deleted");
    input.focus();
  } else if (target.matches("input[type='checkbox']")) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    task.done = (target as HTMLInputElement).checked;
    li.classList.toggle("done", task.done);
    await save();
  }
});

// ---- Light / Dark toggle ----
function applyTheme(theme: string) {
  document.documentElement.dataset.theme = theme;
  themeBtn.setAttribute("aria-checked", String(theme === "dark"));
  localStorage.setItem("theme", theme);
}

themeBtn.addEventListener("click", () => {
  const isDark = document.documentElement.dataset.theme === "dark";
  applyTheme(isDark ? "light" : "dark");
});

// ---- Quote (async/await) ----
async function loadQuote() {
  quoteEl.textContent = "Loading quote…";
  try {
    const res = await fetch("https://dummyjson.com/quotes/random");
    if (!res.ok) throw new Error("Bad response");
    const data: { quote: string; author: string } = await res.json();
    quoteEl.textContent = `"${data.quote}" — ${data.author}`;
  } catch {
    quoteEl.textContent = "Quote unavailable (you may be offline).";
  }
}

// ---- Debounced search (closure) ----
function debounce(fn: () => void, delay: number) {
  let timer = 0; // the closure remembers this
  return () => {
    clearTimeout(timer);
    timer = window.setTimeout(fn, delay);
  };
}

search.addEventListener(
  "input",
  debounce(() => {
    filter = search.value.trim().toLowerCase();
    render();
  }, 300)
);

// ---- Start the app ----
async function init() {
  applyTheme(localStorage.getItem("theme") ?? "light");
  tasks = (await get<Task[]>("tasks")) ?? [];
  render();
  loadQuote();
}
init();

// ---- Offline support (production build only) ----
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js");
  });
}
