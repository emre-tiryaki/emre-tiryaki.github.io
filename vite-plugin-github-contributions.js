/**
 * GitHub katkı takvimi — build sırasında (ve dev sunucusunda) GraphQL'den çekilir,
 * /json/github-contributions.json olarak sunulur. Token yalnızca Node tarafında
 * kalır; VITE_ öneki olmadığı için istemci bundle'ına hiç girmez (#38).
 * Token yoksa ya da istek başarısızsa dosya üretilmez; bileşen fallback gösterir.
 */
const FILE = 'json/github-contributions.json';

const GQL = `
query($username: String!) {
  user(login: $username) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          firstDay
          contributionDays { date contributionCount weekday }
        }
      }
    }
  }
}`;

async function fetchContributions(token, username) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: GQL, variables: { username } }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0]?.message);
  const cal = json.data.user.contributionsCollection.contributionCalendar;
  return JSON.stringify({ weeks: cal.weeks, total: cal.totalContributions });
}

export function githubContributions({ token, username }) {
  let pending = null; // dev'de tek istek
  const load = () => {
    if (!token) return Promise.resolve(null);
    pending ??= fetchContributions(token, username).catch((e) => {
      console.warn(`[github-contributions] alınamadı: ${e.message}`);
      return null;
    });
    return pending;
  };

  return {
    name: 'github-contributions',
    async generateBundle() {
      const source = await load();
      if (source) this.emitFile({ type: 'asset', fileName: FILE, source });
    },
    configureServer(server) {
      server.middlewares.use(`/${FILE}`, async (_req, res) => {
        const source = await load();
        res.statusCode = source ? 200 : 404;
        res.setHeader('Content-Type', 'application/json');
        res.end(source ?? '{}');
      });
    },
  };
}
