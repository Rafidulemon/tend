/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from 'react';
import m from './messages.module.css';

// In-app inbox item styles (KAN-208), drawn in the language of
// design/dc/Notifications.dc.html, SellerNotifications and VetInbox.

const I = {
  bowl: <path d="M3 11.5h18a9 9 0 0 1-18 0z" />,
  drop: <path d="M12 3c3.5 4.5 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 2.5-6.5 6-11z" />,
  alert: <path d="M12 6v7M12 18h.01" />,
  sprout: (
    <>
      <path d="M12 21v-9" />
      <path d="M12 12c0-4.4 3.1-7.5 7.5-7.5 0 4.4-3.1 7.5-7.5 7.5z" />
      <path d="M12 14.5c0-3.5-2.6-6-6-6 0 3.5 2.5 6 6 6z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  truck: (
    <>
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17.5" cy="17.5" r="1.8" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2.5" />
      <path d="M3 10h18M7 15h3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z" />
      <path d="M9 12l2.2 2.2L15.5 10" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4h8l10 10-8 8z" />
      <circle cx="7.5" cy="8.5" r="1.4" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  archive: (
    <>
      <rect x="3" y="4" width="18" height="5" rx="1.5" />
      <path d="M5 9v10h14V9M10 13h4" />
    </>
  ),
  read: (
    <>
      <path d="M3 9l9-6 9 6v11H3z" />
      <path d="M3 9l9 6 9-6" />
    </>
  ),
  bell: (
    <>
      <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
      <path d="M9.5 10.5l1.8 1.8 3.2-3.4" />
    </>
  ),
  warn: (
    <>
      <path d="M12 3l9.5 16.5h-19z" />
      <path d="M12 10v4M12 17.5h.01" />
    </>
  ),
};

function Svg({ children, size = 11, color = '#10261F', stroke = 2.6 }: { children: ReactNode; size?: number; color?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export type Cat = {
  key: string;
  label: string;
  use: string;
  token: string;
  title: string;
  body: string;
  time: string;
  dot: string;
  photo?: string;
  square?: boolean;
  /** Badge on a photo avatar. */
  badge?: { bg: string; icon: ReactNode; color: string };
  /** Icon-only avatar. */
  tile?: { bg: string; icon: ReactNode; color: string; ring?: boolean };
  timeColor?: string;
  alert?: boolean;
};

export const CATS: Cat[] = [
  {
    key: 'care',
    label: 'Care reminder',
    use: 'Routine reminders, household logs due',
    token: 'Marigold #F3B33D',
    title: 'Dinner in 15 min',
    body: 'Mishti · 40 g dry at 18:30',
    time: '18:15',
    dot: '#F3B33D',
    photo: 'pet-mishti',
    badge: { bg: '#F3B33D', icon: I.bowl, color: '#10261F' },
  },
  {
    key: 'health',
    label: 'Record alert',
    use: 'Missed tasks, record alerts, urgent health',
    token: 'Persimmon #C2441F',
    title: 'Fresh water not logged yet',
    body: 'Mishti’s water is usually refreshed by 10:00.',
    time: '10:30',
    dot: '#C2441F',
    timeColor: '#C2441F',
    photo: 'pet-mishti',
    badge: { bg: '#C2441F', icon: I.drop, color: '#FFFFFF' },
    alert: true,
  },
  {
    key: 'sense',
    label: 'Sense insight',
    use: 'Vaccines due, AI guidance (at most 1 a day)',
    token: 'Lilac #C3B4F4',
    title: 'Rabies booster in 9 days',
    body: 'Mishti · Dr. Farhana is free Sat 5 Dec',
    time: '16:05',
    dot: '#F3B33D',
    tile: { bg: '#C3B4F4', icon: I.sprout, color: '#10261F' },
  },
  {
    key: 'booking',
    label: 'Booking',
    use: 'Booked, moved, cancelled, reminders',
    token: 'Moss-20 #DBE8DF',
    title: 'Visit booked with Dr. Farhana',
    body: 'Mishti · Sat 5 Dec, 10:30 · Pawly Partner Clinic',
    time: '15:12',
    dot: '#F3B33D',
    tile: { bg: '#DBE8DF', icon: I.calendar, color: '#2F5A47' },
  },
  {
    key: 'consult',
    label: 'Vet message',
    use: 'Vet ready, messages, notes, prescriptions',
    token: 'Moss #2F5A47',
    title: 'Dr. Farhana sent consult notes',
    body: 'Early gingivitis · dental gel plan',
    time: '09:02',
    dot: '#F3B33D',
    photo: 'vet-farhana',
    badge: { bg: '#2F5A47', icon: I.chat, color: '#FFFFFF' },
  },
  {
    key: 'order',
    label: 'Order',
    use: 'Accepted, out for delivery, delivered, returns',
    token: 'Pine Ink #10261F',
    title: 'Out for delivery',
    body: 'Pawly Express · 11:40–12:10 · PWL-20481',
    time: '11:20',
    dot: '#F3B33D',
    photo: 'product-kibble',
    square: true,
    badge: { bg: '#10261F', icon: I.truck, color: '#FFFFFF' },
  },
  {
    key: 'payment',
    label: 'Payment',
    use: 'Receipts, refunds, failed payments, payouts',
    token: 'White tile',
    title: 'Refund sent · ৳1,950',
    body: 'Cactus Scratching Post · back to bKash ••482',
    time: '10:05',
    dot: '#F3B33D',
    tile: { bg: '#FFFFFF', icon: I.card, color: '#10261F', ring: true },
  },
  {
    key: 'security',
    label: 'Security',
    use: 'New sign-in, password changed, verification',
    token: 'Pine Ink #10261F',
    title: 'New sign-in to Pawly',
    body: 'Chrome on Windows near Dhaka',
    time: '21:14',
    dot: '#F3B33D',
    tile: { bg: '#10261F', icon: I.shield, color: '#F1F4EE' },
  },
  {
    key: 'news',
    label: 'News and offers',
    use: 'Trial, membership, offers (at most weekly)',
    token: 'Marigold-20 #FBE7BC',
    title: 'Your free trial ends Sun 13 Dec',
    body: 'Keep Pet Plus for ৳499 a month, or stay on Free',
    time: 'Fri',
    dot: '#F3B33D',
    tile: { bg: '#FBE7BC', icon: I.tag, color: '#10261F' },
  },
  {
    key: 'household',
    label: 'Household',
    use: 'What other household members logged or booked',
    token: 'Member photo',
    title: 'Arif logged litter',
    body: 'Mishti · normal',
    time: '14:31',
    dot: '#F3B33D',
    photo: 'member-arif',
  },
];

function Avatar({ c, onSage = false }: { c: Cat; onSage?: boolean }) {
  if (c.photo) {
    return (
      <span className={`${m.av} ${c.square ? m.avSquare : ''}`}>
        <img src={`/photos/${c.photo}.jpg`} alt="" style={{ objectPosition: '50% 35%' }} />
        {c.badge && (
          <span className={`${m.badge} ${onSage ? m.badgeOnSage : ''}`} style={{ background: c.badge.bg }}>
            <Svg color={c.badge.color}>{c.badge.icon}</Svg>
          </span>
        )}
      </span>
    );
  }
  const t = c.tile!;
  return (
    <span className={m.avIcon} style={{ background: t.bg, boxShadow: t.ring && !onSage ? 'inset 0 0 0 1px #E3E8DF' : undefined }}>
      <Svg size={20} color={t.color} stroke={1.9}>
        {t.icon}
      </Svg>
    </span>
  );
}

type ItemProps = {
  c: Cat;
  state?: 'unread' | 'read' | 'action' | 'done' | 'expired' | 'pressed' | 'focus';
  title?: string;
  body?: string;
  side?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

function Item({ c, state = 'unread', title, body, side, className, style }: ItemProps) {
  const unread = state === 'unread' || state === 'pressed' || state === 'focus';
  const cls = [
    m.item,
    unread ? m.unread : '',
    state === 'action' ? m.action : '',
    state === 'pressed' ? m.pressed : '',
    state === 'focus' ? m.focus : '',
    state === 'expired' ? m.muted : '',
    className ?? '',
  ].join(' ');
  return (
    <div className={cls} style={style}>
      <Avatar c={c} onSage={!unread} />
      <span className={m.text}>
        <span className={m.title}>{title ?? c.title}</span>
        <span className={m.body}>{body ?? c.body}</span>
      </span>
      {side ?? (
        <span className={m.side}>
          <span className={m.time} style={{ color: c.timeColor }}>
            {c.time}
          </span>
          {unread && <span className={m.dot} style={{ background: c.dot }} aria-hidden="true" />}
        </span>
      )}
    </div>
  );
}

const byKey = (k: string) => CATS.find((c) => c.key === k)!;

export function InboxSheet() {
  const lalu: Cat = { ...byKey('health'), photo: 'pet-lalu', badge: { bg: '#C2441F', icon: I.alert, color: '#FFFFFF' } };
  return (
    <div className={m.sheet}>
      {/* ---- column 1: categories ---- */}
      <div className={m.phone} aria-label="Inbox item categories, unread">
        <p className={m.phoneTitle}>Categories · unread</p>
        <div className={m.list}>
          {CATS.map((c) => (
            <Item key={c.key} c={c} />
          ))}
        </div>
      </div>

      {/* ---- column 2: states ---- */}
      <div className={m.phone} aria-label="Inbox item states">
        <p className={m.phoneTitle}>States</p>
        <p className={m.label}>Unread</p>
        <Item c={byKey('care')} />
        <span className={m.caption}>White card, title 600, dot in the category colour.</span>

        <p className={m.label}>Read</p>
        <Item c={byKey('care')} state="read" />
        <span className={m.caption}>On the sage canvas, title 500, no dot. Badge ring turns sage.</span>

        <p className={m.label}>Action needed</p>
        <Item
          c={lalu}
          state="action"
          title="Missed: Evening walk"
          body="Lalu · 18:00, not logged by anyone"
          side={
            <button type="button" className={m.inlineBtn} tabIndex={-1}>
              Log it
            </button>
          }
        />
        <span className={m.caption}>Persimmon ring and title, one inline action. Stays pinned under “Needs action” until done.</span>

        <p className={m.label}>Done</p>
        <Item
          c={{ ...lalu, badge: { bg: '#2F5A47', icon: I.check, color: '#FFFFFF' } }}
          state="done"
          title="Evening walk"
          body="Logged by Arif at 18:40"
          side={
            <span className={m.smallChip}>
              <Svg size={10} color="#1D3B30" stroke={3}>
                {I.check}
              </Svg>
              Done
            </span>
          }
        />

        <p className={m.label}>Expired</p>
        <Item
          c={byKey('consult')}
          state="expired"
          title="Dr. Farhana is ready"
          body="Chat consult · room closed at 19:00"
          side={<span className={m.smallChipGrey}>Ended</span>}
        />
        <span className={m.caption}>55% opacity, not tappable for the expired action; opens the summary instead.</span>

        <p className={m.label}>Grouped</p>
        <div className={`${m.item} ${m.unread}`}>
          <span className={m.stack}>
            <img src="/photos/pet-mishti.jpg" alt="" />
            <img src="/photos/pet-lalu.jpg" alt="" />
          </span>
          <span className={m.text}>
            <span className={m.title}>3 tasks at 18:30</span>
            <span className={m.body}>Dinner for Mishti, walk and dinner for Lalu</span>
          </span>
          <button type="button" className={m.more} tabIndex={-1}>
            Show 3
          </button>
        </div>
        <span className={m.caption}>3 or more items of one category within 10 minutes fold into one row.</span>

        <p className={m.label}>Swipe</p>
        <div className={m.swipeWrap}>
          <div className={m.swipeActions} aria-hidden="true">
            <span>
              <Svg size={18} color="#FFFFFF" stroke={1.9}>
                {I.read}
              </Svg>
              Mark read
            </span>
            <span>
              <Svg size={18} color="#FFFFFF" stroke={1.9}>
                {I.archive}
              </Svg>
              Archive
            </span>
          </div>
          <Item c={byKey('booking')} className={m.swiped} />
        </div>
        <span className={m.caption}>Swipe left 72 px to reveal, full swipe archives with Undo for 5 s. Same actions in the long-press menu and for screen readers.</span>

        <p className={m.label}>Pressed and focus</p>
        <div className={m.list}>
          <Item c={byKey('order')} state="pressed" />
          <div style={{ height: 6 }} />
          <Item c={byKey('payment')} state="focus" />
        </div>
        <span className={m.caption}>Pressed: #F4F6F1, scale 0.985. Focus (keyboard, switch control): 2 px marigold ring, 2 px offset.</span>
      </div>

      {/* ---- column 3: list states ---- */}
      <div className={m.phone} aria-label="Inbox list states">
        <p className={m.phoneTitle}>List states</p>
        <div className="scr" style={{ height: 'auto' }}>
          <p className={m.label}>Loading</p>
          <div aria-busy="true" aria-label="Loading your inbox">
            {[
              ['62%', '78%'],
              ['48%', '64%'],
              ['70%', '52%'],
            ].map(([a, b], i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '40px minmax(0,1fr) 34px', gap: 12, alignItems: 'center', padding: 12, borderRadius: 20, background: '#FFFFFF', marginBottom: 3 }}>
                <span className="sk-w" style={{ width: 40, height: 40, borderRadius: '50%' }} />
                <span style={{ display: 'block' }}>
                  <span className="sk-w" style={{ height: 12, width: a }} />
                  <span className="sk-w" style={{ height: 10, width: b, marginTop: 8 }} />
                </span>
                <span className="sk-w" style={{ height: 10, width: 34, alignSelf: 'start', marginTop: 3 }} />
              </div>
            ))}
          </div>

          <p className={m.label}>Error, showing what was saved</p>
          <div className="pw-banner" role="alert">
            <Svg size={18} color="#B23D1B" stroke={2}>
              {I.warn}
            </Svg>
            <span>
              <b>Couldn’t refresh your inbox.</b> Showing what we saved at 17:20.
            </span>
            <button type="button" tabIndex={-1}>
              Retry
            </button>
          </div>
          <div className={m.list} style={{ marginTop: 6 }}>
            <Item c={byKey('care')} state="read" />
          </div>

          <p className={m.label}>Empty</p>
          <div className="st" style={{ paddingTop: 18, paddingBottom: 8 }}>
            <span className="st-ic care">
              <Svg size={30} color="#10261F" stroke={1.8}>
                {I.bell}
              </Svg>
            </span>
            <h3 className="st-t">You’re all caught up</h3>
            <p className="st-b">Reminders, record alerts, Sense insights, vet notes and order updates for Mishti, Lalu and Tia will land here.</p>
            <span className="st-btn">Back to Today</span>
          </div>
        </div>
      </div>
    </div>
  );
}
