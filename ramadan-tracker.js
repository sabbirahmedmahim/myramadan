document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const $ = id => document.getElementById(id);
    const client = window.myRamadanSupabase;
    const taskGroups = Array.isArray(window.RAMADAN_TASKS) ? window.RAMADAN_TASKS : [];
    const state = {
        user: null,
        cycles: [],
        cycle: null,
        selectedDay: 1,
        dayMarks: new Map(),
        taskMarks: new Map(),
        saving: new Set()
    };

    const categoryLabels = {
        farz: "Farz",
        sunnah: "Sunnah",
        nafl: "Nafl"
    };

    function notify(text, type = "info") {
        const toast = $("toast");
        toast.textContent = text;
        toast.className = `toast visible ${type}`;
        window.clearTimeout(notify.timer);
        notify.timer = window.setTimeout(() => toast.classList.remove("visible"), 3500);
    }

    function setMessage(text, type = "info") {
        const el = $("cycle-message");
        el.textContent = text;
        el.className = `inline-message ${type}`;
    }

    function localDateValue(date = new Date()) {
        const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
        return local.toISOString().slice(0, 10);
    }

    function dateForDay(dayNumber) {
        if (!state.cycle?.start_date) return "";
        const date = new Date(`${state.cycle.start_date}T12:00:00`);
        date.setDate(date.getDate() + dayNumber - 1);
        return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    }

    function dayKey(dayNumber) {
        return String(dayNumber);
    }

    function taskKey(dayNumber, taskId) {
        return `${dayNumber}:${taskId}`;
    }

    function allTasks() {
        return taskGroups.flatMap(group => group.tasks.map(task => ({ ...task, category: group.key })));
    }

    function calculateStats() {
        const completedDays = [...state.dayMarks.values()].filter(Boolean).length;
        const completedTasks = [...state.taskMarks.values()].filter(Boolean).length;
        const progress = Math.round((completedDays / 30) * 100);
        $("completed-days").textContent = `${completedDays} / 30`;
        $("completed-tasks").textContent = String(completedTasks);
        $("overall-progress").textContent = `${progress}%`;
        $("overall-progress-fill").style.width = `${progress}%`;
        $("overall-progress-bar").setAttribute("aria-valuenow", String(completedDays));
    }

    function renderCycles() {
        const select = $("cycle-select");
        select.replaceChildren();
        if (!state.cycles.length) {
            const option = document.createElement("option");
            option.value = "";
            option.textContent = "No cycle created";
            select.append(option);
            select.disabled = true;
            $("tracker-content").hidden = true;
            return;
        }
        state.cycles.forEach(cycle => {
            const option = document.createElement("option");
            option.value = cycle.id;
            option.textContent = `Ramadan starting ${new Date(`${cycle.start_date}T12:00:00`).toLocaleDateString()}`;
            option.selected = cycle.id === state.cycle?.id;
            select.append(option);
        });
        select.disabled = false;
    }

    function renderDays() {
        const grid = $("days-grid");
        grid.replaceChildren();
        const start = new Date(`${state.cycle.start_date}T12:00:00`);
        const today = new Date();
        today.setHours(12, 0, 0, 0);
        const diff = Math.round((today - start) / 86400000) + 1;
        const isCycleToday = diff >= 1 && diff <= 30;
        $("ramadan-today-label").hidden = !isCycleToday;

        for (let day = 1; day <= 30; day++) {
            const button = document.createElement("button");
            const marked = state.dayMarks.get(dayKey(day)) === true;
            const isToday = day === diff;
            button.type = "button";
            button.className = "day-tile";
            if (day === state.selectedDay) button.classList.add("selected");
            if (marked) button.classList.add("completed");
            if (isToday) button.classList.add("is-today");
            button.dataset.day = String(day);
            button.setAttribute("aria-pressed", String(day === state.selectedDay));
            button.setAttribute("aria-label", `Day ${day}${marked ? ", completed" : ""}${isToday ? ", today" : ""}`);

            const number = document.createElement("strong");
            number.textContent = String(day).padStart(2, "0");
            const date = document.createElement("small");
            date.textContent = dateForDay(day).replace(/, \d{4}$/, "");
            const status = document.createElement("span");
            status.className = "day-status";
            status.textContent = marked ? "Done" : (isToday ? "Today" : "Open");
            button.append(number, date, status);
            grid.append(button);
        }
    }

    function renderTasks() {
        const container = $("task-categories");
        container.replaceChildren();
        let total = 0;
        let completed = 0;

        taskGroups.forEach(group => {
            const section = document.createElement("section");
            section.className = `task-category category-${group.key}`;
            section.dataset.category = group.key;
            const heading = document.createElement("div");
            heading.className = "task-category-heading";
            const titleWrap = document.createElement("div");
            const title = document.createElement("h4");
            title.textContent = categoryLabels[group.key] || group.title;
            const subtitle = document.createElement("p");
            subtitle.textContent = group.subtitle || "";
            subtitle.className = "muted small-text";
            titleWrap.append(title, subtitle);
            const count = document.createElement("span");
            const groupDone = group.tasks.filter(task => state.taskMarks.get(taskKey(state.selectedDay, `${group.key}.${task.id}`)) === true).length;
            count.className = "category-count";
            count.textContent = `${groupDone}/${group.tasks.length}`;
            heading.append(titleWrap, count);
            section.append(heading);

            group.tasks.forEach(task => {
                total++;
                const key = `${group.key}.${task.id}`;
                const isDone = state.taskMarks.get(taskKey(state.selectedDay, key)) === true;
                if (isDone) completed++;

                const label = document.createElement("label");
                label.className = `task-item${isDone ? " is-complete" : ""}`;
                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.checked = isDone;
                checkbox.dataset.taskKey = key;
                checkbox.setAttribute("aria-label", task.title);
                const textWrap = document.createElement("span");
                textWrap.className = "task-copy";
                const taskTitle = document.createElement("strong");
                taskTitle.textContent = task.title;
                const description = document.createElement("small");
                description.textContent = task.description || "";
                textWrap.append(taskTitle, description);
                label.append(checkbox, textWrap);
                section.append(label);
            });
            container.append(section);
        });

        const percent = total ? Math.round((completed / total) * 100) : 0;
        $("selected-day-percent").textContent = `${percent}%`;
        $("selected-day-progress-fill").style.width = `${percent}%`;
        $("selected-day-title").textContent = `Ramadan Day ${state.selectedDay}`;
        $("selected-day-date").textContent = dateForDay(state.selectedDay);
        $("day-complete-checkbox").checked = state.dayMarks.get(dayKey(state.selectedDay)) === true;
        calculateStats();
    }

    function renderTracker() {
        if (!state.cycle) {
            $("tracker-content").hidden = true;
            calculateStats();
            return;
        }
        $("tracker-content").hidden = false;
        renderCycles();
        renderDays();
        renderTasks();
    }

    async function loadCycleProgress() {
        if (!state.cycle || !state.user) return;
        setMessage("Loading your saved progress...");
        const cycleId = state.cycle.id;
        try {
            const [daysResult, tasksResult] = await Promise.all([
                client.from("ramadan_day_progress").select("day_number, day_marked").eq("cycle_id", cycleId),
                client.from("ramadan_task_completions").select("day_number, task_key, completed").eq("cycle_id", cycleId)
            ]);
            if (daysResult.error) throw daysResult.error;
            if (tasksResult.error) throw tasksResult.error;
            state.dayMarks = new Map(daysResult.data.map(row => [dayKey(row.day_number), row.day_marked]));
            state.taskMarks = new Map(tasksResult.data.map(row => [taskKey(row.day_number, row.task_key), row.completed]));
            setMessage("");
            renderTracker();
        } catch (error) {
            console.error("Could not load Ramadan progress:", error);
            setMessage(error.message || "Could not load your saved progress.", "error");
            notify("Your progress could not be loaded. Check your connection and database setup.", "error");
        }
    }

    async function loadCycles() {
        const { data, error } = await client.from("ramadan_cycles")
            .select("id, user_id, start_date, hijri_year, created_at")
            .order("start_date", { ascending: false });
        if (error) throw error;
        state.cycles = data || [];
        if (!state.cycles.length) {
            state.cycle = null;
            state.dayMarks.clear();
            state.taskMarks.clear();
            renderCycles();
            calculateStats();
            setMessage("Create a Ramadan cycle by selecting its first Gregorian date.");
            return;
        }
        if (!state.cycle || !state.cycles.some(cycle => cycle.id === state.cycle.id)) {
            state.cycle = state.cycles[0];
        } else {
            state.cycle = state.cycles.find(cycle => cycle.id === state.cycle.id);
        }
        state.selectedDay = 1;
        renderCycles();
        await loadCycleProgress();
    }

    async function createCycle(event) {
        event.preventDefault();
        if (!state.user) return;
        const startDate = $("cycle-start-date").value;
        if (!startDate) return setMessage("Choose the first day of Ramadan.", "error");
        const button = $("create-cycle-form").querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = "Adding...";
        setMessage("");
        try {
            const { data, error } = await client.from("ramadan_cycles")
                .insert({ user_id: state.user.id, start_date: startDate })
                .select("id, user_id, start_date, hijri_year, created_at")
                .single();
            if (error) throw error;
            state.cycles.unshift(data);
            state.cycle = data;
            state.selectedDay = 1;
            state.dayMarks.clear();
            state.taskMarks.clear();
            $("cycle-start-date").value = "";
            renderTracker();
            setMessage("Ramadan cycle added successfully.", "success");
        } catch (error) {
            if (error.code === "23505") {
                setMessage("A Ramadan cycle with this start date already exists.", "error");
            } else {
                setMessage(error.message || "Could not create the Ramadan cycle.", "error");
            }
        } finally {
            button.disabled = false;
            button.textContent = "Add cycle";
        }
    }

    async function saveDayMark(checked) {
        const day = state.selectedDay;
        const cycleId = state.cycle.id;
        const previous = state.dayMarks.get(dayKey(day)) === true;
        state.dayMarks.set(dayKey(day), checked);
        renderDays();
        renderTasks();
        try {
            const { error } = await client.from("ramadan_day_progress").upsert({
                cycle_id: cycleId,
                user_id: state.user.id,
                day_number: day,
                day_marked: checked
            }, { onConflict: "cycle_id,day_number" });
            if (error) throw error;
            notify(checked ? `Day ${day} marked as completed.` : `Day ${day} marked as incomplete.`, "success");
        } catch (error) {
            if (state.cycle?.id === cycleId) {
                state.dayMarks.set(dayKey(day), previous);
                renderDays();
                renderTasks();
            }
            notify(error.message || "Could not save day progress.", "error");
        }
    }

    async function saveTaskMark(input) {
        const day = state.selectedDay;
        const cycleId = state.cycle.id;
        const key = input.dataset.taskKey;
        const mapKey = taskKey(day, key);
        const savingKey = `${cycleId}:${mapKey}`;
        if (state.saving.has(savingKey)) return;
        state.saving.add(savingKey);
        const previous = state.taskMarks.get(mapKey) === true;
        const checked = input.checked;
        state.taskMarks.set(mapKey, checked);
        input.closest(".task-item")?.classList.toggle("is-complete", checked);
        renderTasksSummaryOnly();
        input.disabled = true;

        try {
            const { error } = await client.from("ramadan_task_completions").upsert({
                cycle_id: cycleId,
                user_id: state.user.id,
                day_number: day,
                task_key: key,
                completed: checked
            }, { onConflict: "cycle_id,day_number,task_key" });
            if (error) throw error;
        } catch (error) {
            if (state.cycle?.id === cycleId) {
                state.taskMarks.set(mapKey, previous);
                input.checked = previous;
                input.closest(".task-item")?.classList.toggle("is-complete", previous);
                renderTasksSummaryOnly();
            }
            notify(error.message || "Could not save this task. Please try again.", "error");
        } finally {
            input.disabled = false;
            state.saving.delete(savingKey);
        }
    }

    function renderTasksSummaryOnly() {
        let total = 0;
        let completed = 0;
        taskGroups.forEach(group => group.tasks.forEach(task => {
            total++;
            if (state.taskMarks.get(taskKey(state.selectedDay, `${group.key}.${task.id}`)) === true) completed++;
        }));
        const percent = total ? Math.round((completed / total) * 100) : 0;
        $("selected-day-percent").textContent = `${percent}%`;
        $("selected-day-progress-fill").style.width = `${percent}%`;
        taskGroups.forEach(group => {
            const section = $("task-categories").querySelector(`[data-category="${group.key}"]`);
            const count = section?.querySelector(".category-count");
            if (!count) return;
            const groupDone = group.tasks.filter(task => state.taskMarks.get(taskKey(state.selectedDay, `${group.key}.${task.id}`)) === true).length;
            count.textContent = `${groupDone}/${group.tasks.length}`;
        });
        calculateStats();
    }

    $("create-cycle-form").addEventListener("submit", createCycle);

    $("cycle-select").addEventListener("change", async event => {
        const selected = state.cycles.find(cycle => cycle.id === event.target.value);
        if (!selected) return;
        state.cycle = selected;
        state.selectedDay = 1;
        state.dayMarks.clear();
        state.taskMarks.clear();
        await loadCycleProgress();
    });

    $("days-grid").addEventListener("click", event => {
        const button = event.target.closest("button[data-day]");
        if (!button) return;
        state.selectedDay = Number(button.dataset.day);
        renderDays();
        renderTasks();
    });

    $("day-complete-checkbox").addEventListener("change", event => saveDayMark(event.target.checked));
    $("task-categories").addEventListener("change", event => {
        if (event.target.matches('input[type="checkbox"][data-task-key]')) saveTaskMark(event.target);
    });

    window.addEventListener("myramadan:auth", async event => {
        const user = event.detail?.user || null;
        if (!user) {
            state.user = null;
            state.cycles = [];
            state.cycle = null;
            state.dayMarks.clear();
            state.taskMarks.clear();
            $("tracker-content").hidden = true;
            $("cycle-select").replaceChildren(new Option("No cycle created", ""));
            $("cycle-select").disabled = true;
            calculateStats();
            setMessage("");
            return;
        }
        if (state.user?.id === user.id) return;
        state.user = user;
        state.cycle = null;
        state.cycles = [];
        state.dayMarks.clear();
        state.taskMarks.clear();
        calculateStats();
        try {
            await loadCycles();
        } catch (error) {
            console.error("Could not load Ramadan cycles:", error);
            setMessage(error.message || "Could not load your Ramadan cycles.", "error");
            notify("Could not connect to the Ramadan database. Check your SQL setup and RLS policies.", "error");
        }
    });

    $("cycle-start-date").value = localDateValue();
    if (!client) {
        $("journey-section").hidden = true;
    }
});
