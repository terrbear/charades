export async function GET() {
  return new Response('WebSocket server is running separately on port 8080', {
    status: 200,
  });
}
