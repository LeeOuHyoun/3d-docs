/**
 * 위젯 보조 함수 모음.
 *
 * 위젯이 3DSpace 를 부르기까지 되풀이되는 처리(플랫폼 id, 서비스 주소, SecurityContext, CSRF 토큰,
 * WAFData 호출, 오류, 알림, 위젯 설정 값)를 묶는다. 전역 widget 을 쓰므로 widget 의 onLoad 뒤에 부른다.
 *
 * - 서비스 주소, SecurityContext 목록, CSRF 토큰은 처음 쓸 때 한 번 받아 두고 다시 쓴다. 받다가 실패한 것은 다음 호출 때 다시 받는다.
 * - 서버 호출은 Promise 를 돌려주고, WAFData 가 onFailure 를 부르지 않는 세션 만료와 라이선스 오류에도 끝난다. 실패는 RequestError 로 온다.
 *
 * @module DS/Recipes/WidgetUtils
 */
define('DS/Recipes/WidgetUtils', [
  'DS/lodash-4.18.1/lodash',
  'DS/WAFData/WAFData',
  'DS/i3DXCompassPlatformServices/i3DXCompassPlatformServices',
  'DS/WebappsUtils/WebappsUtils',
  'DS/PubSub/PubSub'
], (_, WAFData, CompassServices, WebappsUtils, PubSub) => {
  'use strict';

  /**
   * 서버 호출 옵션. 아래 키를 뺀 나머지(timeout, type, responseType ...)는 WAFData.authenticatedRequest 에 그대로 넘긴다.
   * @typedef {Object} RequestOptions
   * @property {string} [method='GET']
   * @property {Object} [query] 주소 뒤에 붙일 값. 배열은 같은 이름으로 여러 번 붙이고 null, undefined 는 뺀다
   * @property {*} [body] 객체와 배열은 JSON 으로 보낸다. 문자열, FormData, Blob 은 그대로 보낸다
   * @property {Object} [headers] 더 넣을 헤더. 자동으로 넣는 헤더와 이름이 같으면 이 값이 쓰인다
   * @property {string|boolean} [securityContext] 문자열이면 그 값, false 면 헤더를 넣지 않는다. 없으면 3DSpace 호출에만 자동으로 넣는다
   * @property {string|boolean} [csrf] true 면 토큰을 받아 넣고, 문자열이면 그 값, false 면 넣지 않는다. 없으면 3DSpace 쓰기 요청에만 자동으로 넣는다
   * @property {string|boolean} [tenant] true 면 tenant=플랫폼 id 를 붙이고, 문자열이면 그 값을 붙인다
   */

  /**
   * 서버 호출 실패. Error 에 아래 값을 더한 것
   * @typedef {Error} RequestError
   * @property {string} kind 'http'(HTTP 오류), 'timeout'(시간 초과), 'session'(로그인 세션 만료), 'license'(라이선스 오류), 'server'(응답의 success 가 false)
   * @property {number} [status] HTTP 상태 코드. 서버가 오류 상태로 답했을 때만 있고, 서버에 닿지 못했으면 0
   * @property {*} [data] 서버가 보낸 응답 본문
   * @property {Error} [cause] WAFData 가 준 원래 오류
   */

  /**
   * SecurityContext 선택 항목
   * @typedef {Object} SecurityContextItem
   * @property {string} value 'ctx::역할.조직.협업공간'
   * @property {string} label '협업공간 ● 역할'. 조직이 둘 이상이면 '협업공간 ● 조직 ● 역할'
   */

  const SERVICE_URL_TIMEOUT = 5000;
  const PERSON_PATH = '/resources/modeler/pno/person';
  const CSRF_PATH = '/resources/v1/application/CSRF';
  const WRITE_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];
  const AUTH_STATUSES = [400, 401, 403];
  const ERROR_MESSAGES = {
    http: '서버 요청이 실패했습니다.',
    timeout: '서버 응답 시간이 초과되었습니다.',
    session: '로그인 세션이 만료되었습니다. 화면을 새로 고친 뒤 다시 시도하세요.',
    license: '라이선스가 없어 요청이 거부되었습니다.',
    server: '서버가 요청을 처리하지 못했습니다.'
  };

  const securityContextPrefs = ['SC', 'xPref_CREDENTIAL', 'pad_security_ctx', 'securityContext'];

  const cache = new Map();

  const once = (key, task) => {
    if (!cache.has(key)) {
      cache.set(key, Promise.resolve().then(task).catch((error) => {
        cache.delete(key);
        throw error;
      }));
    }
    return cache.get(key);
  };

  const readUrlParam = (win, name) => {
    try {
      return new URLSearchParams(win.location.search).get(name);
    } catch (error) {
      return null;
    }
  };

  /**
   * 주소의 쿼리 값을 읽는다. 지금 창(위젯 프레임)을 먼저 보고, 없으면 최상위 창을 본다.
   * @param {string} name
   * @returns {string|undefined} 없으면 undefined
   */
  const getUrlParam = (name) => _.find([readUrlParam(window, name), readUrlParam(window.top, name)], _.isString);

  /**
   * 위젯이 속한 플랫폼 id. 위젯 값 x3dPlatformId, 주소의 tenant, 서버가 넣은 enoviaServerCAWidget.tenant 순서로 찾는다.
   * @returns {string|undefined}
   */
  const getPlatformId = () => _.find([widget.getValue('x3dPlatformId'), getUrlParam('tenant'), _.get(window, 'enoviaServerCAWidget.tenant')]);

  /**
   * 화면 언어. COMPASS_CONFIG.lang, widget.lang, 위젯 값 lang 순서로 찾고 없으면 'en'
   * @returns {string}
   */
  const getLanguage = () => _.find([_.get(window, 'COMPASS_CONFIG.lang'), widget.lang, widget.getValue('lang')]) || 'en';

  const askCompass = (serviceName, platformId) => new Promise((resolve) => {
    _.delay(resolve, SERVICE_URL_TIMEOUT);
    CompassServices.getServiceUrl({
      serviceName,
      platformId,
      onComplete: (result) => resolve(_.isArray(result) ? _.get(_.find(result, 'url'), 'url') : result),
      onFailure: () => resolve()
    });
  }).catch(_.noop);

  const fallbackUrl = (serviceName) => (serviceName === '3DSpace' ? WebappsUtils.getWebappsBaseUrl().replace(/webapps\/?$/, '') : '');

  /**
   * 플랫폼 서비스 주소. Compass 가 5초 안에 답하지 않으면 3DSpace 는 지금 webapps 주소에서 계산한 값을 쓰고, 다른 서비스는 실패한다.
   * @param {string} [serviceName='3DSpace'] '3DSpace', '3DSearch', '3DSwym', '3DPassport' ...
   * @returns {Promise<string>} 끝의 / 를 뗀 주소
   */
  const getServiceUrl = (serviceName = '3DSpace') => {
    const platformId = getPlatformId();
    return once(`url:${serviceName}:${platformId}`, async () => {
      const url = _.trimEnd((await askCompass(serviceName, platformId)) || fallbackUrl(serviceName), '/');
      if (!url) {
        throw new Error(`${serviceName} 주소를 얻지 못했습니다.`);
      }
      return url;
    });
  };

  /**
   * 3DSpace 주소.
   * @returns {Promise<string>}
   */
  const getSpaceUrl = () => getServiceUrl('3DSpace');

  const statusOf = (error) => {
    const found = /ResponseCode with value "(\d+)"/.exec(_.get(error, 'message'));
    return found ? Number(found[1]) : undefined;
  };

  const kindOf = (error) => _.findKey({ timeout: /timedout/, session: /CASTGC|PGT is no more valid/ }, (pattern) => pattern.test(_.get(error, 'message'))) || 'http';

  const serverMessage = (data) => _.find([
    _.get(data, 'error.message'),
    _.get(data, 'message'),
    _.get(data, 'errorMessage'),
    _.get(data, 'error'),
    _.map(_.get(data, 'errorReport'), 'errorMessage').join('\n')
  ], (text) => _.isString(text) && text);

  /**
   * WAFData 의 onFailure(error, data) 인자를 RequestError 로 바꾼다. 문구는 서버가 보낸 메시지를 먼저 쓰고, 없으면 종류별 기본 문구를 쓴다.
   * @param {Error} [error] WAFData 가 준 오류
   * @param {*} [data] 응답 본문
   * @param {string} [kind] 없으면 오류 문구로 판단한다
   * @returns {RequestError}
   */
  const toError = (error, data, kind = kindOf(error)) => {
    const status = statusOf(error);
    const fallback = _.isNil(status) ? ERROR_MESSAGES[kind] : `${ERROR_MESSAGES[kind]} (${status})`;
    return _.assign(new Error(serverMessage(data) || fallback), { kind, status, data, cause: error });
  };

  const pending = new Set();

  PubSub.add('license:error', () => _.forEach([...pending], (entry) => {
    if (_.includes(AUTH_STATUSES, _.get(entry.handle, 'xhr.status'))) {
      entry.fail('license')();
    }
  }));

  const send = (url, options) => new Promise((resolve, reject) => {
    const entry = {};
    const settle = (fn) => (...args) => {
      pending.delete(entry);
      fn(...args);
    };
    entry.fail = (kind) => settle((error, data) => reject(toError(error, data, kind)));
    pending.add(entry);
    try {
      entry.handle = WAFData.authenticatedRequest(url, _.assign({ type: 'json' }, options, {
        onComplete: settle((data) => (_.get(data, 'success') === false ? reject(toError(undefined, data, 'server')) : resolve(data))),
        onFailure: entry.fail('http'),
        onTimeout: entry.fail('timeout'),
        onPassportError: _.unary(entry.fail('session'))
      }));
    } catch (error) {
      entry.fail('http')(error);
    }
  });

  const toQuery = (query) => _.flatMap(_.toPairs(query), ([key, value]) => _.map(_.reject(_.castArray(value), _.isNil), (item) => `${encodeURIComponent(key)}=${encodeURIComponent(item)}`)).join('&');

  const appendQuery = (url, query) => {
    const text = toQuery(query);
    return text ? `${url}${_.includes(url, '?') ? '&' : '?'}${text}` : url;
  };

  const toContext = (role, organization, collabspace) => `ctx::${role}.${organization}.${collabspace}`;

  const withPrefix = (context) => (_.startsWith(context, 'ctx::') ? context : `ctx::${context}`);

  const toContexts = (person) => {
    const couples = _.flatMap(person.collabspaces, (space) => _.map(space.couples, (couple) => ({ space, ...couple })));
    const showOrganization = _.uniqBy(couples, 'organization.name').length > 1;
    const list = _.map(couples, ({ space, organization, role }) => ({
      value: toContext(role.name, organization.name, space.name),
      label: _.compact([space.title || space.name, showOrganization && (organization.title || organization.name), role.nls || role.name]).join(' ● ')
    }));
    const preferred = person.preferredcredentials;
    return {
      list: list.sort((a, b) => a.label.localeCompare(b.label, getLanguage(), { ignorePunctuation: true })),
      preferred: _.get(preferred, 'role.name') ? toContext(preferred.role.name, preferred.organization.name, preferred.collabspace.name) : undefined
    };
  };

  /**
   * 로그인 사용자에게 할당된 SecurityContext 목록과 사용자 기본값. (pno/person 의 collabspaces, preferredcredentials)
   * @returns {Promise<{list: SecurityContextItem[], preferred: (string|undefined)}>}
   */
  const getSecurityContexts = () => {
    const platformId = getPlatformId();
    return once(`person:${platformId}`, async () => toContexts(await send(appendQuery(`${await getSpaceUrl()}${PERSON_PATH}`, {
      current: true,
      select: ['preferredcredentials', 'collabspaces'],
      tenant: platformId
    }), { headers: { 'Accept-Language': getLanguage() } })));
  };

  /**
   * 요청에 쓸 SecurityContext. 위젯 값(SC, xPref_CREDENTIAL, pad_security_ctx, securityContext), 사용자 기본값, 목록의 첫 번째 순서로
   * 찾고, 할당된 목록에 있는 값만 쓴다.
   * @returns {Promise<string>} 'ctx::역할.조직.협업공간'
   * @throws {Error} 할당된 SecurityContext 가 하나도 없는 경우
   */
  const getSecurityContext = async () => {
    const { list, preferred } = await getSecurityContexts();
    const values = _.map(list, 'value');
    const saved = _.map(_.compact(_.map(securityContextPrefs, (name) => widget.getValue(name))), withPrefix);
    const chosen = _.find([...saved, preferred, _.head(values)], (value) => _.includes(values, value));
    if (!chosen) {
      throw new Error('사용할 수 있는 SecurityContext 가 없습니다.');
    }
    return chosen;
  };

  /**
   * 위젯 설정 창에 SecurityContext 를 고르는 목록 항목을 넣고, 지금 쓰는 값을 그 항목에 저장한다.
   * 넣은 뒤에는 사용자가 이 항목에서 고른 값이 다른 위젯 값보다 먼저 쓰인다.
   * @param {string} [name='securityContext'] 설정 항목 이름
   * @param {string} [label='Credentials'] 설정 창에 보일 이름
   * @returns {Promise<string>} 지금 쓰는 SecurityContext
   */
  const addSecurityContextPreference = async (name = 'securityContext', label = 'Credentials') => {
    _.pull(securityContextPrefs, name).unshift(name);
    const [{ list }, chosen] = await Promise.all([getSecurityContexts(), getSecurityContext()]);
    widget.addPreference({ name, type: 'list', label, options: list, defaultValue: chosen });
    if (widget.getValue(name) !== chosen) {
      widget.setValue(name, chosen);
    }
    return chosen;
  };

  /**
   * 플랫폼 id, 3DSpace 주소, SecurityContext 를 한 번에 얻는다. (OOTB 컴포넌트에 넘길 때)
   * @returns {Promise<{platformId: (string|undefined), spaceUrl: string, securityContext: string}>}
   */
  const getContext = async () => {
    const [spaceUrl, securityContext] = await Promise.all([getSpaceUrl(), getSecurityContext()]);
    return { platformId: getPlatformId(), spaceUrl, securityContext };
  };

  const csrfKey = () => `csrf:${getPlatformId()}`;

  /**
   * 3DSpace 쓰기 요청에 넣는 CSRF 토큰(헤더 ENO_CSRF_TOKEN 의 값).
   * @returns {Promise<string>}
   */
  const getCsrfToken = () => once(csrfKey(), async () => {
    const token = _.get(await send(`${await getSpaceUrl()}${CSRF_PATH}`), 'csrf.value');
    if (!token) {
      throw new Error('CSRF 토큰을 받지 못했습니다.');
    }
    return token;
  });

  const toHeaderValue = (text) => (/[^\x00-\xff]/.test(text) ? encodeURIComponent(text) : text);

  /**
   * 서버를 부른다. path 가 '/resources/...' 같은 상대 경로면 3DSpace 주소를 앞에 붙이고 SecurityContext 헤더와
   * (쓰기 요청이면) CSRF 토큰을 자동으로 넣는다. 'https://...' 로 시작하는 전체 주소는 그대로 부르고 자동으로 넣지 않는다.
   * 응답이 { success: false } 면 HTTP 200 이어도 실패로 처리한다.
   * @param {string} path
   * @param {RequestOptions} [options]
   * @returns {Promise<*>} 응답 본문. 기본은 JSON 을 해석한 값
   * @throws {RequestError}
   */
  const request = async (path, { method = 'GET', query, body, headers, securityContext, csrf, tenant, ...rest } = {}) => {
    const verb = _.toUpper(method);
    const toSpace = !/^(https?:)?\/\//.test(path);
    const useCsrf = _.isNil(csrf) ? toSpace && _.includes(WRITE_METHODS, verb) : csrf;
    const tokenKey = csrfKey();
    const [spaceUrl, context, token] = await Promise.all([
      toSpace ? getSpaceUrl() : '',
      _.isNil(securityContext) && toSpace ? getSecurityContext() : securityContext,
      useCsrf === true ? getCsrfToken() : useCsrf
    ]);
    const isJson = _.isPlainObject(body) || _.isArray(body);
    const url = appendQuery(`${spaceUrl}${toSpace && !_.startsWith(path, '/') ? '/' : ''}${path}`, _.assign({}, query, tenant && { tenant: tenant === true ? getPlatformId() : tenant }));
    try {
      const data = await send(url, _.assign({}, rest, {
        method: verb,
        data: isJson ? JSON.stringify(body) : body,
        headers: _.assign(_.pickBy({
          'Accept-Language': getLanguage(),
          'Content-Type': isJson && 'application/json',
          SecurityContext: context && toHeaderValue(withPrefix(context)),
          ENO_CSRF_TOKEN: token
        }), headers)
      }));
      if (toSpace && _.get(data, 'csrf.value')) {
        cache.set(tokenKey, Promise.resolve(data.csrf.value));
      }
      return data;
    } catch (error) {
      if (useCsrf === true) {
        cache.delete(tokenKey);
      }
      throw error;
    }
  };

  /**
   * GET 으로 부른다.
   * @param {string} path
   * @param {Object} [query] 주소 뒤에 붙일 값
   * @param {RequestOptions} [options]
   * @returns {Promise<*>}
   */
  const get = (path, query, options) => request(path, _.assign({}, options, { method: 'GET', query }));

  const withBody = (method) => (path, body, options) => request(path, _.assign({}, options, { method, body }));

  /**
   * POST 로 부른다.
   * @function
   * @param {string} path
   * @param {*} [body] 객체와 배열은 JSON 으로 보낸다
   * @param {RequestOptions} [options]
   * @returns {Promise<*>}
   */
  const post = withBody('POST');

  /**
   * PUT 으로 부른다. 인자는 post 와 같다.
   * @function
   */
  const put = withBody('PUT');

  /**
   * PATCH 로 부른다. 인자는 post 와 같다.
   * @function
   */
  const patch = withBody('PATCH');

  /**
   * DELETE 로 부른다. 인자는 post 와 같다.
   * @function
   */
  const del = withBody('DELETE');

  const loadNotifications = () => once('notifications', () => new Promise((resolve, reject) => {
    require(['DS/Notifications/NotificationsManagerUXMessages', 'DS/Notifications/NotificationsManagerViewOnScreen'], (UXMessages, ViewOnScreen) => {
      ViewOnScreen.setNotificationManager(UXMessages);
      resolve(UXMessages);
    }, reject);
  }));

  /**
   * 화면 오른쪽 위에 알림을 띄운다. Error 를 넘기면 그 message 를 'error' 로 띄우므로 .catch(WidgetUtils.notify) 로 쓸 수 있다.
   * 글자는 HTML 로 해석하지 않는다. 알림 모듈(DS/Notifications)은 처음 부를 때 불러온다.
   * @param {string|Error} message
   * @param {string} [level] 'info', 'success', 'warning', 'error'. 없으면 Error 는 'error', 나머지는 'info'
   * @param {Object} [options] addNotif 에 더 넘길 값 (title, sticky ...)
   * @returns {Promise<number>} 알림 번호
   */
  const notify = async (message, level, options) => {
    const UXMessages = await loadNotifications();
    const isError = _.isError(message);
    return UXMessages.addNotif(_.assign({
      level: level || (isError ? 'error' : 'info'),
      message: isError ? message.message : String(message),
      allowUnsafeHTML: false
    }, options));
  };

  const watchers = new Map();

  const flushPrefChanges = _.debounce(() => watchers.forEach((watcher, name) => {
    const value = widget.getValue(name);
    if (!_.isEqual(value, watcher.value)) {
      const oldValue = watcher.value;
      watcher.value = _.cloneDeep(value);
      _.forEach([...watcher.fns], (fn) => fn(value, oldValue));
    }
  }), 0);

  const watchWidget = _.once(() => widget.addEvents({
    endEdit: flushPrefChanges,
    onUpdateValue: () => {
      if (!widget.isEdit) {
        flushPrefChanges();
      }
    }
  }));

  /**
   * 위젯 값이 실제로 바뀌었을 때만 fn(새 값, 옛 값) 을 부른다. 설정 창에서 바꾼 값은 창을 닫을 때 한 번,
   * 코드에서 widget.setValue 로 바꾼 값은 그 직후에 한 번 알린다.
   * @param {string} name 위젯 값 이름
   * @param {function(*, *)} fn
   * @returns {function()} 해제 함수
   */
  const onPrefChange = (name, fn) => {
    watchWidget();
    if (!watchers.has(name)) {
      watchers.set(name, { value: _.cloneDeep(widget.getValue(name)), fns: new Set() });
    }
    const { fns } = watchers.get(name);
    fns.add(fn);
    return () => fns.delete(fn);
  };

  /**
   * JSON 문자열로 저장된 위젯 값을 객체로 읽는다. (X3DContentId, 화면 상태 ...)
   * @param {string} name
   * @param {*} [defaultValue] 값이 없거나 JSON 이 아니면 돌려줄 값
   * @returns {*}
   */
  const getJson = (name, defaultValue) => {
    const value = widget.getValue(name);
    if (!_.isString(value)) {
      return _.defaultTo(value, defaultValue);
    }
    try {
      return _.defaultTo(JSON.parse(value), defaultValue);
    } catch (error) {
      return defaultValue;
    }
  };

  /**
   * 객체를 JSON 문자열로 바꿔 위젯 값에 저장한다. null, undefined 를 넘기면 저장된 값을 지운다.
   * @param {string} name
   * @param {*} value
   */
  const setJson = (name, value) => {
    widget.setValue(name, _.isNil(value) ? undefined : JSON.stringify(value));
  };

  return {
    getUrlParam,
    getPlatformId,
    getLanguage,
    getServiceUrl,
    getSpaceUrl,
    getSecurityContexts,
    getSecurityContext,
    addSecurityContextPreference,
    getContext,
    getCsrfToken,
    request,
    get,
    post,
    put,
    patch,
    del,
    toError,
    notify,
    onPrefChange,
    getJson,
    setJson
  };
});
