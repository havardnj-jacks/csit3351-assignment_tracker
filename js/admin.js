// Admin page. Only shows up in the nav for admins, and every
// admin PHP file checks again on the server with check_admin.php

var users = [];

// Gets every user with their class/assignment/grade counts
async function loadUsers() {
    var response = await fetch("../php/admin_users.php");
    var result = await response.json();

    if (result.error) {
        document.querySelector("main").innerHTML = "<p>" + result.error + "</p>";
        return false;
    }

    users = result;
    return true;
}

// Totals for the boxes at the top of the page
function showStats() {
    var totalClasses = 0;
    var totalAssignments = 0;

    for (var i = 0; i < users.length; i++) {
        totalClasses = totalClasses + Number(users[i].classCount);
        totalAssignments = totalAssignments + Number(users[i].assignmentCount);
    }

    document.getElementById("userCount").innerText = users.length;
    document.getElementById("classCount").innerText = totalClasses;
    document.getElementById("assignmentCount").innerText = totalAssignments;
}

// Make admin / Remove admin button
async function changeRole(user) {
    var makeAdmin = user.is_admin != 1;
    var question;

    if (makeAdmin) {
        question = "Make " + user.username + " an admin?";
    } else {
        question = "Remove admin from " + user.username + "?";
    }

    if (!confirm(question)) {
        return;
    }

    var worked = await sendToServer("admin_set_role.php", {
        id: user.id,
        isAdmin: makeAdmin ? 1 : 0
    });

    if (worked) {
        await loadUsers();
        showPage();
    }
}

async function deleteUser(user) {
    if (!confirm("Delete " + user.username + "? This also deletes all of their classes, assignments, and grades.")) {
        return;
    }

    var worked = await sendToServer("admin_delete_user.php", { id: user.id });

    if (worked) {
        document.getElementById("userDetails").innerHTML = "";
        await loadUsers();
        showPage();
    }
}

// Builds a table from a list of column titles and a list of rows
function makeTable(titles, rows) {
    var table = document.createElement("table");

    var head = document.createElement("tr");
    for (var i = 0; i < titles.length; i++) {
        head.appendChild(makeElement("th", titles[i]));
    }
    table.appendChild(head);

    for (var j = 0; j < rows.length; j++) {
        var row = document.createElement("tr");
        for (var k = 0; k < rows[j].length; k++) {
            row.appendChild(makeElement("td", rows[j][k]));
        }
        table.appendChild(row);
    }

    var wrap = makeElement("div", "", "table-wrap");
    wrap.appendChild(table);
    return wrap;
}

// Shows one user's classes, assignments, and grades (read only)
async function viewUser(user) {
    var details = document.getElementById("userDetails");
    details.innerHTML = "Loading...";

    try {
        var data = await getFromServer("admin_user_data.php?id=" + user.id);

        if (data.error) {
            details.innerHTML = data.error;
            return;
        }

        details.innerHTML = "";
        details.appendChild(makeElement("h3", data.username + "'s data"));

        var classRows = [];
        for (var i = 0; i < data.classes.length; i++) {
            classRows.push([data.classes[i].name, data.classes[i].time]);
        }

        var assignmentRows = [];
        for (var j = 0; j < data.assignments.length; j++) {
            var item = data.assignments[j];
            assignmentRows.push([
                item.title,
                item.className == "" ? "No class" : item.className,
                item.dueDate == "" ? "No due date" : item.dueDate,
                item.done == 1 ? "Yes" : "No"
            ]);
        }

        var gradeRows = [];
        for (var k = 0; k < data.grades.length; k++) {
            var grade = data.grades[k];
            gradeRows.push([grade.className, grade.name, Number(grade.score) + "%", Number(grade.weight) + "%"]);
        }

        details.appendChild(makeElement("p", "Classes"));
        if (classRows.length == 0) {
            details.appendChild(makeElement("p", "No classes.", "empty-message"));
        } else {
            details.appendChild(makeTable(["Name", "Meeting time"], classRows));
        }

        details.appendChild(makeElement("p", "Assignments"));
        if (assignmentRows.length == 0) {
            details.appendChild(makeElement("p", "No assignments.", "empty-message"));
        } else {
            details.appendChild(makeTable(["Title", "Class", "Due", "Done"], assignmentRows));
        }

        details.appendChild(makeElement("p", "Grades"));
        if (gradeRows.length == 0) {
            details.appendChild(makeElement("p", "No grades.", "empty-message"));
        } else {
            details.appendChild(makeTable(["Class", "Name", "Score", "Weight"], gradeRows));
        }

        details.scrollIntoView();

    } catch (error) {
        console.error(error);
        details.innerHTML = "Could not load this user's data.";
    }
}

function makeUserRow(user) {
    var row = document.createElement("tr");

    row.appendChild(makeElement("td", user.username));
    row.appendChild(makeElement("td", user.email));
    row.appendChild(makeElement("td", user.is_admin == 1 ? "Admin" : "Student"));
    row.appendChild(makeElement("td", user.classCount));
    row.appendChild(makeElement("td", user.assignmentCount));
    row.appendChild(makeElement("td", user.gradeCount));

    var buttons = document.createElement("td");

    buttons.appendChild(makeButton("View", function () {
        viewUser(user);
    }));

    // Admins can't change or delete their own account from here
    if (user.username == currentUser.username) {
        buttons.appendChild(makeElement("span", " (you)"));
    } else {
        var roleText = user.is_admin == 1 ? "Remove admin" : "Make admin";

        buttons.appendChild(makeButton(roleText, function () {
            changeRole(user);
        }));
        buttons.appendChild(makeButton("Delete", function () {
            deleteUser(user);
        }));
    }

    row.appendChild(buttons);
    return row;
}

function showPage() {
    var table = document.getElementById("userTable");
    var search = document.getElementById("userSearch").value.toLowerCase();

    table.innerHTML = "";

    var head = document.createElement("tr");
    var titles = ["Username", "Email", "Role", "Classes", "Assignments", "Grades", ""];
    for (var i = 0; i < titles.length; i++) {
        head.appendChild(makeElement("th", titles[i]));
    }
    table.appendChild(head);

    for (var j = 0; j < users.length; j++) {
        var text = (users[j].username + " " + users[j].email).toLowerCase();

        if (text.includes(search)) {
            table.appendChild(makeUserRow(users[j]));
        }
    }

    showStats();
}

async function setupPage() {
    if (!currentUser.isAdmin) {
        document.querySelector("main").innerHTML = "<p>Only admins can see this page.</p>";
        return;
    }

    if (await loadUsers()) {
        showPage();
    }
}

startPage("admin.html");
