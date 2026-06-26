import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { staticPlugin } from "@elysiajs/static";
import { taskRoutes } from "./routes/tasks";
import { commentRoutes } from "./routes/comments";
import { metaRoutes } from "./routes/meta";
import { join } from "path";

const app = new Elysia()
  .use(cors())
  .use(taskRoutes)
  .use(commentRoutes)
  .use(metaRoutes)
  .use(staticPlugin({
    assets: join(import.meta.dir, "../../dist/client"),
    prefix: "/assets"
  }))
  // Serve the main HTML for any non-API route (SPA fallback)
  .get("/", () => {
    return new Response(Bun.file(join(import.meta.dir, "../../dist/client/index.html")));
  })
  .get("/*", ({ path }) => {
    if (path.startsWith("/api")) return;
    const filePath = join(import.meta.dir, "../../dist/client", path);
    const file = Bun.file(filePath);
    // If file exists serve it, otherwise serve index.html (SPA)
    return file.exists().then(exists => {
      if (exists) return new Response(file);
      return new Response(Bun.file(join(import.meta.dir, "../../dist/client/index.html")));
    });
  })
  .listen(3000);

console.log(`🚀 Task Management rodando em http://localhost:${app.server?.port}`);
