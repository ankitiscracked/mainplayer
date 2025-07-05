export default defineEventHandler(async (event) => {
  setHeader(event, "content-type", "text/event-stream");
  setHeader(event, "cache-control", "no-cache");
  setHeader(event, "connection", "keep-alive");
  setHeader(event, "access-control-allow-origin", "*");
  setHeader(event, "access-control-allow-headers", "Cache-Control");

  const query = getQuery(event);
  const storyGenerationId = query.storyGenerationId as string;

  if (!storyGenerationId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Story ID is required",
    });
  }

  const stream = createEventStream(event);
  const storage = useStorage("memory");

  // Store the stream reference in Nitro storage
  await storage.setItem(`stream:${storyGenerationId}`, {
    stream,
    createdAt: new Date().toISOString(),
  });

  stream.onClosed(async () => {
    await storage.removeItem(`stream:${storyGenerationId}`);
  });

  return stream.send();
});
