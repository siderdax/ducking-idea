export default defineOAuthGoogleEventHandler({
  config: {
    scope: ['openid', 'email', 'profile']
  },
  async onSuccess(event, { user }) {
    const dbUser = useRepository().upsertUser({
      provider: 'google',
      providerId: String(user.sub),
      email: user.email ?? '',
      name: user.name ?? '',
      avatar: user.picture ?? ''
    })

    await setUserSession(event, {
      user: {
        id: dbUser.id,
        provider: dbUser.provider,
        email: dbUser.email,
        name: dbUser.name,
        avatar: dbUser.avatar
      }
    })

    return sendRedirect(event, '/')
  },
  onError(event, error) {
    console.error('Google OAuth error:', error)
    return sendRedirect(event, '/login?error=google')
  }
})
