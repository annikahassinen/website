


/* HABIT MANAGEMENT */
const habitList = document.querySelector(".card .habit-item") 
const habitContainer = document.getElementById("habitList")
const todayContainer = document.getElementById("todayHabits")
const allHabitsContainer = document.getElementById("allHabits")

habits = [
  {
    id: 1,
    name: "Juo vettä",
    history: {
      "2026-04-23": true,
      "2026-04-22": false
    }
  }
]

/* BUTTONS & PROGRESS */
const progressFill = document.getElementById("progressFill")
const progressText = document.getElementById("progressText")
const dashboardInput = document.getElementById("dashboardInput")
const dashboardAddBtn = document.getElementById("dashboardAddBtn")

/* NAVIGATION */
const pages = document.querySelectorAll(".page")
const links = document.querySelectorAll("[data-page]")

/* STATS */
const totalDoneEl = document.getElementById("totalDone")
const bestStreakEl = document.getElementById("bestStreak")
const activeDaysEl = document.getElementById("activeDays")
const breakdownEl = document.getElementById("breakdown")

const ctx = document.getElementById("habitChart")
let chart



/* NAVIGATION */
function showPage(pageId) {
  pages.forEach(page => page.classList.add("hidden"))
  document.getElementById(pageId).classList.remove("hidden")

  setActive(pageId)
}

links.forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault()

    const page = link.dataset.page
    showPage(page)
  })
})

showPage("dashboard")

function setActive(pageId) {
  links.forEach(link => {
    link.classList.remove("active")
    if (link.dataset.page === pageId) {
      link.classList.add("active")
    }
  })
}

/* DATE */
function updateDate() {
  const today = new Date()
  const day = today.getDate()
  const month = today.getMonth() + 1
  document.getElementById("dateDisplay").textContent = `Hei, tänään on ${day}.${month}.`
}
updateDate()

function getDateString(date) {
  return date.toISOString().split("T")[0]
}

function getToday() {
  return getDateString(new Date())
}

function getCurrentWeekDays() {
  const now = new Date()
  const day = now.getDay() // 0 = Sunday

  const mondayOffset = day === 0 ? -6 : 1 - day

  const monday = new Date(now)
  monday.setDate(now.getDate() + mondayOffset)

  const days = []

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    days.push(d.toISOString().split("T")[0])
  }

  return days
}

/* HABIT ADDING */
document.querySelectorAll(".form button").forEach(btn => {
  btn.addEventListener("click", (e) => {
    const form = btn.closest(".form")
    const input = form.querySelector("input")
    const name = input.value.trim()
    if (!name) return

    addHabit(name)
    input.value = ""
  })
})

function editHabit(id) {
  const habit = habits.find(h => h.id === id)

  const newName = prompt("Muokkaa tottumuksen nimeä:", habit.name)

  if (!newName || newName.trim() === "") return

  habit.name = newName.trim()

  renderAll()
}

/* DASHBOARD ADDING */
function addHabit(name) {
    const today = getToday()

    habits.push({
        id: Date.now(),
        name,
        history: {
            [today]: false
        }
    })

  renderAll()
}

dashboardAddBtn.addEventListener("click", () => {
  const name = dashboardInput.value.trim()
  if (!name) return

  addHabit(name)
  dashboardInput.value = ""
})

dashboardInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    dashboardAddBtn.click()
  }
})

/* PROGRESS */
function updateProgress() {
  const today = getToday()

  const total = habits.length
  const completed = habits.filter(h => h.history[today]).length

  const percent = total === 0 ? 0 : (completed / total) * 100

  progressFill.style.width = percent + "%"
  progressText.textContent = `${completed} / ${total} tehty tänään`
}

/* RENDERING */
function renderAll() {
  renderTodayHabits()
  renderAllHabits()
  updateProgress()
  renderHistory()
  updateStats()
  saveToLocalStorage()
}

function renderHabits() {
  habitContainer.innerHTML = ""

  habits.forEach(habit => {
    const div = document.createElement("div")
    div.classList.add("habit-item")

    if (habit.completed) {
      div.classList.add("completed")
    }

    div.innerHTML = `
      <input type="checkbox" ${habit.completed ? "checked" : ""}>
      <span>${habit.name}</span>
      <span class="streak">🔥 ${habit.streak}</span>
      <button data-id="${habit.id}">🗑</button>
    `

    // toggle 
    const checkbox = div.querySelector("input")
    checkbox.addEventListener("change", () => {
      toggleHabit(habit.id)
    })

    // delete 
    const delBtn = div.querySelector("button")
    delBtn.addEventListener("click", () => {
      deleteHabit(habit.id)
    })

    habitContainer.appendChild(div)
  })

  saveToLocalStorage()
}

function renderTodayHabits() {
  const today = getToday()
  todayContainer.innerHTML = ""

  habits.forEach(habit => {
    const done = habit.history[today] || false

    const div = document.createElement("div")
    div.classList.add("habit-item")

    if (done) div.classList.add("completed")

    div.innerHTML = `
      <input type="checkbox" ${done ? "checked" : ""}>
      <span>${habit.name}</span>
    `

    div.querySelector("input").addEventListener("change", () => {
      toggleHabit(habit.id)
    })

    todayContainer.appendChild(div)
  })
}

function renderAllHabits() {
  allHabitsContainer.innerHTML = ""

  habits.forEach(habit => {
    const div = document.createElement("div")

    div.classList.add("habit-row")

    div.innerHTML = `
      <span>${habit.name}</span>
      <div>
        <button class="edit">✏️</button>
        <button class="delete">🗑</button>
      </div>
    `

    div.querySelector(".edit").addEventListener("click", () => {
        editHabit(habit.id)
    })

    div.querySelector(".delete").addEventListener("click", () => {
      deleteHabit(habit.id)
    })

    allHabitsContainer.appendChild(div)
  })
}

function renderHistory() {
  const historyContainer = document.getElementById("history")
  historyContainer.innerHTML = ""

  const days = new Set()

  habits.forEach(h => {
    Object.keys(h.history).forEach(date => days.add(date))
  })

  Array.from(days).sort().reverse().forEach(date => {
    const div = document.createElement("div")
    div.classList.add("card")

    const items = habits.map(h => {
      const done = h.history[date]
      return `<p>${done ? "✔" : "✘"} ${h.name}</p>`
    }).join("")

    div.innerHTML = `
      <h4>${date}</h4>
      ${items}
    `

    historyContainer.appendChild(div)
  })
}

/* TOGGLING */
function toggleHabit(id) {
  const today = getToday()

  habits = habits.map(habit => {
    if (habit.id === id) {
      const current = habit.history[today] || false

      return {
        ...habit,
        history: {
          ...habit.history,
          [today]: !current
        }
      }
    }
    return habit
  })

  renderAll()
}

/* DELETION */
function deleteHabit(id) {
  habits = habits.filter(h => h.id !== id)
  renderAll()
}

/* CHART */
function getWeeklyData() {
  const days = getCurrentWeekDays()

  return days.map(date => {
    let completed = 0

    habits.forEach(habit => {
      if (habit.history[date]) {
        completed++
      }
    })

    return completed
  })
}

function renderChart() {

  const days = getWeekDays()
  const data = getChartData()

  if (chart) chart.destroy()

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: days.map(d =>
        new Date(d).toLocaleDateString("fi-FI", { weekday: "short" })
      ),
      datasets: [{
        label: "Tehtyjä tottumuksia",
        data: data,
        backgroundColor: "#4f46e5"
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      }
    }
  })
}

function getChartData() {
  const days = getWeekDays()

  return days.map(date => {
    let count = 0

    habits.forEach(habit => {
      if (habit.history[date]) count++
    })

    return count
  })
}

/* STATS */
function updateStats() {
  calculateStats()
  renderChart()
  renderBreakdown()
}

function calculateStats() {

  let totalDone = 0
  let bestStreak = 0
  const activeDaysSet = new Set()

  habits.forEach(habit => {
    let streak = 0

    Object.entries(habit.history).forEach(([date, done]) => {

      if (done) {
        totalDone++
        activeDaysSet.add(date)
        streak++
        bestStreak = Math.max(bestStreak, streak)
      } else {
        streak = 0
      }
    })
  })

  totalDoneEl.textContent = totalDone
  bestStreakEl.textContent = getBestStreakAll() + " 🔥"
  activeDaysEl.textContent = activeDaysSet.size
}

function getWeekDays() {
  const now = new Date()
  const day = now.getDay()
  const diff = day === 0 ? -6 : 1 - day

  const monday = new Date(now)
  monday.setDate(now.getDate() + diff)

  const days = []

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    days.push(d.toISOString().split("T")[0])
  }

  return days
}

function renderBreakdown() {

  breakdownEl.innerHTML = ""

  const totalDays = Object.keys(
    habits.reduce((acc, h) => ({ ...acc, ...h.history }), {})
  ).length

  habits.forEach(habit => {

    const doneCount = Object.values(habit.history)
      .filter(v => v === true).length

    const percent = totalDays ? (doneCount / totalDays) * 100 : 0

    const div = document.createElement("div")
    div.classList.add("breakdown-item")

    div.innerHTML = `
      <p>${habit.name} - ${percent.toFixed(0)}%</p>
      <div class="bar">
        <div class="bar-fill" style="width:${percent}%"></div>
      </div>
    `

    breakdownEl.appendChild(div)
  })
}

/* STREAKS */
function calculateStreak(habit) {
  let streak = 0

  const date = new Date()
  let currentDate = new Date(date)

  while (true) {
    const key = getDateString(currentDate)

    if (habit.history[key]) {
      streak++
    } else {
      break
    }

    currentDate.setDate(currentDate.getDate() - 1)
  }

  return streak
}

function getBestStreak(habit) {
  let best = 0
  let current = 0

  const dates = Object.keys(habit.history).sort()

  for (let i = 0; i < dates.length; i++) {
    if (habit.history[dates[i]]) {
      current++
      best = Math.max(best, current)
    } else {
      current = 0
    }
  }

  return best
}

function getBestStreakAll() {
  let best = 0

  habits.forEach(habit => {
    best = Math.max(best, getBestStreak(habit))
  })

  return best
}

function ensureTodayExists() {
  const today = getToday()

  habits.forEach(habit => {
    if (!habit.history[today]) {
      habit.history[today] = false
    }
  })
}

/* LOCAL STORAGE */
function saveToLocalStorage() {
  localStorage.setItem("habits", JSON.stringify(habits))
}

function loadFromLocalStorage() {
  const data = JSON.parse(localStorage.getItem("habits"))

  if (data) {
    // Migrate old format to new format
    habits = data.map(habit => {
      if (habit.history) {
        return habit // already new format
      } else {
        // old format: convert to new
        const today = getToday()
        return {
          id: habit.id,
          name: habit.name,
          history: {
            [today]: habit.completed || false
          }
        }
      }
    })
  }

  renderAll()
}

loadFromLocalStorage()
ensureTodayExists()
renderAll()
