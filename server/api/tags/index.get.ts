export default defineEventHandler((event) => {
  return useRepository().listTags(getUserId(event))
})
