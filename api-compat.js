(function () {
  const nativeFetch = window.fetch.bind(window);
  const API_BASE_URL = String(window.BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
  const ACCESS_TOKEN_KEY = 'gameMatchAccessToken';
  const REFRESH_TOKEN_KEY = 'gameMatchRefreshToken';

  function accessToken() {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  function refreshToken() {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  function saveTokens(result) {
    if (result && result.accessToken && result.refreshToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, result.accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, result.refreshToken);
    }
  }

  function clearTokens() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  function isCommonResponse(value) {
    return value && typeof value === 'object'
      && Object.prototype.hasOwnProperty.call(value, 'success')
      && Object.prototype.hasOwnProperty.call(value, 'code')
      && Object.prototype.hasOwnProperty.call(value, 'message')
      && Object.prototype.hasOwnProperty.call(value, 'data');
  }

  function unwrap(value) {
    if (!isCommonResponse(value)) {
      return value;
    }
    if (!value.success) {
      throw new Error(value.message || value.code || '요청에 실패했습니다.');
    }
    return value.data;
  }

  function jsonResponse(value, init = {}) {
    return new Response(JSON.stringify(value), {
      status: init.status || 200,
      statusText: init.statusText || 'OK',
      headers: { 'Content-Type': 'application/json;charset=UTF-8' },
    });
  }

  function textResponse(value, init = {}) {
    return new Response(String(value ?? ''), {
      status: init.status || 200,
      statusText: init.statusText || 'OK',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    });
  }

  function errorResponse(message, status) {
    return textResponse(message || `Request failed: ${status}`, {
      status: status || 500,
      statusText: 'Error',
    });
  }

  async function rotateToken() {
    const token = refreshToken();
    if (!token) {
      return false;
    }

    const response = await nativeFetch(`${API_BASE_URL}/token/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token }),
    });

    if (!response.ok) {
      clearTokens();
      return false;
    }

    const result = unwrap(await response.json());
    if (!result || !result.accessToken || !result.refreshToken) {
      clearTokens();
      return false;
    }

    saveTokens(result);
    return true;
  }

  async function backendFetch(path, options = {}, retry = true) {
    const headers = new Headers(options.headers || {});
    const token = accessToken();
    if (token && !headers.has('Authorization') && !options.skipAuth) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await nativeFetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });

    if (response.status === 401 && retry && !options.skipRefresh) {
      const refreshed = await rotateToken();
      if (refreshed) {
        return backendFetch(path, options, false);
      }
    }

    if (response.status === 401) {
      clearTokens();
    }

    return response;
  }

  async function readBackendData(response, transform, asText) {
    const contentType = response.headers.get('content-type') || '';

    if (!response.ok) {
      if (contentType.includes('application/json')) {
        const json = await response.json().catch(() => null);
        if (isCommonResponse(json)) {
          return errorResponse(json.message || json.code, response.status);
        }
        return errorResponse(json && json.message ? json.message : JSON.stringify(json), response.status);
      }
      return errorResponse(await response.text().catch(() => ''), response.status);
    }

    if (asText) {
      if (contentType.includes('application/json')) {
        const json = await response.json().catch(() => null);
        if (isCommonResponse(json) && !json.success) {
          return errorResponse(json.message || json.code, response.status >= 400 ? response.status : 400);
        }
        const data = isCommonResponse(json) ? json.data : json;
        return textResponse(transform ? transform(data) : data);
      }
      return textResponse(await response.text());
    }

    if (contentType.includes('application/json')) {
      const json = await response.json();
      if (isCommonResponse(json) && !json.success) {
        return errorResponse(json.message || json.code, response.status >= 400 ? response.status : 400);
      }
      const unwrapped = isCommonResponse(json) ? json.data : json;
      const data = transform ? transform(unwrapped) : unwrapped;
      return jsonResponse(data, { status: response.status, statusText: response.statusText });
    }

    return textResponse(await response.text(), { status: response.status, statusText: response.statusText });
  }

  function bodyAsSearchParams(body) {
    if (body instanceof URLSearchParams) {
      return body;
    }
    return new URLSearchParams(String(body || ''));
  }

  function bodyAsJson(body) {
    if (!body) return {};
    if (typeof body === 'string') {
      try {
        return JSON.parse(body);
      } catch {
        return {};
      }
    }
    return body;
  }

  function normalizeGameUserSearchResponse(response) {
    if (Array.isArray(response)) {
      return {
        totalCount: response.length,
        gameUsers: response,
      };
    }

    if (response && Array.isArray(response.gameUsers)) {
      return {
        totalCount: Number(response.totalCount ?? response.gameUsers.length),
        gameUsers: response.gameUsers,
      };
    }

    if (response && Array.isArray(response.content)) {
      return {
        totalCount: Number(response.totalElements ?? response.content.length),
        gameUsers: response.content,
      };
    }

    return {
      totalCount: 0,
      gameUsers: [],
    };
  }

  function normalizeGameGroupMemberIds(members) {
    if (!Array.isArray(members)) {
      return members;
    }

    return members
      .map((member) => (member && typeof member === 'object' ? member.id : member))
      .filter((id) => id !== undefined && id !== null);
  }

  function apiPathFrom(input) {
    const raw = typeof input === 'string' ? input : input && input.url;
    if (!raw) return null;
    const url = new URL(raw, window.location.href);
    const apiOrigin = new URL(API_BASE_URL).origin;
    const looksLikeApi =
      url.origin === apiOrigin ||
      url.pathname.startsWith('/isLoggedIn') ||
      url.pathname.startsWith('/login') ||
      url.pathname.startsWith('/logout') ||
      url.pathname.startsWith('/register') ||
      url.pathname.startsWith('/user') ||
      url.pathname.startsWith('/check/') ||
      url.pathname.startsWith('/games') ||
      url.pathname.startsWith('/game_user') ||
      url.pathname.startsWith('/game-users') ||
      url.pathname.startsWith('/game-groups') ||
      url.pathname.startsWith('/friendships') ||
      url.pathname.startsWith('/posts') ||
      url.pathname.startsWith('/comments') ||
      url.pathname.startsWith('/image-posts') ||
      url.pathname.startsWith('/post_recommendation_user') ||
      url.pathname.startsWith('/friendly_match') ||
      url.pathname.startsWith('/friendly-matches') ||
      url.pathname.startsWith('/match/request') ||
      url.pathname.startsWith('/match-requests') ||
      url.pathname.startsWith('/request/participation') ||
      url.pathname.startsWith('/verify-phone-number') ||
      url.pathname.startsWith('/phone-number/verification-code') ||
      url.pathname.startsWith('/phone-verifications');

    if (!looksLikeApi) return null;
    return `${url.pathname}${url.search}`;
  }

  function mapPath(path, init = {}) {
    const url = new URL(path, API_BASE_URL);
    const pathname = url.pathname;
    const search = url.searchParams;
    const method = String(init.method || 'GET').toUpperCase();

    if (pathname === '/isLoggedIn') return { special: 'isLoggedIn' };
    if (pathname === '/login') return { special: 'login' };
    if (pathname === '/register') return { special: 'register' };
    if (pathname === '/logout') return { special: 'logout' };

    if (pathname === '/games/all') return { path: '/games' };
    if (pathname.startsWith('/games/sort/')) {
      return { path: `/games?sort=${encodeURIComponent(decodeURIComponent(pathname.split('/').pop()))}` };
    }
    if (pathname.startsWith('/games/page/')) {
      return {
        path: `/games?name=${encodeURIComponent(decodeURIComponent(pathname.split('/').pop()))}`,
        transform: (games) => Array.isArray(games) ? games[0] : games,
      };
    }
    if (pathname.startsWith('/games/name/')) {
      return { path: `/games?name=${encodeURIComponent(decodeURIComponent(pathname.split('/').pop()))}` };
    }

    if (pathname === '/game_user/byUserAndGame') {
      return {
        path: `/game_user/byUserAndGame?user_Id=${search.get('user_Id')}&game_Id=${search.get('game_Id')}`,
        fallbackPath: `/game-users/users/${search.get('user_Id')}/games/${search.get('game_Id')}`,
      };
    }
    if (pathname === '/game_user/id') {
      return {
        path: `/game_user/id?id=${search.get('id')}`,
        fallbackPath: `/game-users/${search.get('id')}`,
      };
    }
    if (pathname === '/game_user/byGroupId') {
      return {
        path: `/game_user/byGroupId?id=${search.get('id')}`,
        fallbackPath: `/game-groups/${search.get('id')}/game-users`,
        transform: normalizeGameGroupMemberIds,
      };
    }
    if (pathname.startsWith('/game_user/') && pathname !== '/game_user/') {
      const keyword = decodeURIComponent(pathname.split('/').pop());
      const page = search.get('page') || 1;
      const size = search.get('size') || 10;
      return {
        path: `/game_user/${encodeURIComponent(keyword)}?page=${page}&size=${size}`,
        fallbackPath: `/game-users/search?nickname=${encodeURIComponent(keyword)}&page=${page}&size=${size}`,
        transform: normalizeGameUserSearchResponse,
      };
    }
    if (pathname === '/game_user') {
      const body = bodyAsJson(init.body);
      return {
        path: '/game-users',
        init: {
          ...init,
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      };
    }
    if (pathname === '/game-users/search') {
      const keyword = search.get('nickname') || search.get('search') || '';
      const page = search.get('page') || 1;
      const size = search.get('size') || 10;
      return {
        path: `/game-users/search?nickname=${encodeURIComponent(keyword)}&page=${page}&size=${size}`,
        fallbackPath: `/game_user/${encodeURIComponent(keyword)}?page=${page}&size=${size}`,
        transform: normalizeGameUserSearchResponse,
      };
    }
    if (method === 'GET' && /^\/game-users\/\d+$/.test(pathname)) {
      const id = pathname.split('/').pop();
      return {
        path: pathname,
        fallbackPath: `/game_user/id?id=${id}`,
      };
    }
    if (method === 'GET' && /^\/game-users\/users\/\d+\/games\/\d+$/.test(pathname)) {
      const parts = pathname.split('/');
      return {
        path: pathname,
        fallbackPath: `/game_user/byUserAndGame?user_Id=${parts[3]}&game_Id=${parts[5]}`,
      };
    }
    if (method === 'GET' && /^\/game-groups\/\d+\/game-users$/.test(pathname)) {
      const id = pathname.split('/')[2];
      return {
        path: pathname,
        fallbackPath: `/game_user/byGroupId?id=${id}`,
        transform: normalizeGameGroupMemberIds,
      };
    }

    if (/^\/friendships\/user\/\d+\/friends$/.test(pathname)) {
      return { path: `/game-users/${pathname.split('/')[3]}/friends` };
    }

    if (pathname === '/posts/game') {
      return { path: `/posts?gameName=${encodeURIComponent(search.get('gameName') || '')}&page=${search.get('page') || 0}&size=${search.get('size') || 10}` };
    }
    if (pathname === '/posts/create') {
      return { path: '/posts' };
    }
    if (/^\/posts\/\d+\/incrementViews$/.test(pathname)) {
      return { path: pathname.replace('/incrementViews', '/views'), init: { ...init, method: 'POST' } };
    }
    if (/^\/posts\/\d+\/(incrementRecommendations|decrementRecommendations|incrementDislikes|decrementDislikes)$/.test(pathname)) {
      return { special: 'noop' };
    }
    if (/^\/image-posts\/\d+$/.test(pathname)) {
      return { path: pathname.replace('/image-posts', '/posts') + '/images' };
    }

    if (pathname === '/comments' && String(init.method || 'GET').toUpperCase() === 'POST') {
      const body = bodyAsJson(init.body);
      const { postId, ...requestBody } = body;
      return {
        path: `/posts/${postId}/comments`,
        init: {
          ...init,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        },
      };
    }
    if (pathname === '/comments' && search.get('parentCommentId')) {
      return { path: `/comments/${search.get('parentCommentId')}/replies` };
    }
    if (pathname.startsWith('/comments/posts/')) {
      return { path: `/posts/${pathname.split('/').pop()}/comments` };
    }

    if (pathname === '/post_recommendation_user/status') {
      return { path: `/posts/${search.get('post_Id')}/votes/me`, asText: true };
    }
    if (pathname === '/post_recommendation_user/add') {
      return {
        path: `/posts/${search.get('post_Id')}/votes`,
        init: {
          ...init,
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ goodOrBad: search.get('goodorbad') === 'true' }),
        },
      };
    }
    if (pathname === '/post_recommendation_user/delete') {
      return { special: 'deleteVote', postId: search.get('post_Id') };
    }

    if (pathname.startsWith('/friendly_match/match/')) {
      return { path: `/friendly-matches/${pathname.split('/').pop()}` };
    }
    if (pathname === '/friendly_match/search') {
      return { path: `/friendly-matches/search?${search.toString()}` };
    }
    if (pathname === '/friendly_match/hosted') {
      return { path: `/friendly-matches/hosted?gameUserId=${search.get('gameUserId')}` };
    }
    if (pathname.startsWith('/friendly_match_Participation/participation/')) {
      return { path: `/friendly-matches/${pathname.split('/').pop()}/participations` };
    }
    if (pathname.startsWith('/friendly_match_Participation/group/')) {
      return { path: `/friendly-matches/${pathname.split('/').pop()}/participations/host-group`, asText: true };
    }
    if (pathname === '/friendly_match_Participation/check') {
      return { path: `/friendly-matches/${search.get('currentFriendlyMatchId')}/participations/conflict-check?userId=${search.get('userId')}`, asText: true };
    }

    if (pathname === '/match/request/count') {
      return { path: `/friendly-matches/${search.get('matchId')}/requests/count` };
    }
    if (pathname === '/match/request/request/submit' || pathname === '/match/request/submit') {
      const params = bodyAsSearchParams(init.body);
      const matchId = params.get('matchId');
      const teamMemberIds = params.get('teamMemberIds')
        ? JSON.parse(params.get('teamMemberIds'))
        : [];
      return {
        path: `/friendly-matches/${matchId}/requests`,
        init: {
          ...init,
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gameUserId: Number(params.get('gameUserId')),
            comment: params.get('comment') || '',
            teamMemberIds,
          }),
        },
        asText: true,
      };
    }
    if (pathname === '/request/participation/check') {
      return { path: `/friendly-matches/${search.get('currentFriendlyMatchId')}/requests/conflict-check?userId=${search.get('userId')}`, asText: true };
    }
    if (pathname === '/request/participation/submit') {
      return { special: 'participationSubmit' };
    }
    if (pathname.startsWith('/match/request/match/')) {
      const matchId = pathname.split('/').pop();
      return { path: `/friendly-matches/${matchId}/requests?hostGameUserId=${search.get('hostGameUserId')}` };
    }
    if (pathname === '/match/request/sent') {
      return { path: `/game-users/${search.get('gameUserId')}/match-requests` };
    }
    if (/^\/match\/request\/\d+\/status$/.test(pathname)) {
      return {
        path: `/match-requests/${pathname.split('/')[3]}/status?hostGameUserId=${search.get('hostGameUserId')}&status=${search.get('status')}`,
        init: { ...init, method: 'PATCH' },
      };
    }
    if (/^\/match\/request\/\d+\/cancel$/.test(pathname)) {
      return {
        path: `/match-requests/${pathname.split('/')[3]}/cancel?requesterGameUserId=${search.get('requesterGameUserId')}`,
        init: { ...init, method: 'PATCH' },
      };
    }
    if (/^\/match\/request\/\d+$/.test(pathname)) {
      return { path: `/match-requests/${pathname.split('/').pop()}` };
    }

    if (pathname === '/verify-phone-number') {
      return { path: '/phone-verifications' };
    }
    if (pathname === '/phone-number/verification-code') {
      return { path: '/phone-verifications/confirm' };
    }

    return { path: `${pathname}${url.search}` };
  }

  async function currentUser() {
    const response = await backendFetch('/user');
    if (!response.ok) return null;
    const json = await response.json();
    return unwrap(json);
  }

  async function specialFetch(mapping, init) {
    if (mapping.special === 'noop') {
      return textResponse('OK');
    }

    if (mapping.special === 'participationSubmit') {
      return textResponse('성공적으로 제출');
    }

    if (mapping.special === 'isLoggedIn') {
      return jsonResponse({ loggedIn: Boolean(await currentUser()) });
    }

    if (mapping.special === 'logout') {
      const token = refreshToken();
      if (token) {
        await backendFetch('/logout', {
          method: 'POST',
          skipAuth: true,
          skipRefresh: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: token }),
        });
      }
      clearTokens();
      return textResponse('Logout Successful');
    }

    if (mapping.special === 'login' || mapping.special === 'register') {
      const path = mapping.special === 'login' ? '/login' : '/register';
      const response = await backendFetch(path, {
        ...init,
        method: 'POST',
        skipAuth: true,
        skipRefresh: true,
        headers: { 'Content-Type': 'application/json' },
      }, false);
      if (!response.ok) return readBackendData(response);
      const result = unwrap(await response.json());
      saveTokens(result);
      return jsonResponse(result);
    }

    if (mapping.special === 'deleteVote') {
      const statusResponse = await backendFetch(`/posts/${mapping.postId}/votes/me`);
      if (!statusResponse.ok) return readBackendData(statusResponse);
      const status = unwrap(await statusResponse.json());
      const goodOrBad = String(status).toLowerCase().includes('recommend');
      const response = await backendFetch(`/posts/${mapping.postId}/votes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goodOrBad }),
      });
      return readBackendData(response);
    }

    return null;
  }

  async function compatFetch(input, init = {}) {
    const path = apiPathFrom(input);
    if (!path) return nativeFetch(input, init);

    const mapping = mapPath(path, init);
    if (mapping.special) {
      return specialFetch(mapping, init);
    }

    const response = await backendFetch(mapping.path, mapping.init || init);
    if (!response.ok && response.status !== 401 && mapping.fallbackPath) {
      const fallbackResponse = await backendFetch(mapping.fallbackPath, mapping.fallbackInit || mapping.init || init);
      if (fallbackResponse.ok) {
        return readBackendData(
          fallbackResponse,
          mapping.fallbackTransform || mapping.transform,
          mapping.asText,
        );
      }
    }
    return readBackendData(response, mapping.transform, mapping.asText);
  }

  window.fetch = compatFetch;

  function patchJquery() {
    if (!window.jQuery || window.jQuery.__gmCompatPatched) return;

    const $ = window.jQuery;
    const originalAjax = $.ajax.bind($);
    $.ajax = function ajaxCompat(options) {
      const settings = typeof options === 'string' ? { url: options } : { ...options };
      const path = apiPathFrom(settings.url || '');
      if (!path) return originalAjax(options);

      let url = settings.url;
      const method = settings.type || settings.method || 'GET';
      const fetchOptions = { method, headers: settings.headers || {} };

      if (settings.data && method.toUpperCase() === 'GET') {
        const params = new URLSearchParams(settings.data);
        url += (url.includes('?') ? '&' : '?') + params.toString();
      } else if (settings.data) {
        fetchOptions.body = typeof settings.data === 'string' ? settings.data : JSON.stringify(settings.data);
      }

      const promise = compatFetch(url, fetchOptions)
        .then(async (response) => {
          if (!response.ok) {
            const text = await response.text();
            if (settings.error) settings.error(response, 'error', text);
            throw new Error(text || `HTTP ${response.status}`);
          }

          const contentType = response.headers.get('content-type') || '';
          const data = contentType.includes('application/json')
            ? await response.json()
            : await response.text();
          if (settings.success) settings.success(data, 'success', response);
          if (settings.complete) settings.complete(response, 'success');
          return data;
        })
        .catch((error) => {
          if (settings.error) settings.error(null, 'error', error);
          if (settings.complete) settings.complete(null, 'error');
          throw error;
        });

      promise.done = function (callback) {
        promise.then(callback);
        return promise;
      };
      promise.fail = function (callback) {
        promise.catch(callback);
        return promise;
      };
      return promise;
    };
    $.__gmCompatPatched = true;
    $.ajax.__gmCompatPatched = true;
  }

  patchJquery();
  document.addEventListener('DOMContentLoaded', patchJquery);
  const jqueryPatchTimer = window.setInterval(() => {
    patchJquery();
    if (window.jQuery && window.jQuery.__gmCompatPatched) {
      window.clearInterval(jqueryPatchTimer);
    }
  }, 50);
})();
