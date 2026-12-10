export default defineEventHandler((event) => {
  return useRepository().getStats(getUserId(event))
})
