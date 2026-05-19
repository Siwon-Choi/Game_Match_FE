function calendarFunction() {
// 기존 코드
// window.selectedDate = null;

// 수정된 코드
    window.selectedDate = new Date(); // 오늘 날짜로 설정


    const date = new Date();
    const monthYear = document.getElementById('monthYear');
    const daysOfWeek = document.getElementById('daysOfWeek');
    const calendarDays = document.getElementById('calendarDays');
    const prevMonth = document.getElementById('prevMonth');
    const nextMonth = document.getElementById('nextMonth');

    const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    let rowWrapper = document.createElement('div');
    rowWrapper.classList.add('row-wrapper');
    calendarDays.appendChild(rowWrapper);

    let row = document.createElement('div');
    row.classList.add('row');
    rowWrapper.appendChild(row);

// 요일을 추가
    days.forEach(day => {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.textContent = day;
        daysOfWeek.appendChild(cell);
    });
// 새로운 전역 변수를 추가합니다.
    let selectedDay = new Date().getDate(); // 오늘 날짜로 설정


    function drawCalendar(month, year) {
        if (window.resetCircles) {
            window.resetCircles();
        }

        monthYear.textContent = `${year}년  ${month + 1}월 `;
        calendarDays.innerHTML = '';

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const lastDayOfPrevMonth = new Date(year, month, 0).getDate();

        // 오늘 날짜 확인
        const today = new Date();
        const isCurrentMonth = today.getMonth() === month && today.getFullYear() === year;

        let row = document.createElement('div');
        row.classList.add('row');
        calendarDays.appendChild(row);

        for (let i = firstDay.getDay(); i > 0; i--) {
            const cell = document.createElement('div');
            cell.classList.add('cell', 'other-month');
            cell.textContent = lastDayOfPrevMonth - i + 1;
            row.appendChild(cell);
        }

        for (let i = 1; i <= lastDay.getDate(); i++) {
            if (row.querySelectorAll('.cell').length === 7) {
                row = document.createElement('div');
                row.classList.add('row');
                calendarDays.appendChild(row);
            }

            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.textContent = i;

            // 현재 날짜에 대한 표시를 하는 부분
            if (isCurrentMonth && i === today.getDate()) {
                cell.classList.add('today');
            }

            // 선택된 날짜에 대한 표시를 하는 부분
            if (selectedDay === i) {
                cell.classList.add('selected');
            }

            cell.addEventListener('click', (event) => {
                const selectedCell = document.querySelector('.selected');
                if (selectedCell) {
                    selectedCell.classList.remove('selected');
                }
                event.currentTarget.classList.add('selected');

                let [year, month] = monthYear.textContent.replace('년', '').replace('월', '').split('  ').map(Number);
                const day = Number(event.currentTarget.textContent);

                window.selectedDate = new Date(year, month - 1, day);
                selectedDay = window.selectedDate.getDate();
                window.resetCircles();

                // 새로 추가된 부분: 날짜 변경 이벤트 생성 및 발생
                let dateChangeEvent = new CustomEvent("dateChange", {detail: {year: year, month: month, day: day}});
                document.dispatchEvent(dateChangeEvent);
            });
            row.appendChild(cell);
        }

        let nextMonthDay = 1;
        while (calendarDays.querySelectorAll('.row').length < 6 || row.querySelectorAll('.cell').length < 7) {
            if (row.querySelectorAll('.cell').length === 7) {
                row = document.createElement('div');
                row.classList.add('row');
                calendarDays.appendChild(row);
            }

            const cell = document.createElement('div');
            cell.classList.add('cell', 'other-month');
            cell.textContent = nextMonthDay++;
            row.appendChild(cell);
        }
    }

    drawCalendar(date.getMonth(), date.getFullYear());

    prevMonth.addEventListener('click', () => {
        date.setMonth(date.getMonth() - 1);
        date.setDate(1); // 날짜를 해당 달의 1일로 설정
        window.selectedDate = new Date(date); // selectedDate도 업데이트
        selectedDay = 1; // selectedDay도 1로 업데이트
        drawCalendar(date.getMonth(), date.getFullYear());
        let dateChangeEvent = new CustomEvent("dateChange", {detail: {year: date.year, month: date.month, day: 1}});
        document.dispatchEvent(dateChangeEvent);
    });

    nextMonth.addEventListener('click', () => {
        date.setMonth(date.getMonth() + 1);
        date.setDate(1); // 날짜를 해당 달의 1일로 설정
        window.selectedDate = new Date(date); // selectedDate도 업데이트
        selectedDay = 1; // selectedDay도 1로 업데이트
        drawCalendar(date.getMonth(), date.getFullYear());
        let dateChangeEvent = new CustomEvent("dateChange", {detail: {year: date.year, month: date.month, day: 1}});
        document.dispatchEvent(dateChangeEvent);
    });
}