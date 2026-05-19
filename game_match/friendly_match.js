function matchFunction() {
    document.getElementById('friendly-match_Content').innerHTML = `
        <div class="friendly-match-content">
            <div class="calendar-box">
                <div class="c-box">
                    <c-head>
                        <button class="chevron" id="prevMonth">&#60;</button>
                        <span class="may-text" id="monthYear"></span>
                        <button class="chevron-2" id="nextMonth">&#62;</button>
                    </c-head>
                    <div class="days">
                        <div id="daysOfWeek" class="row"></div>
                        <div id="calendarDays"></div>
                    </div>
                </div>
            </div>
            <div class="clock-select-box">
                <div class="clock-box">
                    <div class="clock-1">
                        <div class="flex-row-a">
                            <span class="hour-0">0</span><span class="hour-11">11</span><span class="hour-1">1</span>
                        </div>
                        <div class="flex-row-de">
                            <span class="hour-10">10</span><span class="hour-2">2</span><button class="ellipse"></button><span class="hour-9">9</span><span class="hour-3">3</span><span class="ampm-span">AM</span><span class="hour-8">8</span><span class="hour-4">4</span>
                        </div>
                        <div class="flex-row-cc">
                            <span class="hour-7">7</span><span class="hour-5">5</span><span class="hour-6">6</span>
                        </div>
                    </div>
                </div>
                <div class="select-box"></div>
            </div>
            
            <div class="sort-check">
               <div class="filter-box" style="display: flex; justify-content: flex-end; align-items: center; margin-bottom: 10px; margin-right: 10px;">
                    <label style="margin-right: 10px;">
                        <input type="checkbox" id="personalMatchCheckbox" onchange="applyFilters()"checked /> 개인전
                    </label>
                    <label>
                        <input type="checkbox" id="teamMatchCheckbox" onchange="applyFilters()"checked /> 팀전
                    </label>
                </div>
            </div>
            
                
            <div class="entry-box">
                <div id="content"></div>
            </div>
            <div id="pagination" class="friendly-match-pagination"></div>
        </div>
    `;
}
