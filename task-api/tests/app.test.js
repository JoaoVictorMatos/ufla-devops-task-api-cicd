const request = require("supertest");
const createApp = require("../src/app");
const store = require("../src/store");

describe("task-api", () => {
  let app;

  beforeEach(() => {
    store.reset();
    app = createApp();
  });

  test("GET /health responde 200 com status ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  test("GET /tasks inicia vazio", async () => {
    const res = await request(app).get("/tasks");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("POST /tasks cria uma tarefa", async () => {
    const res = await request(app).post("/tasks").send({ title: "Estudar DevOps" });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: "Estudar DevOps", done: false });
    expect(res.body.id).toBeDefined();
  });

  test("POST /tasks sem title retorna 400", async () => {
    const res = await request(app).post("/tasks").send({});
    expect(res.status).toBe(400);
  });

  test("GET /tasks/:id retorna a tarefa criada", async () => {
    const created = await request(app).post("/tasks").send({ title: "Ler sobre Kubernetes" });
    const res = await request(app).get(`/tasks/${created.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Ler sobre Kubernetes");
  });

  test("GET /tasks/:id inexistente retorna 404", async () => {
    const res = await request(app).get("/tasks/999");
    expect(res.status).toBe(404);
  });

  test("PUT /tasks/:id atualiza título e status", async () => {
    const created = await request(app).post("/tasks").send({ title: "Configurar Nomad" });
    const res = await request(app)
      .put(`/tasks/${created.body.id}`)
      .send({ done: true });
    expect(res.status).toBe(200);
    expect(res.body.done).toBe(true);
    expect(res.body.title).toBe("Configurar Nomad");
  });

  test("PUT /tasks/:id inexistente retorna 404", async () => {
    const res = await request(app).put("/tasks/999").send({ done: true });
    expect(res.status).toBe(404);
  });

  test("DELETE /tasks/:id remove a tarefa", async () => {
    const created = await request(app).post("/tasks").send({ title: "Apagar depois" });
    const del = await request(app).delete(`/tasks/${created.body.id}`);
    expect(del.status).toBe(204);

    const getAfter = await request(app).get(`/tasks/${created.body.id}`);
    expect(getAfter.status).toBe(404);
  });

  test("DELETE /tasks/:id inexistente retorna 404", async () => {
    const res = await request(app).delete("/tasks/999");
    expect(res.status).toBe(404);
  });

  test("rota desconhecida retorna 404", async () => {
    const res = await request(app).get("/rota-que-nao-existe");
    expect(res.status).toBe(404);
  });
});
