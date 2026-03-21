const studentForm = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const classInput = document.getElementById("studentClass");
const gradeInput = document.getElementById("studentGrade");
const formMessage = document.getElementById("formMessage");
const clearFormBtn = document.getElementById("clearFormBtn");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const resetBtn = document.getElementById("resetBtn");
const emptyState = document.getElementById("emptyState");

const tableBody = document.getElementById("studentsTableBody");
const classSummary = document.getElementById("classSummary");
const studentsCountEl = document.getElementById("studentsCount");
const classroomsCountEl = document.getElementById("classroomsCount");
const averageGradeEl = document.getElementById("averageGrade");
const rowTemplate = document.getElementById("rowTemplate");

let sequence = 4;
const students = [
  { id: 1, name: "سارة محمد", classroom: "الأول", grade: 96 },
  { id: 2, name: "عمر خالد", classroom: "الثالث", grade: 82 },
  { id: 3, name: "ليلى محمود", classroom: "الثاني", grade: 67 }
];

function getRating(grade) {
  if (grade >= 90) return { label: "ممتاز", className: "rating-excellent" };
  if (grade >= 75) return { label: "جيد جدًا", className: "rating-good" };
  if (grade >= 50) return { label: "ناجح", className: "rating-pass" };
  return { label: "راسب", className: "rating-fail" };
}

function setFormMessage(message, type = "") {
  formMessage.textContent = message;
  formMessage.className = "form-message";
  if (type) formMessage.classList.add(type);
}

function updateGlobalStats(allStudents) {
  studentsCountEl.textContent = String(allStudents.length);
  classroomsCountEl.textContent = String(new Set(allStudents.map((s) => s.classroom)).size);
  const avg = allStudents.length
    ? (allStudents.reduce((sum, s) => sum + s.grade, 0) / allStudents.length).toFixed(1)
    : "0";
  averageGradeEl.textContent = avg;
}

function renderTable(data) {
  tableBody.innerHTML = "";

  if (!data.length) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  data.forEach((student) => {
    const row = rowTemplate.content.firstElementChild.cloneNode(true);
    row.querySelector(".name").textContent = student.name;
    row.querySelector(".classroom").textContent = student.classroom;
    row.querySelector(".grade").textContent = student.grade;

    const rating = getRating(student.grade);
    const ratingCell = row.querySelector(".rating");
    ratingCell.textContent = rating.label;
    ratingCell.className = `rating ${rating.className}`;

    const deleteBtn = row.querySelector(".delete-btn");
    deleteBtn.dataset.id = String(student.id);

    tableBody.appendChild(row);
  });
}

function renderClassSummary(data) {
  classSummary.innerHTML = "";
  if (!data.length) {
    classSummary.innerHTML = "<li>لا توجد بيانات لعرض الملخص.</li>";
    return;
  }

  const grouped = data.reduce((acc, student) => {
    if (!acc[student.classroom]) acc[student.classroom] = [];
    acc[student.classroom].push(student.grade);
    return acc;
  }, {});

  Object.entries(grouped)
    .sort(([a], [b]) => a.localeCompare(b, "ar"))
    .forEach(([classroom, grades]) => {
      const avg = (grades.reduce((sum, g) => sum + g, 0) / grades.length).toFixed(1);
      const li = document.createElement("li");
      li.textContent = `${classroom}: عدد الطلاب ${grades.length} - متوسط الدرجات ${avg}`;
      classSummary.appendChild(li);
    });
}

function getVisibleStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const sorted = [...students];

  if (sortSelect.value === "name") {
    sorted.sort((a, b) => a.name.localeCompare(b.name, "ar"));
  } else if (sortSelect.value === "gradeDesc") {
    sorted.sort((a, b) => b.grade - a.grade);
  } else if (sortSelect.value === "gradeAsc") {
    sorted.sort((a, b) => a.grade - b.grade);
  } else {
    sorted.sort((a, b) => b.id - a.id);
  }

  if (!query) return sorted;

  return sorted.filter(
    (student) =>
      student.name.toLowerCase().includes(query) || student.classroom.toLowerCase().includes(query)
  );
}

function rerender() {
  const visible = getVisibleStudents();
  renderTable(visible);
  renderClassSummary(visible);
  updateGlobalStats(students);
}

studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const classroom = classInput.value;
  const grade = Number(gradeInput.value);

  if (!name || name.length < 3 || !classroom || Number.isNaN(grade) || grade < 0 || grade > 100) {
    setFormMessage("يرجى إدخال بيانات صحيحة (اسم 3 أحرف على الأقل ودرجة بين 0 و100).", "error");
    return;
  }

  students.push({ id: sequence, name, classroom, grade });
  sequence += 1;

  studentForm.reset();
  setFormMessage("تمت إضافة الطالب بنجاح.", "success");
  rerender();
});

clearFormBtn.addEventListener("click", () => {
  studentForm.reset();
  setFormMessage("تم تفريغ الحقول.");
});

searchInput.addEventListener("input", rerender);
sortSelect.addEventListener("change", rerender);

tableBody.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement) || !target.classList.contains("delete-btn")) return;

  const id = Number(target.dataset.id);
  const index = students.findIndex((student) => student.id === id);
  if (index === -1) return;

  students.splice(index, 1);
  setFormMessage("تم حذف الطالب.", "success");
  rerender();
});

resetBtn.addEventListener("click", () => {
  searchInput.value = "";
  sortSelect.value = "newest";
  setFormMessage("تم إعادة ضبط البحث والترتيب.");
  rerender();
});

rerender();
