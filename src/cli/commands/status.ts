import { getTask, listTasks } from "../../store/db.js";

export function statusCommand(taskId?: string): void {
  if (taskId) {
    const t = getTask(taskId);
    if (!t) {
      console.error(`未找到 task: ${taskId}`);
      process.exitCode = 1;
      return;
    }
    console.log(JSON.stringify(t, null, 2));
    return;
  }

  const rows = listTasks(30);
  if (rows.length === 0) {
    console.log("(无任务)");
    return;
  }
  for (const t of rows) {
    console.log(
      `${t.id.slice(0, 8)}\t${t.status}\t${t.project_id ?? "-"}\t${t.mr_url ?? "-"}\t${t.created_at}`,
    );
  }
}
