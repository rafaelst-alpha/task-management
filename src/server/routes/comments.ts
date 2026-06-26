import { Elysia, t } from "elysia";
import db from "../database";

export const commentRoutes = new Elysia({ prefix: "/api/comments" })
  // Add comment to a task
  .post("/", ({ body }) => {
    const result = db.query(`
      INSERT INTO comments (task_id, content, author) VALUES (?, ?, ?)
    `).run(body.task_id, body.content, body.author || "Usuário");

    const comment = db.query("SELECT * FROM comments WHERE id = ?").get(result.lastInsertRowid);
    return comment;
  }, {
    body: t.Object({
      task_id: t.Number(),
      content: t.String({ minLength: 1 }),
      author: t.Optional(t.String())
    })
  })

  // Delete comment
  .delete("/:id", ({ params }) => {
    db.query("DELETE FROM comments WHERE id = ?").run(params.id);
    return { success: true };
  }, {
    params: t.Object({ id: t.Numeric() })
  });
