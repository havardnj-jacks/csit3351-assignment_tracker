// Classes page

// Checks if the user already has a class with this name.
// skipId is so editing a class doesn't count itself as a match.
function classNameTaken(name, skipId) {
    for (var i = 0; i < classes.length; i++) {
        if (classes[i].id != skipId && classes[i].name.toLowerCase() == name.toLowerCase()) {
            return true;
        }
    }
    return false;
}


async function addClass() {
    var name = document.getElementById("className").value.trim();
    var time = document.getElementById("classTime").value.trim();
    var color = document.getElementById("classColorInput").value;

    if (name == "" || time == "") {
        alert("Please fill in both boxes");
        return;
    }

    // 0 because a new class doesn't have an id yet
    if (classNameTaken(name, 0)) {
        alert("You already have a class with that name");
        return;
    }

    var worked = await sendToServer("add_class.php", {
        name: name,
        time: time,
        color: color
    });

    if (worked) {
        document.getElementById("className").value = "";
        document.getElementById("classTime").value = "";
        await refreshPage();
    }
}


// Runs when the color picker on a class card changes
async function changeClassColor(id, color) {
    var item = findById(classes, id);

    var worked = await sendToServer("update_class.php", {
        id: id,
        name: item.name,
        time: item.time,
        color: color
    });

    if (worked) {
        await refreshPage();
    }
}

async function editClass(id) {
    var item = findById(classes, id);

    var newName = prompt("Change the class name:", item.name);
    if (newName == null) {
        return;
    }
    newName = newName.trim();
    if (newName == "") {
        alert("The class name can't be empty");
        return;
    }
    if (classNameTaken(newName, id)) {
        alert("You already have a class with that name");
        return;
    }

    var newTime = prompt("Change the meeting time:", item.time);
    if (newTime == null) {
        return;
    }

    var worked = await sendToServer("update_class.php", {
        id: id,
        name: newName,
        time: newTime.trim(),
        color: item.color
    });

    if (worked) {
        await refreshPage();
    }
}

// The database deletes the class's grades too (see delete_class.php)
async function removeClass(id) {
    var item = findById(classes, id);

    if (!confirm("Remove " + item.name + " and its grades?")) {
        return;
    }

    if (await sendToServer("delete_class.php", { id: id })) {
        await refreshPage();
    }
}

function countOpenAssignments(className) {
    var count = 0;

    for (var i = 0; i < assignments.length; i++) {
        if (assignments[i].className == className && assignments[i].done == false) {
            count = count + 1;
        }
    }
    return count;
}

// One card per class with its time, open assignments, and current grade
function makeClassCard(item) {
    var card = makeElement("div", "", "class-card");
    card.appendChild(makeElement("h3", item.name));
    card.appendChild(makeElement("p", item.time));
    card.appendChild(makeElement("p", "Open assignments: " + countOpenAssignments(item.name)));

    var average = classAverage(item.name);
    if (average == null) {
        card.appendChild(makeElement("p", "Current grade: no grades yet"));
    } else {
        card.appendChild(makeElement("p", "Current grade: " + describeGrade(average)));
    }

    var picker = document.createElement("input");
    picker.type = "color";
    picker.value = item.color;
    picker.title = "Change color";
    picker.onchange = function () {
        changeClassColor(item.id, picker.value);
    };

    var actions = makeElement("div", "", "actions");
    actions.appendChild(picker);
    actions.appendChild(makeButton("Edit", function () {
        editClass(item.id);
    }));
    actions.appendChild(makeButton("Remove", function () {
        removeClass(item.id);
    }));
    card.appendChild(actions);

    return card;
}

function showPage() {
    var list = document.getElementById("classList");

    // Suggest a different color for the next class
    document.getElementById("classColorInput").value =
        classColors[classes.length % classColors.length];

    list.innerHTML = "";

    if (classes.length == 0) {
        list.appendChild(makeElement("p", "No classes yet. Add one above!", "empty-message"));
    }

    for (var i = 0; i < classes.length; i++) {
        list.appendChild(makeClassCard(classes[i]));
    }
}

function setupPage() {
    showPage();
}

startPage("classes.html");
