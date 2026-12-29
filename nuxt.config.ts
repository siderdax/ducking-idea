// Notes and chat answers are markdown that the agent may write from untrusted web pages. An image
// address there could carry note contents away, so the browser only loads media from these places.
const contentSecurityPolicy = [
  "img-src 'self' data: blob: https://avatars.githubusercontent.com https://*.googleusercontent.com",
  "media-src 'self' blob:"
].join('; ')

export default defineNuxtConfig({
  compatibilityDate: '2026-12-11',
  devtools: { enabled: false },
  modules: ['@nuxt/ui', 'nuxt-auth-utils', '@nuxtjs/i18n'],
  css: ['~/assets/css/main.css'],
  colorMode: {
    preference: 'system',
    fallback: 'light'
  },
  i18n: {
    locales: [
      { code: 'ko', name: '한국어', file: 'ko.json' },
      { code: 'en', name: 'English', file: 'en.json' }
    ],
    defaultLocale: 'ko',
    strategy: 'no_prefix',
    langDir: 'locales',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'ducking_idea_locale',
      redirectOn: 'root',
      alwaysRedirect: false,
      fallbackLocale: 'ko'
    }
  },
  runtimeConfig: {
    session: {
      maxAge: 60 * 60 * 24 * 30 // 30 days
    },
    databasePath: process.env.DATABASE_PATH || './data/idea-note.db',
    agentUrl: process.env.AGENT_URL || 'http://localhost:2024',
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    openaiBaseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    ocrModel: process.env.OCR_MODEL || 'gpt-4.1-mini',
    youtubeOembedUrl: process.env.YOUTUBE_OEMBED_URL || 'https://www.youtube.com/oembed',
    authTestMode: process.env.AUTH_TEST_MODE === '1',
    oauth: {
      github: {
        clientId: '',
        clientSecret: ''
      },
      google: {
        clientId: '',
        clientSecret: ''
      }
    },
    public: {
      appName: 'Ducking Idea'
    }
  },
  routeRules: {
    '/**': { headers: { 'Content-Security-Policy': contentSecurityPolicy } }
  },
  app: {
    head: {
      title: 'Ducking Idea',
      meta: [
        {
          name: 'description',
          content: '떠오른 아이디어를 빠르게 저장하고, 에이전트와 함께 제품으로 어셈블하는 개인용 아이디어 노트.'
        },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/brand/app-icon-dark.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/brand/app-icon-dark.png' }
      ]
    }
  }
})
