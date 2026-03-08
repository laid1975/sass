const studentForm = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const classInput = document.getElementById("studentClass");
const gradeInput = document.getElementById("studentGrade");
const searchInput = document.getElementById("searchInput");
const resetBtn = document.getElementById("resetBtn");
const tableBody = document.getElementById("studentsTableBody");
const classSummary = document.getElementById("classSummary");
const studentsCountEl = document.getElementById("studentsCount");
const classroomsCountEl = document.getElementById("classroomsCount");
const rowTemplate = document.getElementById("rowTemplate");

const students = [
  { name: "سارة محمد", classroom: "الأول", grade: 96 },
  { name: "عمر خالد", classroom: "الثالث", grade: 82 },
  { name: "ليلى محمود", classroom: "الثاني", grade: 67 }
];

function getRating(grade) {
  if (grade >= 90) return { label: "ممتاز", className: "rating-excellent" };
  if (grade >= 75) return { label: "جيد جدًا", className: "rating-good" };
  if (grade >= 50) return { label: "ناجح", className: "rating-pass" };
  return { label: "راسب", className: "rating-fail" };
}

function renderTable(data) {
  tableBody.innerHTML = "";
  data.forEach((student) => {
    const row = rowTemplate.content.firstElementChild.cloneNode(true);
    row.querySelector(".name").textContent = student.name;
    row.querySelector(".classroom").textContent = student.classroom;
    row.querySelector(".grade").textContent = student.grade;

    const rating = getRating(student.grade);
    const ratingCell = row.querySelector(".rating");
    ratingCell.textContent = rating.label;
    ratingCell.className = `rating ${rating.className}`;

    tableBody.appendChild(row);
  });

  studentsCountEl.textContent = String(data.length);
  classroomsCountEl.textContent = String(new Set(data.map((s) => s.classroom)).size);
}

function renderClassSummary(data) {
  classSummary.innerHTML = "";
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

function rerender(data = students) {
  renderTable(data);
  renderClassSummary(data);
}

studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const newStudent = {
    name: nameInput.value.trim(),
    classroom: classInput.value,
    grade: Number(gradeInput.value)
  };

  students.push(newStudent);
  studentForm.reset();
  rerender(students);
});

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    rerender(students);
    return;
  }

  const filtered = students.filter((student) =>
    student.name.toLowerCase().includes(query) || student.classroom.toLowerCase().includes(query)
  );
  rerender(filtered);
});

resetBtn.addEventListener("click", () => {
  searchInput.value = "";
  studentForm.reset();
  rerender(students);
});

rerender();
