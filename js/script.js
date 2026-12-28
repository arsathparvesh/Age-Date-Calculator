// =============================================
// AGE AND DATE CALCULATOR
// =============================================


// 1. GET HTML ELEMENTS
// =============================================

const ageTab = document.getElementById("ageTab");
const differenceTab = document.getElementById("differenceTab");

const ageSection = document.getElementById("ageSection");
const differenceSection = document.getElementById("differenceSection");

const dobInput = document.getElementById("dob");
const calculateBtn = document.getElementById("calculateBtn");
const ageResult = document.getElementById("ageResult");

const date1Input = document.getElementById("date1");
const date2Input = document.getElementById("date2");

const differenceBtn = document.getElementById("differenceBtn");
const differenceResult = document.getElementById("differenceResult");

const DAY_MS = 86400000;


// 2. TAB SWITCHING
// =============================================

ageTab.addEventListener("click", function () {

    ageSection.classList.remove("hidden");
    differenceSection.classList.add("hidden");

    ageTab.classList.add("active");
    differenceTab.classList.remove("active");

});

differenceTab.addEventListener("click", function () {

    differenceSection.classList.remove("hidden");
    ageSection.classList.add("hidden");

    differenceTab.classList.add("active");
    ageTab.classList.remove("active");

});


// 3. DATE HELPER FUNCTIONS
// =============================================

function parseDate(value) {

    const [year, month, day] = value.split("-").map(Number);

    return new Date(Date.UTC(year, month - 1, day));

}


function getToday() {

    const now = new Date();

    return new Date(Date.UTC(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    ));

}


function daysInMonth(year, month) {

    return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

}


function isLeapYear(year) {

    return year % 4 === 0 &&
        (year % 100 !== 0 || year % 400 === 0);

}


function formatDate(date) {

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    });

}


// 4. ADD MONTHS SAFELY
// =============================================

function addMonthsClamped(date, monthsToAdd) {

    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + monthsToAdd;
    const day = date.getUTCDate();

    const firstDay = new Date(Date.UTC(year, month, 1));

    const targetYear = firstDay.getUTCFullYear();
    const targetMonth = firstDay.getUTCMonth();

    const targetDay = Math.min(
        day,
        daysInMonth(targetYear, targetMonth)
    );

    return new Date(Date.UTC(
        targetYear,
        targetMonth,
        targetDay
    ));

}


// 5. EXACT AGE CALCULATION
// =============================================

function exactAge(dob, today) {

    let years =
        today.getUTCFullYear() - dob.getUTCFullYear();

    let cursor = addMonthsClamped(dob, years * 12);

    if (cursor > today) {

        years--;

        cursor = addMonthsClamped(dob, years * 12);

    }

    let months = 0;

    while (months < 11) {

        const nextMonth = addMonthsClamped(cursor, 1);

        if (nextMonth > today) {
            break;
        }

        cursor = nextMonth;
        months++;

    }

    const days = Math.floor(
        (today - cursor) / DAY_MS
    );

    return {
        years,
        months,
        days
    };

}


// 6. ZODIAC CALCULATION
// =============================================

function getZodiac(month, day) {

    const date = month * 100 + day;

    if (date >= 1222 || date <= 119) return "Capricorn";
    if (date <= 218) return "Aquarius";
    if (date <= 320) return "Pisces";
    if (date <= 419) return "Aries";
    if (date <= 520) return "Taurus";
    if (date <= 620) return "Gemini";
    if (date <= 722) return "Cancer";
    if (date <= 822) return "Leo";
    if (date <= 922) return "Virgo";
    if (date <= 1022) return "Libra";
    if (date <= 1121) return "Scorpio";
    if (date <= 1221) return "Sagittarius";

    return "Capricorn";

}


// 7. NEXT BIRTHDAY
// =============================================

function getNextBirthday(dob, today) {

    const birthMonth = dob.getUTCMonth();
    const birthDay = dob.getUTCDate();

    function birthdayIn(year) {

        let day = birthDay;

        // February 29 birthday handling

        if (
            birthMonth === 1 &&
            birthDay === 29 &&
            !isLeapYear(year)
        ) {
            day = 28;
        }

        return new Date(Date.UTC(
            year,
            birthMonth,
            day
        ));

    }

    let next = birthdayIn(today.getUTCFullYear());

    if (next < today) {

        next = birthdayIn(today.getUTCFullYear() + 1);

    }

    return next;

}


// 8. RECENT HISTORY
// =============================================

function saveRecent(dob, age) {

    let recent = [];

    try {

        recent = JSON.parse(
            localStorage.getItem("age:recent") || "[]"
        );

        if (!Array.isArray(recent)) {
            recent = [];
        }

    } catch (error) {

        recent = [];

    }

    recent.unshift({

        dob: dob,

        computedAt: new Date().toISOString(),

        summary:
            `${age.years}y ${age.months}m ${age.days}d`

    });

    try {

        localStorage.setItem(
            "age:recent",
            JSON.stringify(recent.slice(0, 10))
        );

    } catch (error) {

        console.warn("Could not save history:", error);

    }

}


// 9. AGE CALCULATOR
// =============================================

function calculateAge() {

    const value = dobInput.value;

    if (!value) {

        alert("Please select your date of birth!");

        return;

    }

    const dob = parseDate(value);
    const today = getToday();

    if (dob > today) {

        alert("Future dates are not allowed!");

        return;

    }

    // Exact age

    const age = exactAge(dob, today);


    // Total time

    const totalDays = Math.floor(
        (today - dob) / DAY_MS
    );

    const totalWeeks = Math.floor(totalDays / 7);

    const totalHours = totalDays * 24;

    const totalMinutes = totalDays * 1440;


    // Next birthday

    const nextBirthday = getNextBirthday(dob, today);

    const daysLeft = Math.floor(
        (nextBirthday - today) / DAY_MS
    );


    // Birth facts

    const birthMonth = dob.getUTCMonth() + 1;

    const birthWeekday = weekdays[dob.getUTCDay()];

    const zodiac = getZodiac(
        birthMonth,
        dob.getUTCDate()
    );

    const birthstone = birthstones[birthMonth];

    const generation = getGeneration(
        dob.getUTCFullYear()
    );

    const nextAge =
        nextBirthday.getUTCFullYear() -
        dob.getUTCFullYear();


    // Display results

    ageResult.innerHTML = `

        <h2>Your Exact Age</h2>

        <h1>
            ${age.years} Years,
            ${age.months} Months,
            ${age.days} Days
        </h1>

        <div class="stats-grid">

            <div class="stat-card">
                <h3>${totalDays.toLocaleString()}</h3>
                <p>Total Days Lived</p>
            </div>

            <div class="stat-card">
                <h3>${totalWeeks.toLocaleString()}</h3>
                <p>Total Weeks</p>
            </div>

            <div class="stat-card">
                <h3>${totalHours.toLocaleString()}</h3>
                <p>Total Hours</p>
            </div>

            <div class="stat-card">
                <h3>${totalMinutes.toLocaleString()}</h3>
                <p>Total Minutes</p>
            </div>

        </div>

        <div class="birthday-card">

            <h2>🎂 Next Birthday</h2>

            <h1>${daysLeft} Days Left</h1>

            <p>${weekdays[nextBirthday.getUTCDay()]}</p>

            <p>${formatDate(nextBirthday)}</p>

            <p>You turn ${nextAge} years old!</p>

        </div>

        <div class="facts-card">

            <h2>✨ Your Birth Facts</h2>

            <p>Born Day: ${birthWeekday}</p>

            <p>Zodiac: ${zodiac}</p>

            <p>Birthstone: ${birthstone}</p>

            <p>Generation: ${generation}</p>

        </div>

    `;

    saveRecent(value, age);

}


// 10. DATE DIFFERENCE CALCULATOR
// =============================================

function calculateDifference() {

    const startValue = date1Input.value;
    const endValue = date2Input.value;

    if (!startValue || !endValue) {

        alert("Please select both dates!");

        return;

    }

    const startDate = parseDate(startValue);
    const endDate = parseDate(endValue);

    if (startDate > endDate) {

        alert("End date must be after start date!");

        return;

    }


    // Total time

    const totalDays = Math.floor(
        (endDate - startDate) / DAY_MS
    );

    const totalWeeks = Math.floor(totalDays / 7);

    const remainingDays = totalDays % 7;

    const totalHours = totalDays * 24;

    const totalMinutes = totalDays * 1440;


    // Calendar difference

    let years =
        endDate.getUTCFullYear() -
        startDate.getUTCFullYear();

    let cursor = addMonthsClamped(
        startDate,
        years * 12
    );

    if (cursor > endDate) {

        years--;

        cursor = addMonthsClamped(
            startDate,
            years * 12
        );

    }

    let months = 0;

    while (months < 11) {

        const nextMonth = addMonthsClamped(cursor, 1);

        if (nextMonth > endDate) {
            break;
        }

        cursor = nextMonth;
        months++;

    }

    const days = Math.floor(
        (endDate - cursor) / DAY_MS
    );


    // Display results

    differenceResult.innerHTML = `

        <h2>Date Difference Result</h2>

        <h1>
            ${years} Years,
            ${months} Months,
            ${days} Days
        </h1>

        <div class="stats-grid">

            <div class="stat-card">
                <h3>${totalDays.toLocaleString()}</h3>
                <p>Total Days</p>
            </div>

            <div class="stat-card">
                <h3>${totalWeeks.toLocaleString()}</h3>
                <p>Complete Weeks</p>
            </div>

            <div class="stat-card">
                <h3>${remainingDays}</h3>
                <p>Extra Days</p>
            </div>

            <div class="stat-card">
                <h3>${totalHours.toLocaleString()}</h3>
                <p>Total Hours</p>
            </div>

            <div class="stat-card">
                <h3>${totalMinutes.toLocaleString()}</h3>
                <p>Total Minutes</p>
            </div>

        </div>

    `;

}


// 11. EVENT LISTENERS
// =============================================

calculateBtn.addEventListener("click", calculateAge);

differenceBtn.addEventListener("click", calculateDifference);


// 12. PREVENT FUTURE DOB
// =============================================

const today = getToday();

dobInput.max = [
    today.getUTCFullYear(),
    String(today.getUTCMonth() + 1).padStart(2, "0"),
    String(today.getUTCDate()).padStart(2, "0")
].join("-");

date2Input.max = dobInput.max;