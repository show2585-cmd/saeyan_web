// 관리자 페이지 '통계' 탭이 부르는 함수. GA4 숫자를 읽어서 줌 (관리자로 로그인한 사람만).
// 비밀 키는 없음: Vercel이 요청마다 주는 신분증(OIDC)을 Google에서 잠깐 쓰는 읽기 전용 토큰으로 바꿔 씀.
// 허용된 곳은 Vercel heysaeyan 프로젝트의 운영 환경뿐이라, 미리보기 배포와 내 컴퓨터에서는 안 됨.
const headers = { 'Cache-Control': 'private, no-store' }
const fail = (status, error) => Response.json({ error }, { status, headers })

const EVENTS = ['view_work', 'inquiry_copy', 'click_discord', 'click_x', 'click_platform', 'click_booth', 'assistant_open', 'assistant_ask']

async function post(url, body, token) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw Object.assign(new Error(`${new URL(url).hostname} HTTP ${res.status}`), { status: res.status })
  return res.json()
}

async function isAdmin(request) {
  const { VITE_SUPABASE_URL: base, VITE_SUPABASE_PUBLISHABLE_KEY: apikey } = process.env
  const res = await fetch(`${base}/rest/v1/rpc/is_admin`, {
    method: 'POST',
    headers: { apikey, Authorization: request.headers.get('authorization'), 'Content-Type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(8000),
  })
  return res.ok && (await res.json()) === true
}

async function googleToken(oidc) {
  const { GCP_WIF_PROVIDER: provider, GCP_SERVICE_ACCOUNT_EMAIL: email } = process.env
  const sts = await post('https://sts.googleapis.com/v1/token', {
    grantType: 'urn:ietf:params:oauth:grant-type:token-exchange',
    audience: `//iam.googleapis.com/${provider}`,
    scope: 'https://www.googleapis.com/auth/cloud-platform',
    requestedTokenType: 'urn:ietf:params:oauth:token-type:access_token',
    subjectTokenType: 'urn:ietf:params:oauth:token-type:jwt',
    subjectToken: oidc,
  })
  const account = await post(
    `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${email}:generateAccessToken`,
    { scope: ['https://www.googleapis.com/auth/analytics.readonly'] },
    sts.access_token,
  )
  return account.accessToken
}

/** [{ name, values: [숫자…] }] */
const rows = (report) =>
  (report.rows ?? []).map((r) => ({ name: r.dimensionValues?.[0]?.value ?? '', values: r.metricValues.map((m) => Number(m.value)) }))

/** GA4는 방문이 없는 날을 빼고 주므로 0으로 채움 */
function fillDays(report, days) {
  const found = new Map(rows(report).map((r) => [r.name, r.values]))
  const today = new Date().toLocaleDateString('en-CA', { timeZone: report.metadata?.timeZone || 'Asia/Seoul' })
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.parse(today) - (days - 1 - i) * 86400000).toISOString().slice(0, 10)
    const [users = 0, views = 0] = found.get(date.replaceAll('-', '')) ?? []
    return { date, users, views }
  })
}

export async function GET(request) {
  if (!request.headers.get('authorization')) return fail(401, 'login')
  try {
    if (!(await isAdmin(request))) return fail(403, 'not_admin')
  } catch {
    return fail(502, 'login_check')
  }

  const oidc = request.headers.get('x-vercel-oidc-token')
  const property = process.env.GA4_PROPERTY_ID
  if (!oidc || !property || !process.env.GCP_WIF_PROVIDER || !process.env.GCP_SERVICE_ACCOUNT_EMAIL) return fail(500, 'not_configured')

  const asked = Number(new URL(request.url).searchParams.get('days'))
  const days = [7, 28, 90].includes(asked) ? asked : 28
  try {
    const token = await googleToken(oidc)
    const api = `https://analyticsdata.googleapis.com/v1beta/properties/${property}`
    const report = (dimension, metrics, extra) =>
      post(
        `${api}:runReport`,
        {
          dateRanges: [{ startDate: `${days - 1}daysAgo`, endDate: 'today' }],
          ...(dimension && { dimensions: [{ name: dimension }] }),
          metrics: metrics.map((name) => ({ name })),
          ...extra,
        },
        token,
      )
    /** 이벤트 하나를 맞춤 항목으로 나눠 봄. 값이 안 붙은 기록은 뺌. 이것만 실패하면 그 표만 비움 */
    const split = (event, param, metric) =>
      report(`customEvent:${param}`, [metric], {
        dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { value: event } } },
        orderBys: [{ metric: { metricName: metric }, desc: true }],
        limit: 11,
      })
        .then((r) => rows(r).filter((x) => x.name && x.name !== '(not set)').slice(0, 10).map((x) => ({ name: x.name, value: x.values[0] })))
        .catch((e) => {
          console.error('stats', param, e.message)
          return null
        })

    const [daily, totals, events, sources, steps, works, platforms, live] = await Promise.all([
      report('date', ['activeUsers', 'screenPageViews'], { limit: 100 }),
      report(null, ['activeUsers', 'sessions', 'screenPageViews']),
      report('eventName', ['eventCount', 'totalUsers'], {
        dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: EVENTS } } },
      }),
      split('visit_source', 'visit_from', 'eventCount'),
      split('inquiry_step', 'step_name', 'totalUsers'),
      split('view_work', 'work_title', 'eventCount'),
      split('click_platform', 'platform', 'eventCount'),
      post(`${api}:runRealtimeReport`, { metrics: [{ name: 'activeUsers' }] }, token).catch(() => null),
    ])
    const [users = 0, sessions = 0, views = 0] = rows(totals)[0]?.values ?? []
    return Response.json(
      {
        days,
        users,
        sessions,
        views,
        live: live && (rows(live)[0]?.values[0] ?? 0),
        daily: fillDays(daily, days),
        events: Object.fromEntries(rows(events).map((r) => [r.name, { count: r.values[0], users: r.values[1] }])),
        sources,
        steps,
        works,
        platforms,
      },
      { headers },
    )
  } catch (e) {
    console.error('stats', e.message)
    return fail(502, e.message?.startsWith('analyticsdata') && e.status === 403 ? 'ga_permission' : 'google')
  }
}
