    //.addEventListener('DOMContentLoaded', function () {
//    const params = new URLSearchParams(window.location.search);
//   const postId = params.get('postId');
 //   const gameName = params.get('name');
 //   const page = parseInt(params.get('page'), 10) || 1;
 //   const size = parseInt(params.get('size'), 10) || 10;

  //  if (postId) {
  //      fetchPostDetails(postId);
   // } else {
   //     fetchPosts(page, size, false);
   // }
//});
//
function renderPosts(posts, currentPage = 1, pageSize = 10) {
    var contentHTML = "<div id='post-header'><button id='createPostBtn'>글쓰기</button></div>";
    contentHTML += "<table class='board-table'>";
    contentHTML += "<tr><th>번호</th><th>제목</th><th>글쓴이</th><th>작성일</th><th>작성시간</th><th>조회</th><th>추천</th></tr>";

    posts.forEach(function (post, index) {
        let views = post.views !== null ? post.views : 0;
        let recommendations = post.recommendations !== null ? post.recommendations : 0;

        let postNumber = (currentPage - 1) * pageSize + index + 1;

        contentHTML += `<tr class="clickable-row" data-id="${post.id}">
                            <td>${postNumber}</td>
                            <td>${post.title}</td>
                            <td>${post.userId}</td>
                            <td>${post.date}</td>
                            <td>${post.time}</td>
                            <td>${views}</td>
                            <td>${recommendations}</td>
                        </tr>`;
    });
    contentHTML += "</table>";
    document.getElementById('contentArea').innerHTML = contentHTML;

    document.querySelectorAll('.clickable-row').forEach(function (row) {
        row.addEventListener('click', function () {
            const postId = row.dataset.id;
            const gameName = new URLSearchParams(window.location.search).get('name');
            const newUrl = `game_match.html?name=${encodeURIComponent(gameName)}&postId=${postId}#/board`;

            history.pushState({ postId: postId }, null, newUrl);
            fetchPostDetails(postId);
        });
    });

    // 글쓰기 버튼 클릭 이벤트
    document.getElementById('createPostBtn').addEventListener('click', function () {
        const gameName = new URLSearchParams(window.location.search).get('name');
        const newUrl = `game_match.html?name=${encodeURIComponent(gameName)}&action=create#/board`;

        history.pushState({ action: 'create' }, null, newUrl);
        loadCreatePostPage();
    });
}

function boardFunction() {
    const params = new URLSearchParams(window.location.search);
    const page = parseInt(params.get('page'), 10) || 1;  // 페이지 번호를 가져오고, 없으면 1으로 설정
    const size = parseInt(params.get('size'), 10) || 10; // 페이지 크기를 가져오고, 없으면 10으로 설정

    fetchPosts(page, size, false); // URL에서 가져온 페이지와 크기를 사용하여 게시물 리스트 로드
}
function fetchPosts(page = 1, size = 10, addToHistory = true) {
    const params = new URLSearchParams(window.location.search);
    const gameName = params.get('name');
    const action = params.get('action'); // action 파라미터를 가져옴

    if (action === 'create') {
        loadCreatePostPage();
        return; // 이후 코드 실행을 막기 위해 return
    }

    const validParams = ['name', 'page', 'size'];
    for (const key of params.keys()) {
        if (!validParams.includes(key)) {
            // 잘못된 파라미터가 있는 경우 에러 페이지로 리디렉션
            window.location.href = '/error.html';
            return; // 이후 코드 실행을 막기 위해 return
        }
    }

    // URL에 page나 size가 없는 경우 기본값으로 URL을 수정
    if (!params.has('page') || !params.has('size')) {
        if (!params.has('page')) {
            params.set('page', page);
        }
        if (!params.has('size')) {
            params.set('size', size);
        }

        const newUrlWithDefaults = `?${params.toString()}#/board`;

        if (addToHistory) {
            history.replaceState({ page: page, size: size }, null, newUrlWithDefaults);
        } else {
            window.location.replace(newUrlWithDefaults);
        }
    }

    const newUrl = `?name=${encodeURIComponent(gameName)}&page=${page}&size=${size}#/board`;

    if (addToHistory) {
        history.pushState({ page: page, size: size }, null, newUrl);
    }

    fetch(`${BASE_URL}/posts/game?gameName=${encodeURIComponent(gameName)}&page=${page - 1}&size=${size}`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to fetch posts: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            const sortedPosts = data.content.sort((a, b) => {
                const dateA = new Date(`${a.date} ${a.time}`);
                const dateB = new Date(`${b.date} ${b.time}`);
                return dateB - dateA;
            });

            renderPosts(sortedPosts, page, size);
            setupPageControls(data);
        })
        .catch(error => {
            console.error('게시물 불러오기 오류:', error);
            document.getElementById('contentArea').innerHTML = "<p>게시물을 불러오지 못했습니다. 나중에 다시 시도해주세요.</p>";
        });
}

function setupPageControls(data) {
    let pageControlsElement = document.getElementById('pageControls');
    const totalPages = data.totalPages;
    const currentPage = data.number + 1; // 현재 페이지 번호 (1부터 시작)
    const pagesPerBlock = 5; // 한 블록에 몇 개의 페이지를 보여줄지 설정
    const currentBlock = Math.floor((currentPage - 1) / pagesPerBlock); // 현재 블록 계산
    const startPage = currentBlock * pagesPerBlock + 1; // 현재 블록의 시작 페이지
    const endPage = Math.min(startPage + pagesPerBlock, totalPages + 1); // 현재 블록의 마지막 페이지

    if (!pageControlsElement) {
        pageControlsElement = document.createElement('div');
        pageControlsElement.id = 'pageControls';
        pageControlsElement.classList.add('pagination-container');
        document.getElementById('contentArea').appendChild(pageControlsElement);
    }

    pageControlsElement.innerHTML = '';

    if (currentPage > 1) {
        const firstPageButton = document.createElement('button');
        firstPageButton.innerText = '<<';
        firstPageButton.classList.add('page-button', 'page-button-nav');
        firstPageButton.addEventListener('click', () => {
            fetchPosts(1);
        });
        pageControlsElement.appendChild(firstPageButton);
    }

    if (currentBlock > 0) {
        const prevBlockButton = document.createElement('button');
        prevBlockButton.innerText = '<';
        prevBlockButton.classList.add('page-button', 'page-button-nav');
        prevBlockButton.addEventListener('click', () => {
            fetchPosts(startPage - 1);
        });
        pageControlsElement.appendChild(prevBlockButton);
    }

    for (let i = startPage; i < endPage; i++) {
        const pageButton = document.createElement('button');
        pageButton.innerText = i;
        pageButton.classList.add('page-button');
        if (i === currentPage) {
            pageButton.classList.add('active');
        }
        pageButton.addEventListener('click', () => {
            fetchPosts(i, 10, true); // 페이지 클릭 시 히스토리에 추가
        });
        pageControlsElement.appendChild(pageButton);
    }

    if (endPage <= totalPages) {
        const nextBlockButton = document.createElement('button');
        nextBlockButton.innerText = '>';
        nextBlockButton.classList.add('page-button', 'page-button-nav');
        nextBlockButton.addEventListener('click', () => {
            fetchPosts(endPage);
        });
        pageControlsElement.appendChild(nextBlockButton);
    }

    if (currentPage < totalPages) {
        const lastPageButton = document.createElement('button');
        lastPageButton.innerText = '>>';
        lastPageButton.classList.add('page-button', 'page-button-nav');
        lastPageButton.addEventListener('click', () => {
            fetchPosts(totalPages);
        });
        pageControlsElement.appendChild(lastPageButton);
    }
}
async function renderComments(comments) {
    let commentsHTML = '';
    const commentsContainer = document.querySelector('.post-comments-container');
    for (const comment of comments) {
        let count= await fetchRepliesCount(comment.id);  // 여기서 답글 수를 기다려서 가져옴
        commentsHTML += `
            <div class="comment-container" id="comment-${comment.id}">
                <div class="comment-info">
                    <div>작성자: ${comment.userId}</div>
                    <div>작성일: ${comment.date} ${comment.time}</div>
                </div>
                <div class="comment-content">${comment.content}</div>
                <button class="toggle-replies-btn" data-comment-id="${comment.id}">답글 ${count}</button>
                <div class="reply-form-container" style="display: none;"></div>
                <div class="replies-container" id="replies-${comment.id}" style="display: none;"></div>
            </div>
        `;
    }

    if (comments.length === 0) {
        commentsContainer.style.display = 'none';
    } else {
        commentsContainer.style.display = 'block';
    }

    document.getElementById('commentsList').innerHTML = commentsHTML;

    // 답글 보기/숨기기 버튼 이벤트 추가
    document.querySelectorAll('.toggle-replies-btn').forEach(button => {
        button.addEventListener('click', async function () {
            const commentId = this.dataset.commentId;
            let count = await fetchRepliesCount(commentId);
            const repliesContainer = document.getElementById(`replies-${commentId}`);
            const replyFormContainer = document.getElementById(`comment-${commentId}`).querySelector('.reply-form-container');

            if (repliesContainer.style.display === 'none') {
                fetchReplies(commentId, repliesContainer);  // 답글 목록 가져오기
                repliesContainer.style.display = 'block';
                this.innerText = '답글 숨기기';
                this.classList.add('active');
                replyFormContainer.style.display = 'block';
            } else {
                this.classList.remove('active');
                repliesContainer.style.display = 'none';
                replyFormContainer.style.display = 'none';
                this.innerText = `답글 ${count} `;
            }
        });
    });
}

function addCommentOrReply(postId, content, parentCommentId, anonymous) {
    getUserInfo().then(user => {
        if (!user) {
            alert('로그인이 필요합니다. 로그인 후 이용해주세요.');
            return;
        }

    const data = JSON.stringify({
        userId: user.id, // 사용자 ID를 가져오는 함수
        content: content,
        date: new Date().toISOString().split('T')[0], // 오늘 날짜
        time: new Date().toTimeString().split(' ')[0], // 현재 시간
        postId: postId,
        parentCommentId: parentCommentId, // 대댓글이 아닌 일반 댓글이므로 null로 설정,
        anonymous: anonymous
    });

    fetch(`${BASE_URL}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: data,
    })
        .then(response => response.json())
        .then(result => {
            alert("댓글이 작성되었습니다.")
            location.reload()
        })
        .catch(error => console.error('댓글/답글 추가 오류:', error));
});
}

function fetchComments(postId) {
    fetch(`${BASE_URL}/comments/posts/${postId}`)
        .then(response => response.json())
        .then(comments => {
            comments.sort((a, b) => new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`));
            renderComments(comments);
        })
        .catch(error => {
            console.error('댓글 불러오기 오류:', error);
            document.getElementById('commentsList').innerHTML = "<p>댓글을 불러오지 못했습니다. 나중에 다시 시도해주세요.</p>";
        });
}

async function fetchRepliesCount(parentCommentId) {
    try {
        const response = await fetch(`${BASE_URL}/comments?parentCommentId=${parentCommentId}`);
        const replies = await response.json();
        return replies.length; // 답글 수를 반환
    } catch (error) {
        console.error('답글 불러오기 오류:', error);
        return 0; // 오류 발생 시 0을 반환
    }
}

function fetchReplies(parentCommentId, container) {
    fetch(`${BASE_URL}/comments?parentCommentId=${parentCommentId}`)
        .then(response => response.json())
        .then(replies => {
            replies.sort((a, b) => new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`));
            renderReplies(replies, container);
            renderPostReplies(container);
        })
        .catch(error => {
            console.error('답글 불러오기 오류:', error);
            container.innerHTML = "<p>답글을 불러오지 못했습니다. 나중에 다시 시도해주세요.</p>";
        });
}

function renderPostReplies(container){
    let repliesHTML = '';

        repliesHTML += `
            <div class="reply-post-container">
                <textarea placeholder="답글을 입력하세요..." id="replyContent"></textarea>
                <div class="form-bottom-reply">
                        <div class="anonymous-check-reply">
                            <label for="anonymousCheck-reply">익명</label>
                            <input type="checkbox" id="anonymousCheck-reply" name="anonymousCheck-reply">
                        </div>
                        <button id="submit-reply-btn">답글 작성</button>
                </div>
            </div>
        `;
    container.innerHTML += repliesHTML;
    container.style.display = 'block';
}


function renderReplies(replies, container) {
    let repliesHTML = '';

    replies.forEach(reply => {
        repliesHTML += `
            <div class="reply-container">
                <div class="comment-info">
                    <div>작성자: ${reply.userId}</div>
                    <div>작성일: ${reply.date} ${reply.time}</div>
                </div>
                <div class="comment-content">${reply.content}</div>
            </div>
        `;
    });

    container.innerHTML = repliesHTML;
    container.style.display = 'block';
}

async function fetchPostDetails(postId) {
    const userInfo = await getUserInfo();
    incrementPostViews(postId)
        .then(() => fetch(`${BASE_URL}/posts/${postId}`))
        .then(response => response.json())
        .then(async post => {
            let imageUrl = null;

            try {
                const imageResponse = await fetch(`${BASE_URL}/image-posts/${postId}`);
                if (imageResponse.ok) {
                    const imageData = await imageResponse.json();
                    imageUrl = imageData;    // URL 배열을 그대로 사용
                }
            } catch (error) {
                console.error('Error fetching image:', error);
            }

            if (!userInfo) {
                renderPostDetails(post, null, imageUrl);
            } else {
                checkUserRecommendationStatus(postId).then(userRecommendation => {
                    renderPostDetails(post, userRecommendation, imageUrl);
                });
            }
        })

        .catch(error => {
            console.error('Error fetching post details:', error);
            document.getElementById('contentArea').innerHTML = "<p>Failed to load post details. Please try again later.</p>";
        })
        .finally(() => {
        });
}


function checkUserRecommendationStatus(postId) {
    return getUserInfo().then(user => {
        if (!user) {
            alert('로그인이 필요합니다. 로그인 후 이용해주세요.');
            return null; // 로그인 안 되어 있으면 null 반환
        } else {
            return fetch(`${BASE_URL}/post_recommendation_user/status?post_Id=${postId}&user_Id=${user.id}`)
                .then(response => response.text())
                .then(status => {
                    if (status === "Recommended") {
                        return 1; // 추천 상태
                    } else if (status === "Not Recommended") {
                        return 0; // 비추천 상태
                    } else {
                        return -1; // 아무것도 안 되어 있는 상태
                    }
                })
                .catch(error => {
                    console.error('Error checking recommendation status:', error);
                    return -1; // 오류 발생 시 아무것도 안 되어 있는 상태로 처리
                });
        }
    });
}
// renderPostDetails 함수 내에서 뒤로 가기 버튼 클릭 시 페이지 로드
function renderPostDetails(post, userRecommendation = null, imageUrl) {
    var postContentHTML = `
        <div class="post-details-container">
            <div class="post-title"><div>${post.title}</div></div>
            <div class="post-info-top">
                <div>작성자: ${post.userId}</div>
                <div>최종 작성 시간: ${post.date} ${post.time}</div>
            </div>
            <div class="post-info-bottom">
                <div>조회수: ${post.views}</div>
                <div>추천수: <span id="post-recommendationCount">${post.recommendations}</span></div>
                <div>비추천수: <span id="post-dislikeCount">${post.dislikes}</span></div>
            </div>
            <div class="post-content">
                ${post.content}
    `;

    // 이미지가 있을 경우 이미지를 추가
    if (imageUrl && imageUrl.length > 0) {
        postContentHTML += `<div class="post-images">`;
        imageUrl.forEach(url => {
            postContentHTML += `
                <div class="post-image">
                    <img src="${url}" alt="Post Image">
                </div>
            `;
        });
        postContentHTML += `</div>`;
    }

    postContentHTML += `
            </div>
            <div class="post-actions">
                <div>
                    <img src="assets/button/${userRecommendation === 1 ? 'good_click' : 'good'}.png" alt="추천" id="post-recommendBtn">
                    <div id="recommendationCount">${post.recommendations}</div>
                </div>
                <div>
                    <img src="assets/button/${userRecommendation === 0 ? 'bad_click' : 'bad'}.png" alt="비추천" id="post-dislikeBtn">
                    <div id="dislikeCount">${post.dislikes}</div>
                </div>
            </div>
        </div>
        <div id="backBtn">
            <button id="post-backBtn">뒤로 가기</button>
        </div>
        <div class="comment-form">
            <textarea id="commentContent" placeholder="댓글을 입력하세요..."></textarea>
        <div class="form-bottom">
            <div class="anonymous-check">
                <label for="anonymousCheck">익명</label>
                <input type="checkbox" id="anonymousCheck" name="anonymousCheck">
            </div>
            <button id="submitCommentBtn">댓글 작성</button>
        </div>
        </div>
        <div class="post-comments-container">
            <div id="commentsList"></div>
        </div>
    `;

    document.getElementById('contentArea').innerHTML = postContentHTML;

    document.getElementById('post-recommendBtn').addEventListener('click', function () {
        handleRecommendation(post.id, true);
    });

    document.getElementById('post-dislikeBtn').addEventListener('click', function () {
        handleRecommendation(post.id, false);
    });

    document.getElementById('post-backBtn').addEventListener('click', function () {
        history.back();
    });

    document.getElementById('submitCommentBtn').addEventListener('click', function () {
        const content = document.getElementById('commentContent').value;
        const anonymous = document.getElementById('anonymousCheck').checked;
        addCommentOrReply(post.id, content, null, anonymous);
    });

// 대댓글 작성 버튼 클릭 시
    document.querySelector('.post-comments-container').addEventListener('click', function (e) {
        if (e.target && e.target.id === 'submit-reply-btn') {
            const parentCommentId = e.target.closest('.comment-container').id.split('-')[1];
            const content = document.getElementById('replyContent').value;
            const anonymous = document.getElementById('anonymousCheck-reply').checked;
            addCommentOrReply(post.id, content, parentCommentId, anonymous);
        }
    });
    fetchComments(post.id);
}



function getUserId() {
    // 실제 환경에서는 로그인 정보를 통해 사용자 ID를 가져오도록 구현
    const userInfo = getUserInfo();
    return userInfo ? userInfo.id : null;
}


function handleRecommendation(postId, isGood) {
    getUserInfo().then(user => {
        if (!user) {
            alert('로그인이 필요합니다. 로그인 후 이용해주세요.');
            return;
        }

        fetch(`${BASE_URL}/post_recommendation_user/status?post_Id=${postId}&user_Id=${user.id}`)
            .then(response => response.text())
            .then(status => {
                let actions = [];

                if (status === "Recommended" && isGood) {
                    // 추천 상태에서 추천 클릭 → 추천 취소
                    actions.push(fetch(`${BASE_URL}/posts/${postId}/decrementRecommendations`, { method: 'POST' }));
                    actions.push(fetch(`${BASE_URL}/post_recommendation_user/delete?post_Id=${postId}&user_Id=${user.id}`, { method: 'DELETE' }));
                    updateRecommendationCount(-1); // 추천 감소
                    updateRecommendationImage(isGood, -1); // 이미지 업데이트
                } else if (status === "Recommended" && !isGood) {
                    // 추천 상태에서 비추천 클릭 → 경고 메시지
                    alert("이미 추천 상태입니다. 추천 취소 후에 비추천이 가능합니다.");
                    return;

                } else if (status === "Not Recommended" && isGood) {
                    // 비추천 상태에서 추천 클릭 → 경고 메시지
                    alert("이미 비추천 상태입니다. 비추천 취소 후에 추천이 가능합니다.");
                    return;

                } else if (status === "Not Recommended" && !isGood) {
                    // 비추천 상태에서 비추천 클릭 → 비추천 취소
                    actions.push(fetch(`${BASE_URL}/posts/${postId}/decrementDislikes`, { method: 'POST' }));
                    actions.push(fetch(`${BASE_URL}/post_recommendation_user/delete?post_Id=${postId}&user_Id=${user.id}`, { method: 'DELETE' }));
                    updateDislikeCount(-1); // 비추천 감소
                    updateDislikeImage(false, -1); // 이미지 업데이트
                } else {
                    // 아무것도 클릭되지 않은 상태에서 추천 또는 비추천 클릭
                    actions.push(fetch(`${BASE_URL}/post_recommendation_user/add?post_Id=${postId}&user_Id=${user.id}&goodorbad=${isGood}`, { method: 'POST' }));

                    if (isGood) {
                        actions.push(fetch(`${BASE_URL}/posts/${postId}/incrementRecommendations`, { method: 'POST' }));
                        updateRecommendationCount(1); // 추천 증가
                        updateRecommendationImage(isGood, 1); // 추천 이미지로 업데이트
                    } else {
                        actions.push(fetch(`${BASE_URL}/posts/${postId}/incrementDislikes`, { method: 'POST' }));
                        updateDislikeCount(1); // 비추천 증가
                        updateDislikeImage(true, 1); // 비추천 이미지로 업데이트
                    }
                }

                // 모든 fetch 요청 실행
                return Promise.all(actions);
            })
            .catch(error => {
                console.error('Error updating recommendation:', error);
            });
    });
}




function updateRecommendationCount(change) {
    const recommendationCountElement = document.getElementById('recommendationCount');
    let currentCount = parseInt(recommendationCountElement.innerText, 10);
    recommendationCountElement.innerText = currentCount + change;
}

function updateDislikeCount(change) {
    const dislikeCountElement = document.getElementById('dislikeCount');
    let currentCount = parseInt(dislikeCountElement.innerText, 10);
    dislikeCountElement.innerText = currentCount + change;
}


function updateRecommendationImage(isRecommended, change) {
    const recommendBtn = document.getElementById('post-recommendBtn');
    recommendBtn.src = `assets/button/${isRecommended && change > 0 ? 'good_click' : 'good'}.png`;
}

function updateDislikeImage(isDislike, change) {
    const dislikeBtn = document.getElementById('post-dislikeBtn');
    dislikeBtn.src = `assets/button/${isDislike && change > 0 ? 'bad_click' : 'bad'}.png`;
}





function incrementPostViews(postId) {
    return fetch(`${BASE_URL}/posts/${postId}/incrementViews`, { method: 'POST' })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to increment views');
            }
        })
        .catch(error => {
            console.error('Error incrementing views:', error);
            throw error;
        });
}
