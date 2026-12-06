# Assignment Tracker

CSIT 3351 - Internet Programming Concepts, Fall 2026
Group: Tristen, Robert, Noah, Jacob

Assignment Tracker is a website that helps college students keep track of their classes, assignments, due dates, and grades in one place. Each student has their own account and only sees their own data. An admin account can see and manage all users.

## Features

**Students can:**
- Create an account, log in, and log out
- Add, edit, recolor, and remove classes
- Add assignments with a class and due date, check them off, edit them (title, class, and due date), and delete them
- See what's due this week and what's overdue on the Home page
- Search, filter by class, and sort assignments
- Add, edit, and remove grades for each class (score and weight)
- See their average grade per class, overall average, and GPA
- Use the final exam calculator to see what they need on the final
- Switch between light and dark mode

**Admins can also:**
- Open the Admin page (only shows up in the menu for admins)
- See every user with how many classes, assignments, and grades they have
- Search users by username or email
- View any user's classes, assignments, and grades (read only)
- Make a user an admin or remove admin
- Delete a user (this also deletes all of their classes, assignments, and grades)

## Technology

- HTML, CSS, and JavaScript (no frameworks or libraries)
- PHP for the backend
- MySQL database
- WAMP to run Apache, PHP, and MySQL locally

## How it works

1. The HTML pages load `app.js` and that page's own script.
2. The JavaScript uses `fetch()` to call the PHP files in the `php` folder.
3. The PHP files check the session to see who is logged in, then run SQL on the database using prepared statements.
4. PHP sends the results back as JSON, and the JavaScript builds the page from it.

Passwords are stored with `password_hash()` and checked with `password_verify()`. The database login is only in `php/database.php`, never in the JavaScript.

## Database

`setup.sql` creates the `assignment_tracker` database with four tables:

| Table | What it stores |
|---|---|
| `users` | username, email, password hash, and `is_admin` |
| `classes` | class name, meeting time, color, and the `user_id` it belongs to |
| `assignments` | title, due date, done or not, `user_id`, and an optional `class_id` |
| `grades` | grade name, score, weight, and the `class_id` it belongs to |

Grades connect to a user through their class, so `grades` doesn't need its own `user_id`.

The tables use foreign keys:
- Deleting a user deletes their classes and assignments.
- Deleting a class deletes its grades. Its assignments are kept but no longer have a class.

## Setup

1. Install [WampServer](https://sourceforge.net/projects/wampserver/) and start it. Wait for the tray icon to turn green.
2. Get the project folder into `C:\wamp64\www\` one of these ways:
   - **With Git:** open a terminal in `C:\wamp64\www\` and run
     `git clone https://github.com/havardnj-jacks/csit3351-assignment_tracker.git`
   - **Without Git:** on the GitHub page click **Code** > **Download ZIP**, unzip it into `C:\wamp64\www\`, and rename the folder to `csit3351-assignment_tracker` (GitHub adds `-main` to the end of the name).
   - If you got the project as a ZIP file with the submission, unzip it into `C:\wamp64\www\` the same way.

   The folder name has to be `csit3351-assignment_tracker` for the link in step 5 to work.
3. Open phpMyAdmin by left-clicking the WAMP tray icon and choosing **phpMyAdmin**. Log in as `root` with no password.
4. Click the **Import** tab, choose `setup.sql`, and click **Go**. This creates the database, the tables, and the test accounts.
   - Note: importing `setup.sql` again deletes all data and starts fresh.
5. Open the site at:
   `http://localhost/csit3351-assignment_tracker/html/college-board.html`

If your MySQL username or password is different from WAMP's default, change it in `php/database.php`.

## Test accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@tracker.com | Admin1234 |
| Student | student@tracker.com | Student1234 |

The student account already has sample classes, assignments, and grades so every page has something to show. The due dates are set relative to the day `setup.sql` is imported, so some are overdue and some are coming up.

You can also make a new student account with **Log In / Sign Up** on the Home page.

## Files

```
html/   pages (Home, Grades, Classes, To-Do, Admin)
css/    college-board.css
js/     app.js (shared code) and one script per page
php/    database connection, login/register/logout, and one file per action
setup.sql   database tables, test accounts, and sample data
```
