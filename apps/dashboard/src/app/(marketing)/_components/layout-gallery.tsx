// Mini-previews for each of the 7 production layouts. Visual-only — no real data.
// Mirrors `apps/dashboard/src/lib/layouts.ts`, which is the canonical list.

type BarProps = { w?: string; tone?: 'muted' | 'dark' | 'border'; h?: number };
function Bar({ w = '60%', tone = 'border', h = 6 }: BarProps) {
  const bg = tone === 'dark' ? 'bg-foreground' : 'bg-border';
  return <div className={`rounded-sm ${bg}`} style={{ width: w, height: h }} />;
}

function Tag({ t, bg, c }: { t: string; bg: string; c: string }) {
  return (
    <span
      className="rounded-sm px-1 py-px font-mono text-[8px] leading-tight"
      style={{ background: bg, color: c }}
    >
      {t}
    </span>
  );
}

function PList() {
  const items = [
    { t: 'feat', bg: '#ecfdf5', c: '#047857' },
    { t: 'fix', bg: '#fef2f2', c: '#b91c1c' },
    { t: 'perf', bg: '#fffbeb', c: '#b45309' },
    { t: 'refactor', bg: '#eef2ff', c: '#4338ca' },
  ];
  return (
    <div className="flex h-full flex-col gap-1.5">
      {items.map((it) => (
        <div key={it.t} className="flex items-center gap-1.5">
          <Tag t={it.t} bg={it.bg} c={it.c} />
          <Bar w="100%" tone="muted" h={5} />
        </div>
      ))}
    </div>
  );
}

function PGrid() {
  return (
    <div className="grid h-full grid-cols-3 gap-1.5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-muted/60 flex flex-col gap-1 rounded-sm p-1">
          <Bar w="60%" h={3} />
          <Bar w="100%" h={3} />
        </div>
      ))}
    </div>
  );
}

function PTimeline() {
  return (
    <div className="relative h-full pl-3.5">
      <div className="bg-border absolute top-1 bottom-1 left-[5px] w-px" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="relative mb-2 flex flex-col gap-[3px]">
          <div className="border-muted/40 bg-foreground absolute top-1 -left-3 size-[7px] rounded-full border-2" />
          <Bar w="50%" tone="dark" h={4} />
          <Bar w="80%" h={3} />
        </div>
      ))}
    </div>
  );
}

function PSingleCard() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="border-border bg-background flex w-full flex-col gap-2 rounded-md border p-3 shadow-sm">
        <div className="flex items-center gap-1.5">
          <Tag t="feat" bg="#ecfdf5" c="#047857" />
          <Bar w="40%" h={3} />
        </div>
        <Bar w="100%" tone="dark" h={5} />
        <Bar w="85%" h={3} />
        <Bar w="60%" h={3} />
        <div className="mt-1 flex items-center justify-between">
          <Bar w="30%" h={3} />
          <span className="text-muted-foreground font-mono text-[7px]">+287 −14</span>
        </div>
      </div>
    </div>
  );
}

function PHighlight() {
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="border-border bg-background flex flex-1 flex-col gap-1.5 rounded-sm border p-2 shadow-sm">
        <Tag t="featured" bg="#fffbeb" c="#b45309" />
        <Bar w="80%" tone="dark" h={4} />
        <Bar w="100%" h={3} />
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {[0, 1].map((i) => (
          <div key={i} className="bg-muted/60 flex flex-col gap-1 rounded-sm p-1.5">
            <Bar w="70%" h={3} />
            <Bar w="100%" h={2} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PMarquee() {
  const items = [
    { t: 'feat', bg: '#ecfdf5', c: '#047857' },
    { t: 'fix', bg: '#fef2f2', c: '#b91c1c' },
    { t: 'perf', bg: '#fffbeb', c: '#b45309' },
  ];
  return (
    <div className="flex h-full flex-col justify-center gap-1.5">
      {items.map((it) => (
        <div key={it.t} className="flex items-center gap-1.5">
          <Tag t={it.t} bg={it.bg} c={it.c} />
          <Bar w="100%" h={3} />
        </div>
      ))}
      <div className="text-muted-foreground/70 mt-0.5 font-mono text-[7px]">→ scrolling</div>
    </div>
  );
}

function PMasonry() {
  return (
    <div className="grid h-full grid-cols-2 gap-1.5">
      <div className="flex flex-col gap-1.5">
        <div className="bg-muted/60 flex flex-col gap-1 rounded-sm p-1.5">
          <Bar w="70%" h={3} />
          <Bar w="100%" h={3} />
          <Bar w="80%" h={3} />
        </div>
        <div className="bg-muted/60 flex flex-col gap-1 rounded-sm p-1.5">
          <Bar w="50%" h={3} />
          <Bar w="100%" h={3} />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="bg-muted/60 flex flex-col gap-1 rounded-sm p-1.5">
          <Bar w="80%" h={3} />
          <Bar w="100%" h={3} />
        </div>
        <div className="bg-muted/60 flex flex-col gap-1 rounded-sm p-1.5">
          <Bar w="60%" h={3} />
          <Bar w="100%" h={3} />
          <Bar w="100%" h={3} />
          <Bar w="70%" h={3} />
        </div>
      </div>
    </div>
  );
}

interface LayoutEntry {
  name: string;
  slug: string;
  Preview: () => React.ReactElement;
}

// Order mirrors apps/dashboard/src/lib/layouts.ts exactly.
const LAYOUTS: LayoutEntry[] = [
  { name: 'Grid', slug: 'layouts/grid', Preview: PGrid },
  { name: 'List', slug: 'layouts/list', Preview: PList },
  { name: 'Timeline', slug: 'layouts/timeline', Preview: PTimeline },
  { name: 'Single Card', slug: 'layouts/single-card', Preview: PSingleCard },
  { name: 'Marquee', slug: 'layouts/marquee', Preview: PMarquee },
  { name: 'Masonry', slug: 'layouts/masonry', Preview: PMasonry },
  { name: 'Highlight', slug: 'layouts/highlight', Preview: PHighlight },
];

export function LayoutGallery() {
  return (
    <section className="border-border bg-muted/30 border-t py-16 sm:py-24" id="layouts">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-7">
        <div className="mb-9 max-w-[720px] sm:mb-11">
          <div className="marketing-section-eyebrow text-muted-foreground mb-3 inline-block font-mono text-[11px] tracking-[0.08em] uppercase">
            03 · {LAYOUTS.length} layouts in production
          </div>
          <h2 className="mb-3 font-sans text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] sm:text-[38px]">
            Pick the one that matches your site.
          </h2>
          <p className="text-muted-foreground max-w-[620px] text-[16px]">
            Content-first, screen-reader-friendly, and shipping in both light and dark out of the
            box. Switch with a single attribute change — no rebuild required.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {LAYOUTS.map((L, i) => {
            const num = String(i + 1).padStart(2, '0');
            const Preview = L.Preview;
            return (
              <div
                key={L.name}
                className="group border-border bg-background hover:border-foreground/30 flex cursor-pointer flex-col overflow-hidden rounded-[10px] border transition-all hover:-translate-y-px hover:shadow-[0_1px_0_rgba(0,0,0,.02),0_4px_16px_rgba(0,0,0,.05)]"
              >
                <div className="border-border bg-muted/40 relative flex aspect-[4/3] flex-col gap-2 overflow-hidden border-b p-3.5">
                  <Preview />
                </div>
                <div className="flex flex-col items-start gap-0.5 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2.5">
                  <div className="text-foreground font-mono text-[12px] font-semibold">
                    {L.name}
                  </div>
                  <div className="text-muted-foreground/70 font-mono text-[10px]">
                    {num} · {L.slug}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
