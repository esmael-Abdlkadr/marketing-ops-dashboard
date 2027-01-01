import { ButtonLink } from '@/components/button';
import { Film } from '@/components/home/film';
import { LiveDraft } from '@/components/home/live-draft';
import { LiveMap } from '@/components/home/live-map';
import { LiveQuestion } from '@/components/home/live-question';
import { OpenDemo, OwnerSignIn } from '@/components/login-form';
import { WIDE } from '@/components/page';
import { CODE, SiteHeader } from '@/components/site-header';
import { storyHistory } from '@/lib/demo-story';
import { mapSvg } from '@/lib/map-picture';
import { inDays } from '@/lib/brief';
import { forecast } from '@/lib/timeline';
import { cn } from '@/lib/utils';

const HONEST = [
  'All clients in the demo are made up. Your demo is private and deleted after 2 days.',
  'Nothing is ever sent from here. The AI writes, you copy.',
  'The forecast is simple counting: what you used in the last 14 days, and how long something waits.',
  'Posts from the past are shown with the numbers they have today.',
  'The n8n connection was tested with a real n8n server. The GoHighLevel addresses were only tested with test calls.',
];

export default function Home() {
  const history = storyHistory(new Date());
  const coming = forecast(history).slice(0, 6);
  const game = `url("data:image/svg+xml,${encodeURIComponent(mapSvg([968, 1028, 1004], { width: 1600, height: 620 }))}")`;

  return (
    <>
      <SiteHeader />
      <main>
        <section className="lg:grid lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(24rem,2fr)_3fr] 2xl:grid-cols-[minmax(36rem,2fr)_3fr]">
          <div className="flex flex-col justify-center bg-paper px-5 py-12 sm:px-10 lg:py-10 2xl:px-16">
            <h1 className="text-[clamp(2.75rem,1.6rem+3.9vw,8.5rem)] leading-[0.98] font-bold tracking-[-0.035em]">
              See the storm before your client does.
            </h1>
            <p className="mt-6 max-w-[34ch] text-[clamp(1.25rem,1rem+0.75vw,2.25rem)] leading-snug text-soft">
              A weather map for marketing agencies. Every client is an area. Trouble is low pressure, and you see it days
              ahead.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <OpenDemo />
              <ButtonLink href="/play" look="plain" size="large">
                Play the game
              </ButtonLink>
            </div>
            {process.env.OWNER_PASSWORD && <OwnerSignIn />}
          </div>
          <LiveMap history={history} />
        </section>

        <section id="video" className={cn(WIDE, 'grid items-center gap-x-20 gap-y-10 py-20 sm:py-28 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]')}>
          <div>
            <h2 className="text-4xl font-bold sm:text-5xl">You run an agency. One client is in trouble.</h2>
            <p className="mt-5 max-w-[46ch] text-xl leading-relaxed text-soft">
              Watch how the map shows it, and how you fix it. Every part, step by step, with a voice and text on the screen.
            </p>
          </div>
          <Film />
        </section>

        <section className={cn(WIDE, 'grid items-center gap-10 py-20 sm:py-28 lg:grid-cols-[2fr_3fr] lg:gap-20')}>
          <div>
            <h2 className="text-4xl font-bold sm:text-5xl">It counts ahead.</h2>
            <p className="mt-5 max-w-[46ch] text-xl leading-relaxed text-soft">
              When will the video credits run out? Which deal goes quiet on Friday? The map looks 7 days ahead, with your
              own numbers and no guessing.
            </p>
          </div>
          <ol className="divide-y border-y">
            {coming.map((alert) => (
              <li key={`${alert.id}:${alert.level}`} className="grid gap-x-6 py-4 sm:grid-cols-[8rem_1fr_auto] sm:items-baseline">
                <span className="font-semibold first-letter:uppercase">{inDays(alert.days)}</span>
                <span className="text-xl font-semibold">{alert.title}</span>
                <span className="text-soft">{alert.client}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-[#c7e9e9]">
          <div className={cn(WIDE, 'grid items-center gap-10 py-20 sm:py-28 lg:grid-cols-[3fr_2fr] lg:gap-20')}>
            <LiveDraft />
            <div>
              <h2 className="text-4xl font-bold sm:text-5xl">It writes. You decide.</h2>
              <p className="mt-5 max-w-[46ch] text-xl leading-relaxed">
                Press one button on any problem and the AI writes the answer. If it does not know something, it leaves a
                blank. The AI wrote this one in our demo. We only cut the greeting.
              </p>
            </div>
          </div>
        </section>

        <section className={cn(WIDE, 'grid items-center gap-10 py-20 sm:py-28 lg:grid-cols-[2fr_3fr] lg:gap-20')}>
          <div>
            <h2 className="text-4xl font-bold sm:text-5xl">Ask in your own words.</h2>
            <p className="mt-5 max-w-[46ch] text-xl leading-relaxed text-soft">
              The AI only chooses what to count. Code does the counting. So it cannot make up a number, and you can change
              every part of the question.
            </p>
          </div>
          <LiveQuestion history={history} />
        </section>

        <section className="bg-cover bg-center" style={{ backgroundImage: game }}>
          <div className={cn(WIDE, 'py-20 sm:py-28')}>
            <div className="max-w-xl rounded-3xl bg-paper p-7 sm:p-10">
              <h2 className="text-4xl font-bold sm:text-5xl">Can you survive the week?</h2>
              <p className="mt-5 text-xl leading-relaxed text-soft">
                Three clients, seven days, five hours a day. Play against two robots: one fixes the worst problem first, one
                looks ahead.
              </p>
              <ButtonLink href="/play" size="large" className="mt-8">
                Play today’s game
              </ButtonLink>
            </div>
          </div>
        </section>

        <section className={cn(WIDE, 'grid gap-10 py-20 sm:py-28 lg:grid-cols-[2fr_3fr] lg:gap-20')}>
          <h2 className="text-4xl font-bold sm:text-5xl">What is real here.</h2>
          <ul className="max-w-[70ch] space-y-4 text-xl leading-relaxed">
            {HONEST.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      </main>
      <footer className="bg-ink text-paper">
        <div className={cn(WIDE, 'flex flex-wrap items-center justify-between gap-6 py-12')}>
          <p className="text-3xl font-bold tracking-[-0.02em]">What is the weather at your agency?</p>
          <a href={CODE} className="rounded font-medium underline decoration-paper/40 decoration-2 underline-offset-4 hover:decoration-paper focus-visible:outline-white">
            Read the code
          </a>
        </div>
      </footer>
    </>
  );
}
