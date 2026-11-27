const express = require("express");
const store = require("./store");

function createApp() {
  const app = express();
  app.use(express.json());

  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.get("/tasks", (req, res) => {
    res.status(200).json(store.list());
  });

  app.post("/tasks", (req, res) => {
    const { title } = req.body || {};
    if (typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "title é obrigatório e deve ser texto" });
    }
    const task = store.create({ title });
    res.status(201).json(task);
  });

  app.get("/tasks/:id", (req, res) => {
    const task = store.get(Number(req.params.id));
    if (!task) return res.status(404).json({ error: "tarefa não encontrada" });
    res.status(200).json(task);
  });

  app.put("/tasks/:id", (req, res) => {
    const id = Number(req.params.id);
    const existing = store.get(id);
    if (!existing) return res.status(404).json({ error: "tarefa não encontrada" });
    const { title, done } = req.body || {};
    if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
      return res.status(400).json({ error: "title deve ser texto não vazio" });
    }
    if (done !== undefined && typeof done !== "boolean") {
      return res.status(400).json({ error: "done deve ser booleano" });
    }
    const task = store.update(id, { title, done });
    res.status(200).json(task);
  });

  app.delete("/tasks/:id", (req, res) => {
    const removed = store.remove(Number(req.params.id));
    if (!removed) return res.status(404).json({ error: "tarefa não encontrada" });
    res.status(204).send();
  });

  app.use((req, res) => {
    res.status(404).json({ error: "rota não encontrada" });
  });

  return app;
}

module.exports = createApp;
