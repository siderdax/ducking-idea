export default defineOAuthGitHubEventHandler({
  config: {
    emailRequired: true
  },
  async onSuccess(event, { user }) {
    const dbUser = useRepository().upsertUser({
      provider: 'github',
      providerId: String(user.id),
      email: user.email ?? '',
      name: user.name ?? user.login ?? '',
      avatar: user.avatar_url ?? ''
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
    console.error('GitHub OAuth error:', error)
    return sendRedirect(event, '/login?error=github')
  }
})
