const HOSTED_SEEN_STORAGE_KEY = 'gm.my_match.hosted_seen.v1';
const APPLIED_SEEN_STORAGE_KEY = 'gm.my_match.applied_seen.v1';

function myMatchFunction() {
    const contentArea = document.getElementById('contentArea');
    if (!contentArea) {
        return;
    }

    contentArea.innerHTML = `
        <div class="my-match-board">
            <div class="my-match-header">
                <div>
                    <h2>내 친선경기</h2>
                    <p>내가 만든 경기와 내가 신청한 경기를 분리해서 관리합니다.</p>
                </div>
                <button type="button" class="my-match-refresh-button" id="myMatchRefreshButton">새로고침</button>
            </div>
            <div class="my-match-sections">
                <section class="my-match-section">
                    <div class="my-match-section-title">
                        <h3>내가 만든 경기</h3>
                        <span id="hostedMatchCount">0건</span>
                    </div>
                    <div id="hostedMatchList" class="my-match-grid"></div>
                </section>
                <section class="my-match-section">
                    <div class="my-match-section-title">
                        <h3>내가 신청한 경기</h3>
                        <span id="appliedMatchCount">0건</span>
                    </div>
                    <div id="appliedMatchList" class="my-match-grid"></div>
                </section>
            </div>
        </div>
    `;

    document.getElementById('myMatchRefreshButton').addEventListener('click', () => {
        window.refreshMyMatches();
    });

    window.refreshMyMatches();
}

window.refreshMyMatches = async function refreshMyMatches() {
    const hostedMatchList = document.getElementById('hostedMatchList');
    const appliedMatchList = document.getElementById('appliedMatchList');

    if (!hostedMatchList || !appliedMatchList) {
        return;
    }

    hostedMatchList.innerHTML = renderMyMatchMessage('경기 정보를 불러오는 중입니다.');
    appliedMatchList.innerHTML = renderMyMatchMessage('신청 내역을 불러오는 중입니다.');

    try {
        const currentGameUser = await getCurrentGameUserForMyMatch();
        const [hostedMatches, appliedMatches] = await Promise.all([
            fetchMyHostedMatches(currentGameUser.id),
            fetchMyAppliedMatches(currentGameUser.id)
        ]);

        document.getElementById('hostedMatchCount').textContent = `${hostedMatches.length}건`;
        document.getElementById('appliedMatchCount').textContent = `${appliedMatches.length}건`;

        hostedMatchList.innerHTML = hostedMatches.length === 0
            ? renderMyMatchMessage('아직 만든 친선경기가 없습니다.')
            : hostedMatches.map(renderHostedMatchCard).join('');
        appliedMatchList.innerHTML = appliedMatches.length === 0
            ? renderMyMatchMessage('아직 신청한 친선경기가 없습니다.')
            : appliedMatches.map(renderAppliedMatchCard).join('');

        bindHostedMatchActions();
        bindAppliedMatchActions();
    } catch (error) {
        console.error('내 친선경기 로딩 실패:', error);
        const message = error.message || '내 친선경기 정보를 불러오지 못했습니다.';
        hostedMatchList.innerHTML = renderMyMatchMessage(message);
        appliedMatchList.innerHTML = renderMyMatchMessage(message);
        document.getElementById('hostedMatchCount').textContent = '0건';
        document.getElementById('appliedMatchCount').textContent = '0건';
    }
};

async function getCurrentGameUserForMyMatch() {
    const userInfo = await getUserInfo();
    if (!userInfo) {
        throw new Error('로그인이 필요합니다.');
    }

    const game = await getGameByName();
    if (!game) {
        throw new Error('현재 게임 정보를 찾을 수 없습니다.');
    }

    const gameUser = await getGameUserByUserIdAndGameId(userInfo.id, game.id);
    if (!gameUser || !gameUser.id) {
        throw new Error('현재 게임 프로필을 먼저 등록해주세요.');
    }

    return gameUser;
}

async function fetchMyHostedMatches(gameUserId) {
    const response = await fetch(`${window.BASE_URL}/friendly_match/hosted?gameUserId=${gameUserId}`, {
        credentials: 'include'
    });
    if (!response.ok) {
        throw new Error('내가 만든 경기 목록을 불러오지 못했습니다.');
    }

    return response.json();
}

async function fetchMyAppliedMatches(gameUserId) {
    const response = await fetch(`${window.BASE_URL}/match/request/sent?gameUserId=${gameUserId}`, {
        credentials: 'include'
    });
    if (!response.ok) {
        throw new Error('내가 신청한 경기 목록을 불러오지 못했습니다.');
    }

    return response.json();
}

function renderHostedMatchCard(match) {
    const hasUpdate = hasStoredUpdate(HOSTED_SEEN_STORAGE_KEY, match.matchId, match.latestRequestUpdatedAt);

    return `
        <article class="my-match-card${hasUpdate ? ' my-match-card-updated' : ''}">
            <div class="my-match-card-top">
                <div class="my-match-card-heading">
                    <div class="my-match-title-row">
                        <span class="my-match-badge ${toMatchStateClass(match.state)}">${toMatchStateLabel(match.state)}</span>
                        ${hasUpdate ? '<span class="my-match-update-badge">새 변경</span>' : ''}
                    </div>
                    <h4>${escapeHtml(match.gameName)}</h4>
                </div>
                <span class="my-match-meta">${escapeHtml(formatSort(match.sort))}</span>
            </div>
            <div class="my-match-info-row">
                <span>${escapeHtml(formatDateTime(match.date, match.time))}</span>
                <span>${escapeHtml(formatRecruit(match.recruit))}</span>
            </div>
            <div class="my-match-stat-grid">
                <span>신청 ${match.activeRequestCount}팀</span>
                <span>대기 ${match.pendingRequestCount}팀</span>
                <span>확정 ${match.approvedRequestCount}팀</span>
            </div>
            <p class="my-match-comment">${escapeHtml(match.comment || '설명 없음')}</p>
            <p class="my-match-status-note">${escapeHtml(toHostedProgressText(match))}</p>
            <div class="my-match-actions">
                <button type="button" class="my-match-secondary-button" data-match-info="${match.matchId}">경기 정보</button>
                <button type="button" class="my-match-primary-button" data-manage-match="${match.matchId}">신청 관리</button>
            </div>
        </article>
    `;
}

function renderAppliedMatchCard(request) {
    const hasUpdate = hasStoredUpdate(APPLIED_SEEN_STORAGE_KEY, request.requestId, request.updatedAt);

    return `
        <article class="my-match-card${hasUpdate ? ' my-match-card-updated' : ''}">
            <div class="my-match-card-top">
                <div class="my-match-card-heading">
                    <div class="my-match-title-row">
                        <span class="my-match-badge ${toRequestStatusClass(request.status)}">${toRequestStatusLabel(request.status)}</span>
                        ${hasUpdate ? '<span class="my-match-update-badge">새 변경</span>' : ''}
                    </div>
                    <h4>${escapeHtml(request.gameName)}</h4>
                </div>
                <span class="my-match-meta">Host ${escapeHtml(request.hostNickname)}</span>
            </div>
            <div class="my-match-info-row">
                <span>${escapeHtml(formatDateTime(request.date, request.time))}</span>
                <span>${escapeHtml(formatSort(request.sort))}</span>
            </div>
            <div class="my-match-info-row">
                <span>${escapeHtml(formatRecruit(request.recruit))}</span>
                <span>${escapeHtml(toMatchStateLabel(request.state))}</span>
            </div>
            <p class="my-match-comment">${escapeHtml(request.comment || '메모 없음')}</p>
            <p class="my-match-status-note">${escapeHtml(toAppliedStatusNote(request.status))}</p>
            <div class="my-match-actions">
                <button type="button" class="my-match-secondary-button" data-match-info="${request.matchId}">경기 정보</button>
                <button type="button" class="my-match-primary-button" data-request-status="${request.requestId}">신청 상태</button>
            </div>
        </article>
    `;
}

function bindHostedMatchActions() {
    document.querySelectorAll('[data-match-info]').forEach(button => {
        button.addEventListener('click', () => {
            openPopupWindow(`Friendly_match.html?id=${button.dataset.matchInfo}`, 500, 700);
        });
    });

    document.querySelectorAll('[data-manage-match]').forEach(button => {
        button.addEventListener('click', () => {
            openPopupWindow(`friendly_manage.html?matchId=${button.dataset.manageMatch}`, 680, 820);
        });
    });
}

function bindAppliedMatchActions() {
    document.querySelectorAll('[data-request-status]').forEach(button => {
        button.addEventListener('click', () => {
            openPopupWindow(`friendly_complete.html?requestId=${button.dataset.requestStatus}`, 460, 820);
        });
    });
}

function openPopupWindow(url, width, height) {
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    window.open(url, '_blank', `width=${width},height=${height},scrollbars=yes,left=${left},top=${top}`);
}

function renderMyMatchMessage(message) {
    return `<div class="my-match-empty">${escapeHtml(message)}</div>`;
}

function formatDateTime(date, time) {
    return `${date || '날짜 미정'} ${time ? String(time).slice(0, 5) : ''}`.trim();
}

function formatSort(sort) {
    return sort === 1 ? '개인전' : '팀전';
}

function formatRecruit(recruit) {
    return `모집 ${recruit ?? 0}명`;
}

function toMatchStateLabel(state) {
    return state === 1 ? '모집 마감' : '모집 중';
}

function toMatchStateClass(state) {
    return state === 1 ? 'badge-closed' : 'badge-open';
}

function toRequestStatusLabel(status) {
    if (status === 'approve') {
        return '매칭 확정';
    }
    if (status === 'reject') {
        return '거절';
    }
    if (status === 'cancel') {
        return '취소';
    }
    return '대기';
}

function toRequestStatusClass(status) {
    if (status === 'approve') {
        return 'badge-approve';
    }
    if (status === 'reject') {
        return 'badge-reject';
    }
    if (status === 'cancel') {
        return 'badge-cancel';
    }
    return 'badge-await';
}

function toHostedProgressText(match) {
    if (match.approvedRequestCount > 0) {
        return '승인된 팀이 있습니다.';
    }
    if (match.state === 1) {
        return '모집이 끝난 경기입니다.';
    }
    return '매칭 진행 중입니다.';
}

function toAppliedStatusNote(status) {
    if (status === 'approve') {
        return '호스트 승인이 완료된 신청입니다.';
    }
    if (status === 'reject') {
        return '거절된 신청입니다.';
    }
    if (status === 'cancel') {
        return '내가 취소한 신청입니다.';
    }
    return '승인 대기 중입니다.';
}

function parseStoredState(storageKey) {
    try {
        return JSON.parse(localStorage.getItem(storageKey) || '{}');
    } catch (error) {
        return {};
    }
}

function writeStoredState(storageKey, value) {
    localStorage.setItem(storageKey, JSON.stringify(value));
}

function parseTimestamp(value) {
    const timestamp = Date.parse(value);
    return Number.isNaN(timestamp) ? null : timestamp;
}

function hasStoredUpdate(storageKey, itemId, updatedAt) {
    const updatedTimestamp = parseTimestamp(updatedAt);
    if (!updatedTimestamp) {
        return false;
    }

    const storedState = parseStoredState(storageKey);
    const currentSeenTimestamp = storedState[itemId];
    if (!currentSeenTimestamp) {
        storedState[itemId] = updatedTimestamp;
        writeStoredState(storageKey, storedState);
        return false;
    }

    return updatedTimestamp > currentSeenTimestamp;
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
