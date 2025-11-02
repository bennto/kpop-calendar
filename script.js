class PlanoCalendar {
    constructor() {
        this.currentDate = new Date();
        this.userName = '';
        this.planoData = {};

        this.init();
    }

    init() {
        this.loadUserData();
        this.bindEvents();
        this.renderCalendar();
        this.updateUI();
    }

    loadUserData() {
        const savedName = localStorage.getItem('planoCalendarName');
        const savedData = localStorage.getItem('planoCalendarData');

        if (savedName) {
            this.userName = savedName;
            document.getElementById('userName').value = savedName;
        }

        if (savedData) {
            this.planoData = JSON.parse(savedData);
        }
    }

    saveUserData() {
        localStorage.setItem('planoCalendarName', this.userName);
        localStorage.setItem('planoCalendarData', JSON.stringify(this.planoData));
    }

    bindEvents() {
        document.getElementById('saveName').addEventListener('click', () => {
            const nameInput = document.getElementById('userName');
            this.userName = nameInput.value.trim();
            if (this.userName) {
                this.saveUserData();
                this.updateUI();
            }
        });

        document.getElementById('userName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('saveName').click();
            }
        });

        document.getElementById('prevMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.renderCalendar();
        });

        document.getElementById('nextMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.renderCalendar();
        });
    }

    updateUI() {
        const welcomeMessage = document.getElementById('welcomeMessage');
        const nameInput = document.querySelector('.name-input');

        if (this.userName) {
            welcomeMessage.textContent = `Welcome, ${this.userName}!`;
            welcomeMessage.classList.remove('hidden');
            nameInput.style.display = 'none';
        } else {
            welcomeMessage.classList.add('hidden');
            nameInput.style.display = 'block';
        }
    }

    renderCalendar() {
        const monthYear = document.getElementById('monthYear');
        const calendarDays = document.getElementById('calendarDays');

        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        monthYear.textContent = new Date(year, month).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        const today = new Date();
        const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
        const todayDate = today.getDate();

        calendarDays.innerHTML = '';

        // Previous month's days
        for (let i = firstDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            const dayElement = this.createDayElement(day, true, year, month - 1);
            calendarDays.appendChild(dayElement);
        }

        // Current month's days
        for (let day = 1; day <= daysInMonth; day++) {
            const isToday = isCurrentMonth && day === todayDate;
            const dayElement = this.createDayElement(day, false, year, month, isToday);
            calendarDays.appendChild(dayElement);
        }

        // Next month's days
        const totalCells = calendarDays.children.length;
        const remainingCells = 42 - totalCells; // 6 rows × 7 days
        for (let day = 1; day <= remainingCells; day++) {
            const dayElement = this.createDayElement(day, true, year, month + 1);
            calendarDays.appendChild(dayElement);
        }
    }

    createDayElement(day, isOtherMonth, year, month, isToday = false) {
        const dayElement = document.createElement('div');
        dayElement.className = 'day';
        dayElement.textContent = day;

        if (isOtherMonth) {
            dayElement.classList.add('other-month');
        }

        if (isToday) {
            dayElement.classList.add('today');
        }

        if (!isOtherMonth) {
            const dateKey = `${year}-${month}-${day}`;
            const status = this.planoData[dateKey];

            if (status === 'plano') {
                dayElement.classList.add('plano');
            } else if (status === 'not-plano') {
                dayElement.classList.add('not-plano');
            }

            dayElement.addEventListener('click', () => {
                if (this.userName) {
                    this.toggleDayStatus(dateKey, dayElement);
                } else {
                    alert('Please enter your name first!');
                }
            });
        }

        return dayElement;
    }

    toggleDayStatus(dateKey, dayElement) {
        const currentStatus = this.planoData[dateKey];
        let newStatus;

        if (currentStatus === 'plano') {
            newStatus = 'not-plano';
        } else if (currentStatus === 'not-plano') {
            newStatus = undefined;
        } else {
            newStatus = 'plano';
        }

        // Remove all status classes
        dayElement.classList.remove('plano', 'not-plano');

        if (newStatus) {
            this.planoData[dateKey] = newStatus;
            dayElement.classList.add(newStatus);
        } else {
            delete this.planoData[dateKey];
        }

        this.saveUserData();
    }
}

// Initialize the calendar when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PlanoCalendar();
});