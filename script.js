document.addEventListener("DOMContentLoaded", () => {
  const profilesPage = document.getElementById("profilesPage");
  const homePage = document.getElementById("homePage");
  const backBtn = document.getElementById("backBtn");
  const activeUserLabel = document.getElementById("activeUserLabel");
  const dashboardTitle = document.getElementById("dashboardTitle");
  const profilesList = document.getElementById("profilesList");
  const addProfileBtn = document.getElementById("addProfileBtn");
  const taskList = document.getElementById("taskList");
  const emptyState = document.getElementById("emptyState");
  const taskInput = document.getElementById("taskInput");
  const addTaskBtn = document.getElementById("addTaskBtn");
  const fabBtn = document.getElementById("fabBtn");
  const quickAddModal = document.getElementById("quickAddModal");
  const quickTaskInput = document.getElementById("quickTaskInput");
  const quickAddBtn = document.getElementById("quickAddBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");

  let userTasks = JSON.parse(localStorage.getItem("smartTasks")) || {};
  let currentUser = null;

  // Background animation
  gsap.to(".bg-blob", { y: 30, repeat: -1, yoyo: true, duration: 10, ease: "sine.inOut" });
  document.addEventListener("mousemove", e => {
    gsap.to(".bg-blob", {
      x: (e.clientX - window.innerWidth / 2) * 0.02,
      y: (e.clientY - window.innerHeight / 2) * 0.02,
      duration: 1.2,
      ease: "power2.out"
    });
  });

  // Render saved profiles
  Object.keys(userTasks).forEach(name => createProfileCard(name));

  addProfileBtn.addEventListener("click", () => {
    const name = prompt("Enter profile name:")?.trim();
    if (!name) return;
    if (userTasks[name]) return alert("Profile already exists.");
    userTasks[name] = [];
    saveData();
    createProfileCard(name);
  });

  function createProfileCard(name) {
    const card = document.createElement("button");
    card.className = "profile-card";
    card.innerHTML = `<div class="profile-avatar"><span>${name[0].toUpperCase()}</span></div><p class="profile-name">${name}</p>`;
    profilesList.insertBefore(card, addProfileBtn);
    card.addEventListener("click", () => openDashboard(name));
    gsap.from(card, { opacity: 0, y: 20, duration: 0.4, ease: "power2.out" });
  }

  function openDashboard(name) {
    currentUser = name;
    activeUserLabel.textContent = name;
    dashboardTitle.textContent = `${name}’s Taskboard`;

    gsap.to(profilesPage, {
      opacity: 0,
      duration: 0.4,
      onComplete: () => {
        profilesPage.classList.remove("active");
        profilesPage.style.display = "none";
        homePage.style.display = "flex";
        homePage.classList.add("active");
        gsap.fromTo(homePage, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 });
        renderTasks();
        heroFloat();
      }
    });
  }

  backBtn.addEventListener("click", () => {
    gsap.to(homePage, {
      opacity: 0,
      duration: 0.4,
      onComplete: () => {
        homePage.classList.remove("active");
        homePage.style.display = "none";
        profilesPage.style.display = "flex";
        profilesPage.classList.add("active");
        gsap.fromTo(profilesPage, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 });
      }
    });
  });

  // === Task Logic ===
  addTaskBtn.addEventListener("click", addTask);
  taskInput.addEventListener("keydown", e => e.key === "Enter" && addTask());
  fabBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);
  quickAddBtn.addEventListener("click", addQuickTask);
  quickTaskInput.addEventListener("keydown", e => e.key === "Enter" && addQuickTask());

  function addTask() {
    const val = taskInput.value.trim();
    if (!val) return shake(taskInput);
    createTask(val);
    taskInput.value = "";
  }

  function addQuickTask() {
    const val = quickTaskInput.value.trim();
    if (!val) return shake(quickTaskInput);
    createTask(val);
    quickTaskInput.value = "";
    closeModal();
  }

  function createTask(text) {
    const task = { text, completed: false };
    userTasks[currentUser].unshift(task);
    saveData();
    const li = buildTaskItem(task);
    taskList.prepend(li);
    updateEmptyState();
    gsap.from(li, { opacity: 0, y: 15, duration: 0.3 });
  }

  function buildTaskItem(task) {
    const li = document.createElement("li");
    li.className = `task-item${task.completed ? " completed" : ""}`;
    li.innerHTML = `
      <button class="task-checkbox">${task.completed ? "✔" : ""}</button>
      <div class="task-text">
        <span class="${task.completed ? "completed-text" : ""}">${task.text}</span>
      </div>
      <div class="task-actions">
        <button class="icon-btn complete">✔</button>
        <button class="icon-btn delete">🗑</button>
      </div>
    `;
    li.querySelector(".complete").addEventListener("click", () => toggleTask(li, task));
    li.querySelector(".delete").addEventListener("click", () => deleteTask(li, task));
    return li;
  }

  function toggleTask(li, task) {
    task.completed = !task.completed;
    saveData();
    li.classList.toggle("completed");
    li.querySelector(".task-checkbox").textContent = task.completed ? "✔" : "";
    li.querySelector(".task-text span").classList.toggle("completed-text");
  }

  function deleteTask(li, task) {
    gsap.to(li, {
      opacity: 0,
      y: 20,
      duration: 0.25,
      onComplete: () => {
        li.remove();
        userTasks[currentUser] = userTasks[currentUser].filter(t => t !== task);
        saveData();
        updateEmptyState();
      }
    });
  }

  function renderTasks() {
    taskList.innerHTML = "";
    (userTasks[currentUser] || []).forEach(t => taskList.appendChild(buildTaskItem(t)));
    updateEmptyState();
  }

  function updateEmptyState() {
    emptyState.style.display = taskList.children.length ? "none" : "block";
  }

  function heroFloat() {
    gsap.to(".hero-orbit", { rotate: "+=360", duration: 40, repeat: -1, ease: "none" });
    gsap.to(".hero-center", { y: 8, repeat: -1, yoyo: true, duration: 3, ease: "sine.inOut" });
  }

  function openModal() {
    if (!currentUser) return shake(profilesPage);
    quickAddModal.style.display = "flex";
    gsap.fromTo(".modal-content", { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25 });
  }

  function closeModal() {
    gsap.to(".modal-content", {
      scale: 0.95,
      opacity: 0,
      duration: 0.2,
      onComplete: () => (quickAddModal.style.display = "none")
    });
  }

  function shake(target) {
    gsap.fromTo(target, { x: -5 }, { x: 5, duration: 0.08, repeat: 3, yoyo: true });
  }

  function saveData() {
    localStorage.setItem("smartTasks", JSON.stringify(userTasks));
  }
});
