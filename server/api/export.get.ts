export default defineEventHandler((event) => {
  setHeader(event, 'content-disposition', 'attachment; filename="ducking-idea-export.json"')
  return useRepository().exportData(getUserId(event))
})
