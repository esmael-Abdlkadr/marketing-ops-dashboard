import type { Metadata } from 'next';
import { NewTask } from '@/components/new-task';
import { Block, Empty, Page } from '@/components/page';
import { TaskList } from '@/components/task-list';
import { pageSnapshot } from '@/lib/page';

export const metadata: Metadata = { title: 'Tasks' };

export default async function TasksPage() {
  const { clients, tasks } = await pageSnapshot();
  return (
    <Page title="Tasks for the AI.">
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Block title="New task" note="Uses 1 post credit">
          {clients.length > 0 ? <NewTask clients={clients} /> : <Empty>Connect a client first.</Empty>}
        </Block>
        <Block title="All tasks" note={tasks.length}>
          <TaskList tasks={tasks} />
        </Block>
      </div>
    </Page>
  );
}
