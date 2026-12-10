export default defineEventHandler((event) => {
  return useRepository().getRandomNote(getUserId(event))
})
