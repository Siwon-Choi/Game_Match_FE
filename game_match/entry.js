
var globalData; // 전역 변수로 데이터를 저장

// Show the selected page
function showPage(data, page) {
    var perPage = 15;
    var totalItems = data.length;
    var totalPages = Math.ceil(totalItems / perPage);

    currentPage = page;
    var startItem = (currentPage - 1) * perPage;
    var endItem = startItem + perPage;
    if (endItem > totalItems) endItem = totalItems;

    var contentHTML = "";
    for (var i = startItem; i < endItem; i++) {
        var item = data[i];
        var time = item.time.split(':').splice(0, 2).join(':'); // 시간에서 초를 자름

        // sort 값에 따라 "팀전" 또는 "개인전"으로 표시
        var sortText = item.sort === 1 ? "개인전" : "팀전";

        contentHTML += `<tr><td style='text-align: center; padding: 10px;'>${item.id}</td>`;
        contentHTML += `<td style='text-align: center; padding: 10px;'>${sortText}</td>`;
        contentHTML += `<td style='text-align: center; padding: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;'>${item.host.nickname}</td>`;
        contentHTML += `<td style='text-align: center; padding: 10px;'>${item.date}</td>`;
        contentHTML += `<td style='text-align: center; padding: 10px;'>${time}</td>`;
        contentHTML += `<td style='text-align: center; padding: 10px;'>
                            <button type='button' onclick='openPopup("${item.id}")'>신청</button>
                        </td>`;
        contentHTML += `<td style='text-align: center; padding: 10px;'><button type='button'>문의</button></td></tr>`;
    }
    document.getElementById('table-body').innerHTML = contentHTML; // Append rows to the tbody
    createPagination(totalPages, currentPage); // 페이지 번호 생성
}



let popupWindow = null; // 팝업 창을 관리하는 전역 변수

function openPopup(matchId) {
    const url = `Friendly_match.html?id=${matchId}`;  // Pass matchId in the URL if needed
    const width = 500;
    const height = 700;

    // 화면 중앙에 위치 계산
    const left = (screen.width / 2) - (width / 2);
    const top = (screen.height / 2) - (height / 2);

    // 기존 팝업 창이 열려 있으면 URL만 업데이트하고 포커스
    if (popupWindow && !popupWindow.closed) {
        popupWindow.location.href = url; // 기존 팝업 창의 URL 업데이트
        popupWindow.focus(); // 팝업 창에 포커스
    } else {
        // 팝업 창이 없거나 닫혀 있으면 새 팝업 창 생성
        popupWindow = window.open(url, '_blank', `width=${width},height=${height},scrollbars=yes,left=${left},top=${top}`);
    }
}




// Create pagination controls
function createPagination(totalPages, currentPage) {
    var displayPages = 5;  // 한 번에 보여줄 페이지 수
    var startPage = Math.floor((currentPage - 1) / displayPages) * displayPages + 1;
    var endPage = startPage + displayPages - 1;
    var lastPageGroup = Math.floor((totalPages - 1) / displayPages) * displayPages + 1;
    var isLastPageGroup = startPage >= lastPageGroup;
    var isStartPageGroup = startPage == 1;


    if (endPage > totalPages) endPage = totalPages;

    var paginationHTML = "<div class='pagination-inner'>";

    // '<<' 맨 처음으로 가는 버튼 추가
    if (currentPage > 1) {
        paginationHTML += `<span class='page-button page-button-nav' onclick='changePage(1)'><<</span>`;  // HTML 엔티티 코드로 '<<' 표시
    }

    // '<' 이전 페이지 블록으로 가는 버튼 추가
    if (!isStartPageGroup) {
        paginationHTML += `<span class='page-button page-button-nav' onclick='changePage(${startPage - 1})'><</span>`;  // HTML 엔티티 코드로 '<' 표시
    }

    // 페이지 번호 생성
    for (var i = startPage; i <= endPage; i++) {
        if (i == currentPage) {
            paginationHTML += `<span class='page-button active'> ${i}</span>`;
        } else {
            paginationHTML += `<span class='page-button' onclick='changePage(${i})'>${i}</span>`;
        }
    }

    // '>' 다음 페이지 블록으로 가는 버튼 추가
    if (!isLastPageGroup) {
        paginationHTML += `<span class='page-button page-button-nav' onclick='changePage(${endPage + 1})'>></span>`;  // HTML 엔티티 코드로 '>' 표시
    }

    // '>>' 맨 마지막으로 가는 버튼 추가
    if (currentPage < totalPages) {
        paginationHTML += `<span class='page-button page-button-nav' onclick='changePage(${totalPages})'>>></span>`;  // HTML 엔티티 코드로 '>>' 표시
    }

    paginationHTML += "</div>";
    document.getElementById('pagination').innerHTML = paginationHTML;
}


function changePage(page) {
    showPage(globalData, page); // 페이지 변경시 globalData 사용
}
function entryFunction() {
    // Initially, show only the header
    var contentHTML = "<table class='custom-table' style='width: 100%; table-layout: fixed; font-size: 1.1em; border-collapse: collapse;'>";
    contentHTML += "<thead><tr><th style='width: 10%; text-align: center; padding: 10px; border-bottom: 1px solid lightgray;'>ID</th>";
    contentHTML += "<th style='width: 15%; text-align: center; padding: 10px; border-bottom: 1px solid lightgray;'>팀/개인</th>";
    contentHTML += "<th style='width: 20%; text-align: center; padding: 10px; border-bottom: 1px solid lightgray;'>HOST</th>";
    contentHTML += "<th style='width: 20%; text-align: center; padding: 10px; border-bottom: 1px solid lightgray;'>DATE</th>";
    contentHTML += "<th style='width: 15%; text-align: center; padding: 10px; border-bottom: 1px solid lightgray;'>TIME</th>";
    contentHTML += "<th style='width: 10%; text-align: center; padding: 10px; border-bottom: 1px solid lightgray;'>신청</th>";
    contentHTML += "<th style='width: 10%; text-align: center; padding: 10px; border-bottom: 1px solid lightgray;'>문의</th></tr></thead>";
    contentHTML += "<tbody id='table-body'></tbody></table>"; // Empty tbody where rows will be added
    document.getElementById('content').innerHTML = contentHTML;

    hourElements.forEach(hourClass => {
        const hourElement = document.querySelector(`.${hourClass}`);
        hourElement.addEventListener('click', (e) => {
            // Fetching data on selection
            let dates = times.map(time => time.split(' ')[0]);
            let hours = times.map(time => time.split(' ')[1].split(':')[0] + ':00:00');

            const params = new URLSearchParams(window.location.search);
            const gameName = params.get('name');

            fetchMatches(dates, hours, gameName)
                .then(data => {
                    totalItems = data.length; // 전체 아이템 수 설정
                    globalData = data; // fetched data assigned to globalData
                    showPage(data, 1); // Show first page of results
                });
        });
    });


    function fetchMatches(dates, hours, gameName) {
        if (!gameName) {
            console.error('게임 이름이 없어 친선경기 목록을 조회할 수 없습니다.');
            return Promise.resolve([]);
        }

        if (dates.length === 0 || hours.length === 0) {
            return Promise.resolve([]);
        }

        return fetch(`${BASE_URL}/friendly_match/search?dates=${dates.join()}&times=${hours.join()}&gameName=${encodeURIComponent(gameName)}`, {
            method: 'GET',
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`친선경기 목록 조회 실패: ${response.status}`);
                }
                return response.json();
            })
            .catch((error) => {
                console.error('친선경기 목록 조회 실패:', error);
                return [];
            });
    }
    setupCheckboxListeners(); // 체크박스 리스너 설정
}

// 체크박스 이벤트 리스너 추가
function setupCheckboxListeners() {
    document.getElementById("personalMatchCheckbox").addEventListener("change", applyFilters);
    document.getElementById("teamMatchCheckbox").addEventListener("change", applyFilters);
}



function applyFilters() {
    const personalChecked = document.getElementById('personalMatchCheckbox').checked;
    const teamChecked = document.getElementById('teamMatchCheckbox').checked;

    // 데이터가 없으면 바로 반환
    if (!globalData || globalData.length === 0) {
        console.warn('데이터가 없습니다.');
        showPage([], 1); // 빈 데이터로 초기화
        return;
    }

    let filteredData;

    // 체크 상태에 따라 필터링
    if (personalChecked && teamChecked) {
        filteredData = globalData; // 개인전과 팀전 모두 선택
    } else if (personalChecked) {
        filteredData = globalData.filter(item => item.sort === 1); // 개인전만 선택
    } else if (teamChecked) {
        filteredData = globalData.filter(item => item.sort === 0); // 팀전만 선택
    } else {
        filteredData = []; // 아무 것도 체크되지 않음
    }

    // 필터링된 데이터를 페이지에 표시
    showPage(filteredData, 1);
}



// 페이지 로드 시 초기 필터링 실행
window.onload = function() {
    applyFilters(); // 체크된 상태를 반영하여 데이터를 보여줌
};
