export default defineEventHandler((event) => {
  return useRepository().listAssemblies(getUserId(event))
})
