// app.js - shared code that every page loads before its own script

// The logged-in user's data. These get filled from the database
// by loadFromServer() when a page opens.
var classes = [];
var assignments = [];
var grades = [];

// Who is logged in (username and isAdmin), from session_status.php
var currentUser = null;


// localStorage is only used to remember light/dark mode
function loadData(key, fallback) {
    var text = localStorage.getItem(key);
    if (text == null) {
        return fallback;
    }
    return JSON.parse(text);
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// Finds a class, assignment, or grade in a list by its id
function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
        if (list[i].id == id) {
            return list[i];
        }
    }
    return null;
}

// Lets the user press Enter in a text box instead of clicking the button
function pressEnter(event, action) {
    if (event.key == "Enter") {
        action();
    }
}


// Dark mode is the default. Light mode adds the "light" class to <html>
function applyTheme() {
    var button = document.getElementById("themeButton");

    if (loadData("theme", "dark") == "light") {
        document.documentElement.classList.add("light");
        if (button) {
            button.innerText = "Dark mode";
        }
    } else {
        document.documentElement.classList.remove("light");
        if (button) {
            button.innerText = "Light mode";
        }
    }
}

function toggleTheme() {
    if (loadData("theme", "dark") == "light") {
        saveData("theme", "dark");
    } else {
        saveData("theme", "light");
    }
    applyTheme();
}


// Shortcuts for making elements so we don't repeat createElement everywhere
function makeElement(tag, text, className) {
    var element = document.createElement(tag);
    element.innerText = text;
    if (className) {
        element.className = className;
    }
    return element;
}

function makeButton(text, action) {
    var button = makeElement("button", text);
    button.onclick = action;
    return button;
}

function makeCheckbox(checked, action) {
    var box = document.createElement("input");
    box.type = "checkbox";
    box.checked = checked;
    box.onchange = action;
    return box;
}

// Builds the header and side menu, which are the same on every page
function buildLayout(currentPage) {
    var header = document.getElementById("header");
    header.appendChild(makeElement("h1", "Assignment Tracker"));

    var themeButton = makeButton("Light mode", toggleTheme);
    themeButton.id = "themeButton";
    themeButton.className = "theme-button";
    header.appendChild(themeButton);

    var pages = [
        ["college-board.html", "Home"],
        ["grades.html", "Grades"],
        ["classes.html", "Classes"],
        ["todo.html", "To-Do"]
    ];
    var nav = document.getElementById("nav");

    for (var i = 0; i < pages.length; i++) {
        var link = makeElement("a", pages[i][1]);
        link.href = pages[i][0];
        if (pages[i][0] == currentPage) {
            link.className = "active";
        }
        nav.appendChild(link);
    }

    applyTheme();
}


// Sends form data to a PHP file with POST.
// Returns true if it worked, or shows the error and returns false.
async function sendToServer(file, values) {
    var formData = new FormData();
    for (var key in values) {
        formData.append(key, values[key]);
    }

    try {
        var response = await fetch("../php/" + file, {
            method: "POST",
            body: formData
        });

        var result = await response.json();

        if (result.success) {
            return true;
        }

        alert(result.error || "Something went wrong");
        return false;

    } catch (error) {
        console.error(error);
        alert("Could not connect to the server");
        return false;
    }
}

// Gets JSON from a PHP file with GET
async function getFromServer(file) {
    var response = await fetch("../php/" + file);

    if (!response.ok) {
        throw new Error("Server error");
    }

    return await response.json();
}

// Gets this user's classes, assignments, and grades from the database
async function loadFromServer() {
    classes = await getFromServer("classes.php");
    assignments = await getFromServer("assignments.php");
    grades = await getFromServer("grades.php");

    // MySQL sends some numbers back as text, so convert them
    for (var i = 0; i < assignments.length; i++) {
        assignments[i].done = Number(assignments[i].done) == 1;
    }

    for (var j = 0; j < grades.length; j++) {
        grades[j].score = Number(grades[j].score);
        grades[j].weight = Number(grades[j].weight);
    }
}

// Reloads the data after something changes, then redraws the page
async function refreshPage() {
    await loadFromServer();
    showPage();
}


// Shows the username and Log Out button, or the Log In button.
// Also adds the Admin link to the nav for admins.
function showAccountButtons(currentPage) {
    var header = document.getElementById("header");
    var themeButton = document.getElementById("themeButton");

    if (currentUser.loggedIn) {
        var welcome = makeElement("span", "Hi, " + currentUser.username, "welcome");
        header.insertBefore(welcome, themeButton);

        var logoutButton = makeButton("Log Out", logout);
        logoutButton.className = "login-button";
        header.insertBefore(logoutButton, themeButton);

    } else if (currentPage == "college-board.html") {
        var loginButton = makeButton("Log In / Sign Up", openLogin);
        loginButton.className = "login-button";
        header.insertBefore(loginButton, themeButton);
    }

    if (currentUser.isAdmin) {
        var adminLink = makeElement("a", "Admin");
        adminLink.href = "admin.html";
        if (currentPage == "admin.html") {
            adminLink.className = "active";
        }
        document.getElementById("nav").appendChild(adminLink);
    }
}

function showLoggedOutMessage(currentPage) {
    var main = document.querySelector("main");
    main.innerHTML = "";

    main.appendChild(makeElement("h2", "Welcome to Assignment Tracker"));
    main.appendChild(makeElement("p", "Keep track of your classes, assignments, due dates, and grades all in one place."));

    if (currentPage == "college-board.html") {
        main.appendChild(makeElement("p", "Log in or create an account to get started."));
        main.appendChild(makeButton("Log In / Sign Up", openLogin));
    } else {
        var link = makeElement("a", "Go to the Home page to log in");
        link.href = "college-board.html";
        main.appendChild(link);
    }
}

// Every page calls this when it opens. It checks who is logged in,
// loads their data, and then runs that page's setupPage().
async function startPage(currentPage) {
    buildLayout(currentPage);

    try {
        currentUser = await getFromServer("session_status.php");
        showAccountButtons(currentPage);

        if (!currentUser.loggedIn) {
            showLoggedOutMessage(currentPage);
            return;
        }

        await loadFromServer();
        setupPage();

    } catch (error) {
        console.error(error);
        document.querySelector("main").innerHTML = "<p>Could not connect to the server.</p>";
    }
}

async function logout() {
    if (await sendToServer("logout.php", {})) {
        window.location.href = "college-board.html";
    }
}


// Fills a <select> with the user's class names.
// Keeps whatever was picked before the list was rebuilt.
function fillClassDropdown(selectId, firstOption) {
    var select = document.getElementById(selectId);
    var oldValue = select.value;

    select.innerHTML = "";

    if (firstOption) {
        var first = document.createElement("option");
        first.value = "";
        first.innerText = firstOption;
        select.appendChild(first);
    }

    for (var i = 0; i < classes.length; i++) {
        var option = document.createElement("option");
        option.value = classes[i].name;
        option.innerText = classes[i].name;
        select.appendChild(option);
    }

    select.value = oldValue;
    if (select.selectedIndex == -1) {
        select.selectedIndex = 0;
    }
}


// How many days from today until a due date (negative = overdue).
// Adding T00:00:00 makes it use local time instead of UTC.
function daysUntil(dateText) {
    var due = new Date(dateText + "T00:00:00");
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((due - today) / 86400000);
}

function dueText(item) {
    if (item.dueDate == "") {
        return "No due date";
    }

    var days = daysUntil(item.dueDate);
    var dateText = new Date(item.dueDate + "T00:00:00").toLocaleDateString();

    if (days == 0) {
        return "Due today - " + dateText;
    }
    if (days == 1) {
        return "Due tomorrow - " + dateText;
    }
    if (days > 1) {
        return "Due in " + days + " days - " + dateText;
    }
    if (days == -1) {
        return "Due yesterday - " + dateText;
    }
    return "Due " + (-days) + " days ago - " + dateText;
}

// Used as a CSS class to color the due date (red = overdue, yellow = soon)
function dueStatus(item) {
    if (item.done) {
        return "done";
    }
    if (item.dueDate == "") {
        return "";
    }

    var days = daysUntil(item.dueDate);
    if (days < 0) {
        return "overdue";
    }
    if (days <= 3) {
        return "soon";
    }
    return "";
}

// Assignments with no due date go to the end when sorting
function dateSortValue(item) {
    if (item.dueDate == "") {
        return "9999-12-31";
    }
    return item.dueDate;
}


// Used by the Add Assignment form on the Home and To-Do pages
async function addAssignmentFromForm() {
    var title = document.getElementById("assignmentTitle").value.trim();
    var className = document.getElementById("assignmentClass").value;
    var dueDate = document.getElementById("assignmentDate").value;

    if (title == "") {
        alert("Please type a title first");
        return;
    }

    var worked = await sendToServer("add_assignment.php", {
        title: title,
        className: className,
        dueDate: dueDate
    });

    if (worked) {
        document.getElementById("assignmentTitle").value = "";
        document.getElementById("assignmentDate").value = "";
        await refreshPage();
    }
}

async function toggleAssignment(id) {
    var item = findById(assignments, id);

    var worked = await sendToServer("toggle_assignment.php", {
        id: id,
        done: item.done ? 0 : 1
    });

    if (worked) {
        await refreshPage();
    }
}

async function editAssignment(id) {
    var item = findById(assignments, id);

    var newTitle = prompt("Change the title:", item.title);
    if (newTitle == null) {
        return;
    }
    newTitle = newTitle.trim();
    if (newTitle == "") {
        alert("The title can't be empty");
        return;
    }

    // List the user's classes in the prompt so they know what to type
    var classNames = [];
    for (var i = 0; i < classes.length; i++) {
        classNames.push(classes[i].name);
    }

    var newClass = prompt("Change the class or leave it blank for none.\nYour classes: " +
        classNames.join(", "), item.className);
    if (newClass == null) {
        return;
    }
    newClass = newClass.trim();

    // Match the class name even if the capitalization is different
    if (newClass != "") {
        var match = null;
        for (var j = 0; j < classes.length; j++) {
            if (classes[j].name.toLowerCase() == newClass.toLowerCase()) {
                match = classes[j].name;
            }
        }
        if (match == null) {
            alert("You don't have a class called " + newClass);
            return;
        }
        newClass = match;
    }

    var newDate = prompt("Change the due date (YYYY-MM-DD) or leave it blank for none:", item.dueDate);
    if (newDate == null) {
        return;
    }
    newDate = newDate.trim();

    // Check the format is 4 digits - 2 digits - 2 digits
    if (newDate != "" && !/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
        alert("Please use the format YYYY-MM-DD, like 2026-10-31");
        return;
    }
    if (newDate != "" && isNaN(new Date(newDate + "T00:00:00"))) {
        alert("That date doesn't exist");
        return;
    }

    var worked = await sendToServer("update_assignment.php", {
        id: id,
        title: newTitle,
        className: newClass,
        dueDate: newDate
    });

    if (worked) {
        await refreshPage();
    }
}

async function removeAssignment(id) {
    var item = findById(assignments, id);

    if (!confirm("Delete " + item.title + "?")) {
        return;
    }

    if (await sendToServer("delete_assignment.php", { id: id })) {
        await refreshPage();
    }
}


// Weighted average for one class: each score counts as much as its weight
function classAverage(className) {
    var total = 0;
    var weights = 0;

    for (var i = 0; i < grades.length; i++) {
        if (grades[i].className == className) {
            total = total + grades[i].score * grades[i].weight;
            weights = weights + grades[i].weight;
        }
    }

    if (weights == 0) {
        return null;
    }
    return Math.round(total / weights * 10) / 10;
}

// Average of all the class averages (classes with no grades are skipped)
function overallAverage() {
    var total = 0;
    var count = 0;

    for (var i = 0; i < classes.length; i++) {
        var average = classAverage(classes[i].name);
        if (average != null) {
            total = total + average;
            count = count + 1;
        }
    }

    if (count == 0) {
        return null;
    }
    return Math.round(total / count * 10) / 10;
}

function letterGrade(percent) {
    if (percent >= 93) {
        return "A";
    }
    if (percent >= 90) {
        return "A-";
    }
    if (percent >= 87) {
        return "B+";
    }
    if (percent >= 83) {
        return "B";
    }
    if (percent >= 80) {
        return "B-";
    }
    if (percent >= 77) {
        return "C+";
    }
    if (percent >= 73) {
        return "C";
    }
    if (percent >= 70) {
        return "C-";
    }
    if (percent >= 60) {
        return "D";
    }
    return "F";
}

// 4.0 scale, used for the GPA on the Grades page
function gradePoints(letter) {
    var points = {
        "A": 4.0,
        "A-": 3.7,
        "B+": 3.3,
        "B": 3.0,
        "B-": 2.7,
        "C+": 2.3,
        "C": 2.0,
        "C-": 1.7,
        "D": 1.0,
        "F": 0.0
    };
    return points[letter];
}

function describeGrade(percent) {
    return percent.toFixed(1) + "% (" + letterGrade(percent) + ")";
}


// Colors the Classes page suggests for new classes, in order
var classColors = ["#6c5ce7", "#e17055", "#00a884", "#0984e3", "#d63384", "#c58a00", "#2d9cdb"];

// Gray is for assignments that don't have a class
function classColor(className) {
    for (var i = 0; i < classes.length; i++) {
        if (classes[i].name == className) {
            return classes[i].color;
        }
    }
    return "#6b6b6b";
}

// Run right away so the page doesn't flash dark before switching to light
applyTheme();
