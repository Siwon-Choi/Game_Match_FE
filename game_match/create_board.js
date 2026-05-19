function checkUserLoginStatus() {
    return getUserInfo().then(user => {
        if (!user) {
            alert('로그인이 필요합니다. 로그인 후 이용해주세요.');
            history.back();
            return false;
        }
        return true;
    });
}

// 게임 이름으로 gameId 조회
function getGameIdByName(gameName) {
    return fetch(`${BASE_URL}/games/name/${encodeURIComponent(gameName)}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('게임을 찾을 수 없습니다.');
            }
            return response.json();
        })
        .then(data => {
            if (data.length === 0) {
                throw new Error('게임을 찾을 수 없습니다.');
            }
            return data[0].id;  // 첫 번째 결과의 id를 반환
        })
        .catch(error => {
            console.error('Error fetching gameId:', error);
            return null;
        });
}

function loadCreatePostPage() {
    checkUserLoginStatus().then(isLoggedIn => {
        if (!isLoggedIn) return;

        const contentHTML = `
            <div class="create-post-container">
                <form id="createPostForm">
                    <div class="form-group">
                        <input type="text" id="postTitle" name="postTitle" class="wide-input" placeholder="제목을 입력하십시오." required>
                    </div>
                    <div class="form-group">
                        <div class="file-and-anonymous">
                            <div class="file-upload">
                                <label for="fileUpload" id="customFileUpload" class="custom-upload-button">이미지 선택</label>
                                <input type="file" id="fileUpload" name="fileUpload" accept="image/*" multiple style="display:none;">
                                <div id="fileList" class="file-list">
                                    <span id="dragAndDropText" class="drag-and-drop-text">파일을 마우스로 끌어 오세요.</span>
                                </div>
                            </div>
                            <div class="anonymous-check">
                                <label for="anonymousCheck">익명</label>
                                <input type="checkbox" id="anonymousCheck" name="anonymousCheck">
                            </div>
                        </div>
                    </div>
                    <div class="form-group">
                        <textarea id="postContent" name="postContent" class="wide-input" placeholder="내용을 입력하십시오." required></textarea>
                    </div>
                    <div class="button-container">
                        <button type="button" id="cancelPostBtn" class="action-button">취소</button>
                        <button type="submit" id="submitPostBtn" class="action-button">작성</button>
                    </div>
                </form>
            </div>
        `;

        document.getElementById('contentArea').innerHTML = contentHTML;

        document.getElementById('cancelPostBtn').addEventListener('click', function () {
            history.back();  // 취소 버튼을 누르면 이전 페이지로 이동
        });

        // 업로드된 파일들의 URL을 저장할 배열
// 업로드된 파일들의 정보를 저장할 배열 (URL과 파일명)



        // 업로드된 파일들의 URL을 저장할 배열
        const uploadedFiles = [];

// 파일이 변경되었을 때 이벤트 처리
        document.getElementById('fileUpload').addEventListener('change', function (event) {
            const files = event.target.files;
            const fileList = document.getElementById('fileList');

            for (let i = 0; i < files.length; i++) {
                uploadedFiles.push(files[i]); // 파일 객체 자체를 저장
            }

            renderFileList(fileList, uploadedFiles);
        });

// 파일 목록을 렌더링하는 함수
        function renderFileList(fileListElement, files) {
            const dragAndDropText = document.getElementById('dragAndDropText');

            fileListElement.innerHTML = ''; // 기존 파일 목록을 초기화

            if (!fileListElement.contains(dragAndDropText)) {
                fileListElement.appendChild(dragAndDropText);
                document.getElementById('dragAndDropText').style.display = 'none'; // 드래그 앤 드롭 시 안내 문구 숨기기
            }

            files.forEach((file, index) => {
                const fileItem = document.createElement('div');
                fileItem.className = 'file-item';

                const fileName = document.createElement('span');
                fileName.className = 'file-name';
                fileName.textContent = `파일: ${file.name}`; // 파일 이름 표시

                const removeBtn = document.createElement('button');
                removeBtn.className = 'remove-file-button';
                removeBtn.textContent = '삭제';
                removeBtn.addEventListener('click', function () {
                    files.splice(index, 1); // 배열에서 파일 정보 제거
                    renderFileList(fileListElement, files); // 목록 다시 렌더링
                    if (files.length === 0) {
                        document.getElementById('dragAndDropText').style.display = 'block'; // 파일 목록이 비어 있으면 안내 문구 표시
                    }
                });

                fileItem.appendChild(fileName);
                fileItem.appendChild(removeBtn);
                fileListElement.appendChild(fileItem);
            });
        }

        document.getElementById('createPostForm').addEventListener('submit', function (event) {
            event.preventDefault();

            const postTitle = document.getElementById('postTitle').value;
            const postContent = document.getElementById('postContent').value;
            const anonymous = document.getElementById('anonymousCheck').checked;
            const gameName = new URLSearchParams(window.location.search).get('name');

            getUserInfo().then(user => {
                if (!user) {
                    alert('로그인이 필요합니다.');
                    return;
                }

                getGameIdByName(gameName)
                    .then(gameId => {
                        if (!gameId) {
                            alert('게임 ID를 찾을 수 없습니다.');
                            return;
                        }

                        // 게시물 생성
                        return fetch(`${BASE_URL}/posts/create`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                                title: postTitle,
                                content: postContent,
                                anonymous: anonymous,
                                gameId: gameId,
                                userId: user.id,
                            }),
                        });
                    })
                    .then(response => response.json())
                    .then(data => {
                        const postId = data.id;

                        // 이미지 파일들을 FormData로 서버로 전송합니다.
                        if (uploadedFiles.length > 0) {
                            const formData = new FormData();
                            uploadedFiles.forEach(file => {
                                formData.append('files', file); // 실제 파일 객체를 FormData에 추가
                            });

                            return fetch(`${BASE_URL}/image-posts/${postId}`, {
                                method: 'POST',
                                body: formData // Content-Type 헤더는 생략
                            });
                        }
                    })
                    .then(imageResponse => {
                        if (imageResponse && imageResponse.ok) {
                            alert('글과 이미지가 성공적으로 작성되었습니다.');
                        } else if (!imageResponse) {
                            alert('글이 성공적으로 작성되었습니다.');
                        } else {
                            alert('이미지 업로드에 실패했습니다.');
                        }
                        window.location.href = `/game_match.html?name=${encodeURIComponent(gameName)}&page=1&size=10#/board`;

                    })
                    .catch(error => {
                        console.error('Error:', error);
                        alert('글 작성에 실패했습니다. 나중에 다시 시도해주세요.');
                    });
            });
        });

    });
}

// 파일 목록을 렌더링하는 함수
function renderFileList(fileListElement, fileUrls) {
    const dragAndDropText = document.getElementById('dragAndDropText');

    fileListElement.innerHTML = ''; // 기존 파일 목록을 초기화

    // 드래그 앤 드롭 안내 문구 추가
    if (!fileListElement.contains(dragAndDropText)) {
        fileListElement.appendChild(dragAndDropText);
        document.getElementById('dragAndDropText').style.display = 'none'; // 드래그 앤 드롭 시 안내 문구 숨기기
    }

    // 파일 목록을 렌더링
    fileUrls.forEach((fileUrl, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';

        const fileName = document.createElement('span');
        fileName.className = 'file-name';
        fileName.textContent = `파일 ${index + 1}`;

        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-file-button';
        removeBtn.textContent = '삭제';
        removeBtn.addEventListener('click', function () {
            fileUrls.splice(index, 1); // 배열에서 URL 제거
            renderFileList(fileListElement, fileUrls); // 목록 다시 렌더링
            if (fileUrls.length === 0) {
                document.getElementById('dragAndDropText').style.display = 'block'; // 파일 목록이 비어 있으면 안내 문구 표시
            }
        });
        fileItem.appendChild(fileName);
        fileItem.appendChild(removeBtn);
        fileListElement.appendChild(fileItem);
    });
}
