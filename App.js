const blocks = document.getElementsByClassName('blocks');
const pages = document.getElementsByClassName('page');

const monthYearEl = document.getElementById("month-year");
const dayEl = document.getElementById("day");
const todayTagEl = document.querySelector(".today_tag");
const yearmonthdayEL = document.getElementById("date-month-year");
const yearmonthdayEl2= document.getElementById("date-month-year_modal");
const daysGrid = document.getElementById("days-grid");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const todayBtn = document.getElementById("today-btn");

const modal = document.getElementById("my-modal");
const openBtn = document.getElementsByClassName("open-btn");
const closeBtn = document.getElementById("close-btn");
const cancelBtn = document.getElementById("cancel-btn");
const saveBtn = document.getElementById("save-btn");
const deleteBtn = document.getElementById("delete-btn");
const calendar_prev = document.getElementById("back-to-calendar");

const API_URL = "http://localhost:8001/calendar_notes";
const noteTabBtn = document.getElementById("note_button");
const reminderTabBtn = document.getElementById("reminder_button");
const modalHeaderType = document.getElementById("modal-header-type");
const titleInput = document.getElementById("title");
const detailsInput = document.getElementById("details");
const timeContainer = document.getElementById("time-container");
const timeInput = document.getElementById("reminder-time");

let currentType = "note"; // "note" or "reminder"
let editingId = null;     // null when creating new, stores ID when editing
let allNotes = [];
let allReminders = [];

let currentDate = new Date(); // Starts at today's real date
let selectedDate = new Date();
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// เปลี่ยนค่าจาก block2
function updateBlock2() {
    const today = new Date();
    const isToday = selectedDate.getDate() === today.getDate() && selectedDate.getMonth() === today.getMonth() && selectedDate.getFullYear() === today.getFullYear();

    dayEl.textContent = days[selectedDate.getDay()];
    yearmonthdayEL.textContent = selectedDate.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });
    yearmonthdayEl2.textContent = selectedDate.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });

    // show "TODAY" tag only when selectedDate is today
    if (isToday) {
        todayTagEl.classList.add("active");
    } else {
        todayTagEl.classList.remove("active");
    }

}

// for clicking prev or next buttons or clicking the previous month
function prevMonth() {
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
}

function nextMonth() {
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
}

function goToToday() {
    currentDate = new Date();
    selectedDate = new Date();
    updateBlock2();
    renderCalendar();
}

//เปลี่ยน page
for (let i = 0; i < blocks.length; i++) {
    blocks[i].addEventListener('click', function () {
    // 1. Remove 'active' from every block
    for (let j = 0; j < blocks.length; j++) {
      blocks[j].classList.remove('active');
      pages[j].classList.remove('active');
    }

    // 2. Add 'active' only to the clicked block
    this.classList.add('active');

    // 3. Show only the matching page and be active when clicked
    const pageToShow = this.getAttribute('data-page');
    document.getElementById(pageToShow).classList.add('active');

  });
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth(); // 0 = Jan, 11 = Dec

    // 1. แสดงเป็น เดือน ปี
    monthYearEl.textContent = currentDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });

    // 2. หาว่าวันไหนเป็นวันที่ 1 (0 = Sun, 6 = Sat)
    const firstDayIndex = new Date(year, month, 1).getDay();

    // 3. หาจำนวนวันในเดือนปัจจุบัน และเดือนก่อนหน้า
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    daysGrid.innerHTML = "";
    const today = new Date();

    // 4. ใส่วันที่ท้ายเดือนก่อนหน้า (Previous Month)
    for (let i = firstDayIndex; i > 0; i--) {
        const prevDiv = document.createElement("div");
        const prevDayNum = prevMonthLastDay - i + 1;
        prevDiv.innerHTML = `<span>${prevDayNum}</span>`;
        prevDiv.classList.add("empty");
        prevDiv.addEventListener("click", () => {
            selectedDate = new Date(year, month - 1, prevDayNum);
            updateBlock2();
            prevMonth();
        });
        daysGrid.appendChild(prevDiv);
    }

    // 5. ใส่วันที่จริงๆลงในปฏิทิน
    for (let day = 1; day <= totalDays; day++) {
        const dayDiv = document.createElement("div");
         dayDiv.innerHTML = `<span>${day}</span>`;

         const cellDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const cellNotes = allNotes.filter(n => n.date && n.date.startsWith(cellDateStr));
        const cellReminders = allReminders.filter(r => r.date && r.date.startsWith(cellDateStr));

        const combinedEntries = [
            ...cellNotes.map(n => ({ type: 'note', topic: n.topic })),
            ...cellReminders.map(r => ({ type: 'reminder', topic: r.topic }))
        ];

        if (combinedEntries.length > 0) {
            const eventsContainer = document.createElement("div");
            eventsContainer.className = "day-events";

            // Show up to 2 pills so they fit inside the 80px cell height
            combinedEntries.slice(0, 2).forEach(entry => {
                const pill = document.createElement("div");
                pill.className = `day-pill ${entry.type}`;
                pill.innerHTML = `<i class="dot"></i><span style="all: unset; overflow: hidden; text-overflow: ellipsis;">${entry.topic}</span>`;
                eventsContainer.appendChild(pill);
            });

            if (combinedEntries.length > 2) {
                const moreEl = document.createElement("div");
                moreEl.className = "day-pill-more";
                moreEl.textContent = `+${combinedEntries.length - 2} more`;
                eventsContainer.appendChild(moreEl);
            }

            dayDiv.appendChild(eventsContainer);
        }
        
        // Check if this box matches today's exact date
        if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear())
            {
                dayDiv.classList.add("today");
            }
        
        // Highlight if this box is the currently selected date
        if (day === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear()) {
            dayDiv.classList.add("selected");
            dayDiv.style.border = "2px solid #a8452e";
            dayDiv.style.backgroundColor = "#fff1e8";
        }

        // Select this date when clicked
        dayDiv.addEventListener("click", function () {
            selectedDate = new Date(year, month, day);
            updateBlock2();
            renderCalendar();
            
        });

        daysGrid.appendChild(dayDiv);
    }

    // 6. ใส่วันที่ต้นเดือนถัดไปให้เต็มแถวสุดท้าย (Next Month)
    const totalCellsUsed = firstDayIndex + totalDays;
    const remainingCells = (7 - (totalCellsUsed % 7)) % 7;

    for (let day = 1; day <= remainingCells; day++) {
        const nextDiv = document.createElement("div");
        nextDiv.innerHTML = `<span>${day}</span>`;
        nextDiv.classList.add("empty");
        nextDiv.addEventListener("click", function () {
            selectedDate = new Date(year, month + 1, day);
            updateBlock2();
            nextMonth();
        });
        daysGrid.appendChild(nextDiv);
    }
}

// a function for 'back to calendar' buttons in All notes and Reminders pages
document.querySelectorAll("#back-to-calendar").forEach(btn => {
    btn.addEventListener("click", () => {
        // Trigger a click on the first sidebar block ("Calendar")
        const calendarSidebarBlock = document.querySelector('.blocks[data-page="calendar-page"]') || blocks[0];
        if (calendarSidebarBlock) {
            calendarSidebarBlock.click();
        }
    });
});


// Switch months
prevBtn.addEventListener("click", prevMonth);

nextBtn.addEventListener("click", nextMonth);

//to today date
todayBtn.addEventListener("click", goToToday);

updateBlock2();
renderCalendar();

// The newly added functions
for (let i = 0; i < openBtn.length; i++) {
    openBtn[i].addEventListener("click", function () {
        modal.showModal();
    });
}

closeBtn.addEventListener("click", function () {
    modal.close();
});

cancelBtn.addEventListener("click", function () {
    modal.close();
});

function formatDateString(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function setModalType(type) {
    currentType = type;
    if (type === "note") {
        noteTabBtn.classList.add("active");
        reminderTabBtn.classList.remove("active");
        timeContainer.style.display = "none";
        modalHeaderType.textContent = editingId ? "Edit note" : "New note";
        saveBtn.textContent = "Save note";
    } else {
        reminderTabBtn.classList.add("active");
        noteTabBtn.classList.remove("active");
        timeContainer.style.display = "block";
        modalHeaderType.textContent = editingId ? "Edit reminder" : "New reminder";
        saveBtn.textContent = "Save reminder";
    }
}

noteTabBtn.addEventListener("click", () => setModalType("note"));
reminderTabBtn.addEventListener("click", () => setModalType("reminder"));

// 3. Fetch all notes & reminders from Express -> MySQL
async function loadAllData() {
    try {
        const [notesRes, remindersRes] = await Promise.all([
            fetch(`${API_URL}/notes`),
            fetch(`${API_URL}/reminders`)
        ]);

        allNotes = await notesRes.json();
        allReminders = await remindersRes.json();

        renderEntries();
        renderCalendar();
    } catch (err) {
        console.error("Failed to connect to server:", err);
    }
}

// 4. Display entries on the page
function renderEntries() {
    const selectedStr = formatDateString(selectedDate);

    // Filter reminders for the currently clicked date on the calendar
    const dayReminders = allReminders.filter(r => r.date && r.date.startsWith(selectedStr));
    const dayNotes = allNotes.filter(r => r.date && r.date.startsWith(selectedStr));

    // Render into All Notes tab
    const allNotesBody = document.getElementById("allnote_blocks_body");
    if (allNotesBody) {
        // onclick="openEditModal('note', ${note.id})"
        allNotesBody.innerHTML = allNotes.map(note => `
            <div class="entries note">
                <div style="display: flex; background-color: #f6e4bc; width: fit-content; padding: 5px; border-radius: 5px; font-size: small; margin-bottom: 10px;">
                    <i class="fa-regular fa-note-sticky"></i>&nbsp;&nbsp;
                    <p>Note</p>
                </div>
                <div style="margin-bottom: 10px;">
                    <button href="#" class="open-btn" style="width: 100%; background-color: transparent; padding: 0; font-size: medium; display: flex;" onclick="openEditModal('note', ${note.id})">
                        <strong>${note.topic}</strong>
                        <div style="margin-left: auto;">&gt;</div>
                    </button>
                </div>
                <div style="overflow-wrap: break-word; word-wrap: break-word; margin-bottom: 10px;">
                    <p>${note.description || ""}</p>
                </div>   
                <small>${note.date ? new Date(note.date.replace(" ", "T")).toDateString() : ""}</small>
            </div>
        `).join("");
    }

    // Render into Reminders tab
    const remindersBody = document.getElementById("reminder_blocks_body");
    if (remindersBody) {
        remindersBody.innerHTML = allReminders.map(rem => `
            <div class="entries reminder">
                <div style="display: flex; background-color: #eedcea; width: fit-content; padding: 5px; border-radius: 5px; font-size: small; margin-bottom: 10px;">
                    <i class="fa-regular fa-bell"></i>&nbsp;&nbsp;
                    <p>Reminder</p>
                </div>
                <div style="margin-bottom: 10px;">
                    <button href="#" class="open-btn" style="width: 100%; background-color: transparent; padding: 0; font-size: medium; display: flex;" onclick="openEditModal('reminder', ${rem.id})">
                        <strong>${rem.topic}</strong>
                        <div style="margin-left: auto;">&gt;</div>
                    </button>
                </div>
                <div style="overflow-wrap: break-word; word-wrap: break-word; margin-bottom: 10px;">
                    <p>${rem.description || ""}</p>
                </div>
                <div style="display: flex; font-size: small;">
                    <i class="fa-regular fa-clock"></i>&nbsp;&nbsp;
                    <small>${rem.date}</small>
                </div>
            </div>
        `).join("");
    }

    // Render selected day's reminders into #block2-body
    const block2Body = document.getElementById("block2-body");
    const countEl = document.getElementById("numbers_of_entries");
    const totaldays = dayReminders.length+dayNotes.length;
    if (countEl) {
        
        countEl.textContent = totaldays+" "+"entries";
    }

    if (block2Body) {
        const emptyCard = block2Body.querySelector(".entries.none");
        if (emptyCard) {
            emptyCard.style.display = totaldays > 0 ? "none" : "grid";
        }

        // Remove old dynamic cards before re-rendering
        block2Body.querySelectorAll(".dynamic-entry").forEach(el => el.remove());

        dayNotes.forEach(rem => {
            const card = document.createElement("div");
            card.className = "entries note dynamic-entry";
            card.style.cursor = "pointer";
            card.innerHTML = `
                <div style="display: flex; background-color: #f6e4bc; width: fit-content; padding: 5px; border-radius: 5px; font-size: small; margin-bottom: 10px;">
                    <i class="fa-regular fa-note-sticky"></i>&nbsp;&nbsp;
                    <p>Note</p>
                </div>
                <div style="margin-bottom: 10px;">
                    <button href="#" class="open-btn" style="width: 100%; background-color: transparent; padding: 0; font-size: medium; display: flex;">
                        <strong>${rem.topic}</strong>
                        <div style="margin-left: auto;">&gt;</div>
                    </button>
                </div>
                <div style="overflow-wrap: break-word; word-wrap: break-word; margin-bottom: 10px;">
                    <p>${rem.description || ""}</p>
                </div>
            `;
            card.addEventListener("click", () => openEditModal("note", rem.id));
            block2Body.appendChild(card);
        })

        dayReminders.forEach(rem => {
            const card = document.createElement("div");
            card.className = "entries reminder dynamic-entry";
            card.style.cursor = "pointer";
            card.innerHTML = `
                <div style="display: flex; background-color: #eedcea; width: fit-content; padding: 5px; border-radius: 5px; font-size: small; margin-bottom: 10px;">
                    <i class="fa-regular fa-bell"></i>&nbsp;&nbsp;
                    <p>Reminder</p>
                </div>
                <div style="margin-bottom: 10px;">
                    <button href="#" class="open-btn" style="width: 100%; background-color: transparent; padding: 0; font-size: medium; display: flex;">
                        <strong>${rem.topic}</strong>
                        <div style="margin-left: auto;">&gt;</div>
                    </button>
                </div>
                <div style="overflow-wrap: break-word; word-wrap: break-word; margin-bottom: 10px;">
                    <p>${rem.description || ""}</p>
                </div>
                <div style="display: flex; font-size: small;">
                    <i class="fa-regular fa-clock"></i>&nbsp;&nbsp;
                    <small>${rem.date.split(" ")[1] || ""}</small>
                </div>
            `;
            card.addEventListener("click", () => openEditModal("reminder", rem.id));
            block2Body.appendChild(card);
        });
    }
}

// 5. Open Modal (New vs Edit)

function openNewModal(defaultType = "note") {
    editingId = null;
    titleInput.value = "";
    detailsInput.value = "";
    if (timeInput) timeInput.value = "09:00";
    deleteBtn.style.display = "none";
    setModalType(defaultType);
    modal.showModal();
}

for (let i = 0; i < openBtn.length; i++) {
    openBtn[i].addEventListener("click", () => openNewModal("note"));
}

window.openEditModal = function (type, id) {
    editingId = id;
    deleteBtn.style.display = "inline-block";
    setModalType(type);

    const item = type === "note"
        ? allNotes.find(n => n.id === id)
        : allReminders.find(r => r.id === id);

    if (!item) return;

    titleInput.value = item.topic;
    detailsInput.value = item.description || "";
    if (type === "reminder" && item.date) {
        const timePart = item.date.split(" ")[1];
        if (timePart) timeInput.value = timePart.slice(0, 5);
    }
    modal.showModal();
};

closeBtn.addEventListener("click", () => modal.close());
cancelBtn.addEventListener("click", () => modal.close());

// 6. Save (POST for new, PUT for edit)
saveBtn.addEventListener("click", async () => {
    const endpoint = currentType === "note" ? `${API_URL}/notes` : `${API_URL}/reminders`;
    const dateStr = formatDateString(selectedDate);

    const payload = {
        topic: titleInput.value.trim(),
        description: detailsInput.value.trim() || "-", // Backend requires non-empty description
        date: dateStr
    };

    if (currentType === "reminder") {
        const dateStr = formatDateString(selectedDate);
        const timeStr = timeInput.value || "00:00";
        payload.date = `${dateStr} ${timeStr}:00`; // Matches MySQL DATETIME
    }

    const url = editingId ? `${endpoint}/${editingId}` : endpoint;
    const method = editingId ? "PUT" : "POST";

    try {
        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const result = await res.json();

        if (!res.ok) {
            alert(result.errors ? result.errors.join("\n") : result.message);
            return;
        }

        modal.close();
        await loadAllData();
    } catch (err) {
        console.error("Save error:", err);
    }
});

// 7. Delete (DELETE)
deleteBtn.addEventListener("click", async () => {
    if (!editingId) return;
    const endpoint = currentType === "note" ? `${API_URL}/notes/${editingId}` : `${API_URL}/reminders/${editingId}`;

    try {
        await fetch(endpoint, { method: "DELETE" });
        modal.close();
        await loadAllData();
    } catch (err) {
        console.error("Delete error:", err);
    }
});

// Re-render side panel whenever user clicks a new date on the calendar
const originalUpdateBlock2 = updateBlock2;
updateBlock2 = function () {
    originalUpdateBlock2();
    renderEntries();
};

// Initial load
loadAllData();