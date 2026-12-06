var users = [];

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
        await loadUsers();
        showPage();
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

    // Admins can't change or delete their own account from here
    if (user.username == currentUser.username) {
        buttons.innerText = "(you)";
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
