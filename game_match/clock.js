
let times = [];

function clearTimes() {
    // 배열 비우기
    times.length = 0;
}

function removeAllCircles() {
    // 모든 circle 요소를 찾습니다.
    const allCircles = document.querySelectorAll('.circle');

    // 각 circle 요소를 제거합니다.
    allCircles.forEach(circle => {
        const parentElement = circle.parentElement;
        // circle이 포함된 부모 요소의 textContent를 원래대로 복원
        parentElement.textContent = circle.textContent;
        // circle 요소를 제거
        circle.remove();
    });
}

function clearAll() {

    removeAllCircles()
    // times 배열 비우기
    clearTimes();

    // select-box의 모든 내용 제거
    const selectBox = document.querySelector('.select-box');
    if (selectBox) {
        selectBox.textContent = '';
    }
    // AM/PM 설정 초기화
    const ampm = document.querySelector('.ampm-span');
    const clock0 = document.querySelector('.hour-0');
    const clock1 = document.querySelector('.hour-1');
    const clock2 = document.querySelector('.hour-2');
    const clock3 = document.querySelector('.hour-3');
    const clock4 = document.querySelector('.hour-4');
    const clock5 = document.querySelector('.hour-5');
    const clock6 = document.querySelector('.hour-6');
    const clock7 = document.querySelector('.hour-7');
    const clock8 = document.querySelector('.hour-8');
    const clock9 = document.querySelector('.hour-9');
    const clock10 = document.querySelector('.hour-10');
    const clock11 = document.querySelector('.hour-11');
    const ellipse = document.querySelector('.ellipse');


    if (ampm) {
        if (ampm.textContent == 'PM'){
            ellipse.classList.remove('pm-color'); // PM 색상 제거
    }
        ampm.textContent = 'AM'; // 기본 값으로 초기화
        clock0.textContent = '0';
        clock1.textContent = '1';
        clock2.textContent = '2';
        clock3.textContent = '3';
        clock4.textContent = '4';
        clock5.textContent = '5';
        clock6.textContent = '6';
        clock7.textContent = '7';
        clock8.textContent = '8';
        clock9.textContent = '9';
        clock10.textContent = '10';
        clock11.textContent = '11';
    }
}

function clockFunction() {
    window.hourElements = [
        'hour-0', 'hour-11', 'hour-1', 'hour-10', 'hour-2',
        'hour-9', 'hour-3', 'hour-4', 'hour-8',
        'hour-7', 'hour-5', 'hour-6'
    ];

    function refreshTimes() {
        const selectBox = document.querySelector('.select-box');
        selectBox.style.display = 'flex';
        selectBox.style.flexWrap = 'wrap';
        selectBox.style.justifyContent = 'flex-start';
        selectBox.style.alignItems = 'flex-start';
        selectBox.style.overflow = 'auto';
        selectBox.textContent = '';

        times.sort((a, b) => new Date(a) - new Date(b)).forEach(time => {
            const timeContainer = document.createElement('div');
            timeContainer.style.display = 'flex';
            timeContainer.style.margin = '5px';

            const timeDiv = document.createElement('div');
            timeDiv.style.display = 'inline-block';
            timeDiv.style.whiteSpace = 'nowrap';
            timeDiv.style.width = '90px'; // 텍스트 div의 너비 설정
            timeDiv.style.fontSize = '13px'; // 텍스트 크기 설정
            timeDiv.style.color = 'green'; // 텍스트 색상 설정

            const [datePart, hourPart] = time.split(' ');
            const [year, month, day] = datePart.split('-');
            // 시간 형식을 바꾸는 부분
            timeDiv.textContent = `${year.slice(-2)}-${month}-${day} ${hourPart.padStart(5, '0')}`;


            const deleteText = document.createElement('span');
            deleteText.textContent = 'X';
            deleteText.style.fontSize = '13px';
            deleteText.style.cursor = 'pointer';
            deleteText.style.marginLeft = '7px';
            deleteText.style.marginRight = '7px';
            deleteText.style.color = '#888';
            deleteText.classList.add('delete-text'); // 'delete-text' 클래스를 추가합니다.
            // 이 부분은 다른 파일에서 'X'를 생성하는 부분 바로 뒤에 추가해야 합니다.
            deleteText.addEventListener('click', () => {
                times = times.filter(t => t !== time);

                let dates = times.map(time => time.split(' ')[0]);
                let hours = times.map(time => time.split(' ')[1].split(':')[0] + ':00:00');

                const params = new URLSearchParams(window.location.search);
                const gameName = params.get('name');

                fetchMatches(dates, hours, gameName)
                        .then(data => {
                        totalItems = data.length; // 전체 아이템 수를 data의 길이로 설정
                        globalData = data; // fetchMatches 함수에서 반환된 data를 globalData에 할당
                        createPagination();
                        showPage(data, 1); // showPage 함수에 data와 페이지 번호를 인자로 넘김
                    });
            });

            deleteText.addEventListener('click', () => {

                times = times.filter(t => t !== time);
                refreshTimes();

                // 기존의 파란색 동그라미들을 모두 제거합니다.
                window.resetCircles();
                // 선택된 날짜에 해당하는 파란색 동그라미만 다시 그립니다.
                times.forEach(time => {
                    const [datePart, hourPart] = time.split(' ');
                    const [year, month, day] = datePart.split('-').map(Number);
                    const hour = Number(hourPart.split(':')[0]);
                    let hourClass;
                    let a;
                    if (hour >= 12) {
                        a = 'PM';
                    } else {
                        a = 'AM'
                    }


                    if (window.selectedDate.getFullYear() === year && window.selectedDate.getMonth() + 1 === month && window.selectedDate.getDate() === day && a == ampm.textContent) {
                        hourClass = 'hour-' + String(hour % 12);

                        const hourElement = document.querySelector(`.${hourClass}`);
                        if (hourElement) {
                            const circle = document.createElement('div');
                            circle.classList.add('circle');
                            circle.style.width = '70%';
                            circle.style.height = '70%';
                            circle.style.position = 'absolute';
                            circle.style.top = '15%';
                            circle.style.left = '15%';
                            circle.style.pointerEvents = 'none';
                            circle.textContent = hour;
                            hourElement.textContent = '';
                            hourElement.appendChild(circle);
                        } else {
                        }
                    }
                });
                let dates = times.map(time => time.split(' ')[0]);
                let hours = times.map(time => time.split(' ')[1].split(':')[0] + ':00:00');

                const params = new URLSearchParams(window.location.search);
                const gameName = params.get('name');

            });
            timeContainer.appendChild(timeDiv);
            timeContainer.appendChild(deleteText);
            selectBox.appendChild(timeContainer);

        });
    }


    hourElements.forEach(hourClass => {
        const hourElement = document.querySelector(`.${hourClass}`);
        hourElement.addEventListener('click', (e) => {
            const existingCircle = e.currentTarget.querySelector('.circle');

            if (existingCircle) {
                e.currentTarget.textContent = existingCircle.textContent;
                existingCircle.remove();

                // 파란색 원이 사라질 때 기존에 추가된 시간을 삭제
                let hour = Number(e.currentTarget.textContent);
                let selectedDate = new Date(window.selectedDate.getTime());

// 날짜와 시간을 원하는 형식으로 바꾸기
                let formattedMonth = String(selectedDate.getMonth() + 1).padStart(2, '0');
                let formattedDate = String(selectedDate.getDate()).padStart(2, '0');
                let formattedHour = String(hour).padStart(2, '0');

                times = times.filter(time => time !== `${selectedDate.getFullYear()}-${formattedMonth}-${formattedDate} ${formattedHour}:00`);
                refreshTimes();

                let dates = times.map(time => time.split(' ')[0]);
                let hours = times.map(time => time.split(' ')[1].split(':')[0] + ':00:00');

                const params = new URLSearchParams(window.location.search);
                const gameName = params.get('name');

                fetch(`${BASE_URL}/friendly_match/search?dates=${dates.join()}&times=${hours.join()}&gameName=${encodeURIComponent(gameName)}`, {
                    method: 'GET',
                })
                    .then(response => response.json())
                    .then(data => {
                        return data; // data의 loggedIn 프로퍼티 값을 반환
                    })
                    .catch((error) => {
                        console.error('Error:', error);
                    });
            } else {
                const circle = document.createElement('div');
                circle.classList.add('circle');
                circle.style.width = '70%';
                circle.style.height = '70%';
                circle.style.position = 'absolute';
                circle.style.top = '15%';
                circle.style.left = '15%';
                circle.style.pointerEvents = 'none';
                circle.textContent = e.currentTarget.textContent;
                e.currentTarget.textContent = '';
                e.currentTarget.appendChild(circle);

                // 선택한 날짜와 시간을 이용하여 텍스트 박스 생성
                if (window.selectedDate) {
                    let hour = Number(e.currentTarget.querySelector('.circle') ? e.currentTarget.querySelector('.circle').textContent : e.currentTarget.textContent);
                    let selectedDate = new Date(window.selectedDate.getTime());

                    // 날짜와 시간을 원하는 형식으로 바꾸기
                    let formattedMonth = String(selectedDate.getMonth() + 1).padStart(2, '0');
                    let formattedDate = String(selectedDate.getDate()).padStart(2, '0');
                    let formattedHour = String(hour).padStart(2, '0');

                    times.push(`${selectedDate.getFullYear()}-${formattedMonth}-${formattedDate} ${formattedHour}:00`);
                    refreshTimes();

                    let dates = times.map(time => time.split(' ')[0]);
                    let hours = times.map(time => time.split(' ')[1].split(':')[0] + ':00:00');

                    const params = new URLSearchParams(window.location.search);
                    const gameName = params.get('name');
                }
            }
        });
    });

    const ampm = document.querySelector('.ampm-span');
    const clock0 = document.querySelector('.hour-0');
    const clock1 = document.querySelector('.hour-1');
    const clock2 = document.querySelector('.hour-2');
    const clock3 = document.querySelector('.hour-3');
    const clock4 = document.querySelector('.hour-4');
    const clock5 = document.querySelector('.hour-5');
    const clock6 = document.querySelector('.hour-6');
    const clock7 = document.querySelector('.hour-7');
    const clock8 = document.querySelector('.hour-8');
    const clock9 = document.querySelector('.hour-9');
    const clock10 = document.querySelector('.hour-10');
    const clock11 = document.querySelector('.hour-11');


    const ellipse = document.querySelector('.ellipse');

    function toggleAmPm() {
        clock0.textContent = ampm.textContent === 'AM' ? '12' : '0';
        clock1.textContent = ampm.textContent === 'AM' ? '13' : '1';
        clock2.textContent = ampm.textContent === 'AM' ? '14' : '2';
        clock3.textContent = ampm.textContent === 'AM' ? '15' : '3';
        clock4.textContent = ampm.textContent === 'AM' ? '16' : '4';
        clock5.textContent = ampm.textContent === 'AM' ? '17' : '5';
        clock6.textContent = ampm.textContent === 'AM' ? '18' : '6';
        clock7.textContent = ampm.textContent === 'AM' ? '19' : '7';
        clock8.textContent = ampm.textContent === 'AM' ? '20' : '8';
        clock9.textContent = ampm.textContent === 'AM' ? '21' : '9';
        clock10.textContent = ampm.textContent === 'AM' ? '22' : '10';
        clock11.textContent = ampm.textContent === 'AM' ? '23' : '11';
        ampm.textContent = ampm.textContent === 'AM' ? 'PM' : 'AM';
        ellipse.classList.toggle('pm-color');
        // 시간대에 대한 파란색 동그라미를 모두 제거합니다.
        hourElements.forEach(hourClass => {
            const hourElement = document.querySelector(`.${hourClass}`);
            const existingCircle = hourElement.querySelector('.circle');
            if (existingCircle) {
                hourElement.textContent = existingCircle.textContent;
                existingCircle.remove();
            }
        });

        // 선택된 날짜와 동일한 날짜-시간대를 가진 텍스트를 찾아 파란색 동그라미를 표시합니다.
        times.forEach(time => {
            const [datePart, hourPart] = time.split(' ');
            const [year, month, day] = datePart.split('-').map(Number);
            const hour = Number(hourPart.split(':')[0]);

            if (window.selectedDate.getFullYear() === year && window.selectedDate.getMonth() + 1 === month && window.selectedDate.getDate() === day && (ampm.textContent === 'AM' ? hour < 12 : hour >= 12)) {
                let hourClass = 'hour-' + String(hour % 12);

                const hourElement = document.querySelector(`.${hourClass}`);
                if (hourElement) {
                    const circle = document.createElement('div');
                    circle.classList.add('circle');
                    circle.style.width = '70%';
                    circle.style.height = '70%';
                    circle.style.position = 'absolute';
                    circle.style.top = '15%';
                    circle.style.left = '15%';
                    circle.style.pointerEvents = 'none';
                    circle.textContent = hour;
                    hourElement.textContent = '';
                    hourElement.appendChild(circle);
                } else {
                }
            }
        });
    }


    ellipse.addEventListener('click', toggleAmPm);
    ampm.addEventListener('click', toggleAmPm);
    window.resetCircles = function () {
        hourElements.forEach(hourClass => {
            const hourElement = document.querySelector(`.${hourClass}`);
            const existingCircle = hourElement.querySelector('.circle');
            if (existingCircle) {
                hourElement.textContent = existingCircle.textContent;
                existingCircle.remove();
            }
        });
    };


    document.addEventListener("dateChange", function (event) {
        // 선택된 날짜
        const selectedDate = window.selectedDate;
        // 선택된 날짜와 동일한 날짜-시간대를 가진 텍스트를 찾습니다.
        times.forEach(time => {
            const [datePart, hourPart] = time.split(' ');
            const [year, month, day] = datePart.split('-').map(Number);
            const hour = Number(hourPart.split(':')[0]);
            let a;
            if (hour >= 12) {
                a = 'PM';
            } else {
                a = 'AM'
            }

            // 선택된 날짜와 동일한 날짜-시간대가 있다면,
            if (selectedDate.getFullYear() === year && selectedDate.getMonth() + 1 === month && selectedDate.getDate() === day && a == ampm.textContent) {
                // 해당 시간대에 파란색 동그라미를 표시합니다.
                let hourClass = 'hour-' + String(hour % 12);

                const hourElement = document.querySelector(`.${hourClass}`);
                if (hourElement) {
                    const circle = document.createElement('div');
                    circle.classList.add('circle');
                    circle.style.width = '70%';
                    circle.style.height = '70%';
                    circle.style.position = 'absolute';
                    circle.style.top = '15%';
                    circle.style.left = '15%';
                    circle.style.pointerEvents = 'none';
                    circle.textContent = hour;
                    hourElement.textContent = '';
                    hourElement.appendChild(circle);
                } else {
                }
            }
        });
        // AM, PM을 설정합니다.
    });
}

