import type { Metadata } from 'next';
import { Card, Empty, PageTitle } from '@/components/card';
import { NewTask } from '@/components/new-task';
import { TaskList } from '@/components/task-list';
import { WatchTasks } from '@/components/watch-tasks';
import { pageSnapshot } from '@/lib/page';

export const metadata: Metadata = { title: 'Tasks' };

export default async function TasksPage() {
  const { clients, tasks } = await pageSnapshot();
  const running = tasks.some(({ status }) => status === 'queued' || status === 'in_progress');
  return (
    <>
      <PageTitle title="Tasks" />
      <div className="space-y-5">
        <Card title="New task" note="Uses 1 post credit" flush={clients.length === 0}>
          {clients.length > 0 ? <NewTask clients={clients} /> : <Empty>Connect a client first.</Empty>}
        </Card>
        <Card title="All tasks" note={tasks.length} flush>
          <TaskList tasks={tasks} />
        </Card>
      </div>
      <WatchTasks running={running} />
    </>
  );
}
