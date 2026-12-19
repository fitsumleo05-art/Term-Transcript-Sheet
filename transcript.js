const byId = (id) => document.getElementById(id);

const ui = {
    name: byId("pupilName"),
    track: byId("pupilTrack"),
    term: byId("pupilTerm"),
    rows: byId("rowsContainer"),
    addBtn: byId("appendRowBtn"),
    calcBtn: byId("finalizeBtn"),
    clearBtn: byId("startOverBtn"),
    alert: byId("alertLine"),
    box: byId("verdictBox"),
    owner: byId("verdictOwner"),
    sub: byId("verdictSub"),
    letter: byId("verdictLetter"),
    percent: byId("verdictPercent"),
    total: byId("verdictTotal"),
    status: byId("verdictStatus"),
    praise: byId("verdictPraise")
};

function setAlert(message) {
    ui.alert.textContent = message;
    ui.alert.hidden = !message;
}

function createRowElement() {
    const row = document.createElement("div");
    row.className = "course-row";

    const courseField = document.createElement("input");
    courseField.type = "text";
    courseField.dataset.field = "course";
    courseField.placeholder = "e.g., Microeconomics";

    const scoreField = document.createElement("input");
    scoreField.type = "number";
    scoreField.min = "0";
    scoreField.max = "100";
    scoreField.step = "0.5";
    scoreField.dataset.field = "score";
    scoreField.placeholder = "0 - 100";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "row-remove";
    removeBtn.dataset.action = "remove";
    removeBtn.textContent = "×";
    removeBtn.setAttribute("aria-label", "Remove course row");

    row.append(courseField, scoreField, removeBtn);
    return row;
}

function gradeFromAverage(avg) {
    if (avg >= 90) return { letter: "A", standing: "Distinction", message: "Congratulations! Truly outstanding performance this term." };
    if (avg >= 80) return { letter: "B", standing: "Merit", message: "Very Good! You maintained strong and consistent results." };
    if (avg >= 70) return { letter: "C", standing: "Pass", message: "Good job. Steady effort—aim even higher next term." };
    if (avg >= 60) return { letter: "D", standing: "Conditional Pass", message: "Satisfactory. Additional practice will strengthen your foundation." };
    return { letter: "F", standing: "Fail", message: "Below passing threshold. Review the material and seek guidance." };
}

function readAndValidateRows() {
    const rowNodes = Array.from(ui.rows.querySelectorAll(".course-row"));
    if (rowNodes.length === 0) {
        return { error: "Add at least one course row to continue." };
    }

    const values = [];
    for (const node of rowNodes) {
        const courseInput = node.querySelector('[data-field="course"]');
        const scoreInput = node.querySelector('[data-field="score"]');
        const title = courseInput.value.trim();
        const rawScore = scoreInput.value.trim();
        const numeric = Number(rawScore);

        if (!title) {
            courseInput.focus();
            return { error: "Every course row needs a course name." };
        }
        if (rawScore === "" || Number.isNaN(numeric) || numeric < 0 || numeric > 100) {
            scoreInput.focus();
            return { error: `Enter a valid score (0–100) for "${title}".` };
        }

        values.push(numeric);
    }

    return { values };
}

ui.addBtn.addEventListener("click", () => {
    setAlert("");
    const row = createRowElement();
    ui.rows.appendChild(row);
    row.querySelector('[data-field="course"]').focus();
});

ui.rows.addEventListener("click", (event) => {
    const target = event.target.closest('[data-action="remove"]');
    if (!target) return;
    target.closest(".course-row").remove();
    ui.box.hidden = true;
});

ui.calcBtn.addEventListener("click", () => {
    setAlert("");
    const result = readAndValidateRows();
    if (result.error) {
        setAlert(result.error);
        return;
    }

    const sum = result.values.reduce((total, n) => total + n, 0);
    const average = sum / result.values.length;
    const outcome = gradeFromAverage(average);

    const student = ui.name.value.trim() || "Unnamed Student";
    const meta = [ui.track.value.trim(), ui.term.value.trim()].filter(Boolean).join(" — ");

    ui.owner.textContent = student;
    ui.sub.textContent = meta || "General Academic Record";
    ui.letter.textContent = outcome.letter;
    ui.percent.textContent = `${average.toFixed(2)}%`;
    ui.total.textContent = String(result.values.length);
    ui.status.textContent = outcome.standing;
    ui.praise.textContent = outcome.message;
    ui.box.hidden = false;
});

ui.clearBtn.addEventListener("click", () => {
    ui.name.value = "";
    ui.track.value = "";
    ui.term.value = "";
    ui.rows.innerHTML = "";
    ui.rows.appendChild(createRowElement());
    setAlert("");
    ui.box.hidden = true;
});

ui.rows.appendChild(createRowElement());
