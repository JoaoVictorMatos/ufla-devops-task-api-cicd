let tasks = [];
let nextId = 1;

function reset() {
  tasks = [];
  nextId = 1;
}

function list() {
  return tasks;
}

function get(id) {
  return tasks.find((task) => task.id === id);
}

function create({ title, done = false }) {
  const task = { id: nextId++, title, done };
  tasks.push(task);
  return task;
}

function update(id, changes) {
  const task = get(id);
  if (!task) return null;
  if (typeof changes.title === "string") task.title = changes.title;
  if (typeof changes.done === "boolean") task.done = changes.done;
  return task;
}

function remove(id) {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}

module.exports = { reset, list, get, create, update, remove };
