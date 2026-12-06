'use client';

import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  BottomNav,
  Button,
  Card,
  Chip,
  ChipGroup,
  Dialog,
  EmptyState,
  InputChip,
  ListGroup,
  ListRow,
  SegmentedControl,
  Select,
  Sheet,
  Skeleton,
  Switch,
  Tabs,
  TextField,
  Toast,
  ToastRegion,
  type BottomNavItem,
  type ButtonVariant,
  type IconName,
  type ToastTone,
} from './components';
import { Icon } from './icons';
import s from './ComponentGallery.module.css';

type Theme = 'light' | 'dark';

/* ------------------------------------------------------------ sample copy */

const t = {
  addCare: 'Add care',
  continue: 'Continue',
  remindMe: 'Remind me',
  skip: 'Skip for now',
  deleteRecord: 'Delete record',
  bookVet: 'Book a vet',
  saving: 'Saving…',
  longLabel: 'Book a home visit with Dr. Farhana this Saturday',
  petName: "Pet's name",
  petNamePh: 'e.g. Mishti',
  petNameVal: 'Mishti',
  email: 'Email',
  emailVal: 'nusrat.jahan@example.com',
  phone: 'Phone number',
  phoneHelp: "We'll text a 6-digit code to this number.",
  phoneErr: 'Enter the 10 digits after +880.',
  username: 'Username',
  usernameVal: 'nusrat.j',
  checking: 'Checking if this name is free',
  search: 'Search the shop',
  searchPh: 'Food, toys, medicine',
  clinicId: 'Clinic ID',
  clinicIdVal: 'DHK-0457',
  clinicHelp: 'Set by your clinic',
  breed: 'Breed',
  breedPh: 'Choose a breed',
  breedHelp: 'Not sure? Choose Mixed / Deshi.',
  breedErr: 'Pick a breed to continue.',
  breedHint: 'Detected from photo',
  breeds: ['British Shorthair', 'Persian', 'Bengal', 'Siamese', 'Mixed / Deshi'],
  all: 'All',
  done: 'Done',
  missed: 'Missed',
  later: 'Later',
  filterLog: 'Filter the log',
  taskType: 'Task type',
  meal: 'Meal',
  water: 'Water',
  medicine: 'Medicine',
  walk: 'Walk',
  litter: 'Litter',
  play: 'Play',
  allergy: 'Chicken allergy',
  grainFree: 'Grain-free diet',
  remove: 'Remove',
  reset: 'Reset',
  surfaceKicker: 'Next · 18:30',
  surfaceTitle: 'Dinner',
  surfaceBody: 'In 48 min · 40 g dry food',
  markDone: 'Mark done',
  photoKicker: 'Journal · Yesterday',
  photoTitle: "Lalu's evening walk",
  photoBody: 'Dhanmondi Lake · 32 min · ate all his dinner after.',
  photoAlt: 'Lalu the beagle on a lakeside path',
  senseKicker: 'Sense · due soon',
  senseTitle: 'Rabies booster in 9 days',
  senseBody: 'Due 07 Dec · Dr. Farhana is free Sat 6 Dec.',
  open: 'Open',
  alertKicker: 'Record alert · Today 10:00',
  alertTitle: 'Fresh water not logged yet',
  alertBody: 'Mishti’s water is usually refreshed by 10:00.',
  logNow: 'Log now',
  statKicker: 'Weight',
  statValue: '4.6',
  statUnit: 'kg',
  statDelta: '+0.2 kg this month',
  linkKicker: 'Mishti',
  linkTitle: 'Passport',
  linkBody: 'Vaccines, weight and vet notes in one place.',
  loading: 'Loading',
  vaccines: 'Vaccinations',
  vaccinesSub: 'Next: rabies booster, 07 Dec',
  mishti: 'Mishti',
  mishtiSub: 'British Shorthair · 3 years',
  weightVal: '4.6 kg',
  reminders: 'Dinner reminders',
  remindersSub: 'Every day at 18:30',
  deworming: 'Deworming',
  dewormingSub: '3 days overdue',
  records: 'Vet notes',
  recordsSub: '12 records · last 28 Nov',
  exportRecords: 'Export records',
  exportSub: 'Available with membership',
  owner: 'Nusrat Jahan',
  ownerSub: 'Owner · Dhaka',
  switchLabel: 'Remind me 15 minutes before',
  repeat: 'Repeat',
  daily: 'Daily',
  weekly: 'Weekly',
  custom: 'Custom',
  gender: 'Gender',
  female: 'Female',
  male: 'Male',
  unsure: 'Not sure',
  profileTabs: "Mishti's profile",
  overview: 'Overview',
  health: 'Health',
  history: 'Records',
  overviewBody: 'Mishti is 3 years old, 4.6 kg and lives indoors.',
  healthBody: 'All vaccines are up to date except rabies, due 07 Dec.',
  historyBody: '12 records, the last one added on 28 Nov.',
  today: 'Today',
  journal: 'Journal',
  sense: 'Sense',
  vets: 'Vets',
  shop: 'Shop',
  journalBadge: '3 new',
  newWord: 'new',
  mainNav: 'Main',
  fakeKicker: 'Saturday · 28 Nov',
  fakeTitle: "Mishti's day",
  sheetKicker: 'Mishti · 18:30',
  sheetTitle: 'Log dinner',
  sheetBody: '40 g dry food, as planned. Add a note if she left any.',
  note: 'Note',
  notePh: 'e.g. left a little',
  cancel: 'Cancel',
  close: 'Close',
  dlgTitle: 'Turn on reminders?',
  dlgBody: "We'll nudge you 15 minutes before each task. You can change this any time.",
  turnOn: 'Turn on',
  notNow: 'Not now',
  delTitle: 'Delete this record?',
  delBody: "The rabies booster entry will be removed from Mishti's passport. This can't be undone.",
  del: 'Delete',
  keep: 'Keep it',
  toastSuccess: 'Dinner logged',
  toastSuccessMsg: 'Nice. 5 of 8 done today.',
  undo: 'Undo',
  toastError: "Couldn't save",
  toastErrorMsg: 'Check your connection and try again.',
  retry: 'Retry',
  toastInfo: 'Dr. Farhana joins in 2 min',
  toastInfoMsg: 'Stay on this screen.',
  toastBooked: 'Booster booked for Sat 6 Dec',
  toastDeleted: 'Record deleted',
  toastDeletedMsg: "Removed from Mishti's passport.",
  view: 'View',
  dismiss: 'Dismiss',
  notifications: 'Notifications',
  emptyTitle: 'No routines yet',
  emptyText: "Add a meal, walk or medicine and we'll remind you gently.",
  emptyBirdTitle: 'No records for Tia yet',
  emptyBirdText: 'Add a vet note or vaccine card to start her passport.',
  addRecord: 'Add a record',
  emptyCartTitle: 'Your cart is empty',
  emptyCartText: 'Food and care picks for your pets will show up here.',
  browse: 'Browse the shop',
};

type TextKey = { [K in keyof typeof t]: (typeof t)[K] extends string ? K : never }[keyof typeof t];

const SECTIONS = [
  ['button', 'Button'],
  ['text-field', 'TextField'],
  ['select', 'Select'],
  ['chip', 'Chip'],
  ['card', 'Card'],
  ['list-row', 'ListRow'],
  ['switch', 'Switch'],
  ['tabs', 'Tabs'],
  ['bottom-nav', 'BottomNav'],
  ['sheet', 'Sheet'],
  ['dialog', 'Dialog'],
  ['toast', 'Toast'],
  ['empty-state', 'EmptyState'],
  ['skeleton', 'Skeleton'],
] as const;

type SectionId = (typeof SECTIONS)[number][0];

/* ------------------------------------------------------------ usage docs */

/**
 * One props-table row: [prop, type, default]. A missing default renders as a dash;
 * "required" is highlighted. A plain string starts a sub-group (e.g. "InputChip").
 */
type PropRow = readonly [prop: string, type: string, fallback?: string] | string;

interface UsageDoc {
  /** Copy-ready snippet: the import line plus a few lines of JSX. */
  code: string;
  props: PropRow[];
  /** One gotcha worth knowing. `Backticks` render as inline code. */
  note?: string;
}

/** Strips the common indentation and the blank first and last lines from a snippet. */
function snippet(strings: TemplateStringsArray): string {
  const lines = strings.join('').replace(/^\n+|\s+$/g, '').split('\n');
  const indent = Math.min(...lines.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length));
  return lines.map((line) => line.slice(indent)).join('\n');
}

const SURFACE = "'canvas' | 'card'";

const USAGE: Record<SectionId, UsageDoc> = {
  button: {
    code: snippet`
      import { Button } from '@/design-system/components';

      <Button onClick={save}>Continue</Button>
      <Button variant="accent" iconLeft="plus">Add care</Button>
      <Button variant="secondary" size="sm" iconRight="chevron-right">Book a vet</Button>
      <Button type="submit" loading={saving} loadingLabel="Saving…">Save routine</Button>
      <Button variant="danger" iconLeft="trash" onClick={confirmDelete}>Delete record</Button>
      <Button size="lg" fullWidth disabled={!canContinue}>Continue</Button>
    `,
    props: [
      ['variant', "'primary' | 'accent' | 'secondary' | 'ghost' | 'danger'", "'primary'"],
      ['size', "'lg' | 'md' | 'sm'", "'md'"],
      ['iconLeft / iconRight', 'IconName'],
      ['fullWidth', 'boolean', 'false'],
      ['loading', 'boolean', 'false'],
      ['loadingLabel', 'ReactNode'],
      ['type', "'button' | 'submit' | 'reset'", "'button'"],
      ['…rest', '<button> attributes'],
    ],
    note: 'The default `type` is `"button"`, so pass `type="submit"` inside a form. `loading` keeps focus and ignores clicks.',
  },
  'text-field': {
    code: snippet`
      import { TextField } from '@/design-system/components';

      <TextField label="Pet's name" placeholder="e.g. Mishti" value={name} onChange={(e) => setName(e.target.value)} />
      <TextField label="Phone number" prefix="+880" type="tel" inputMode="numeric" helper="We'll text a 6-digit code." />
      <TextField label="Phone number" prefix="+880" type="tel" error="Enter the 10 digits after +880." />
      <TextField label="Username" prefix="@" loading={checking} loadingLabel="Checking if this name is free" />
      <TextField label="Search the shop" type="search" trailingIcon="search" />
      <TextField label="Note" surface="card" />
    `,
    props: [
      ['label', 'ReactNode', 'required'],
      ['helper', 'ReactNode'],
      ['error', 'boolean | ReactNode'],
      ['prefix', 'ReactNode'],
      ['trailingIcon', 'IconName'],
      ['trailing', 'ReactNode'],
      ['loading', 'boolean', 'false'],
      ['loadingLabel', 'string', "'Loading'"],
      ['surface', SURFACE, "'canvas'"],
      ['…rest', '<input> attributes'],
    ],
    note: 'A string `error` replaces the helper text. `className` styles the wrapper; use `inputClassName` for the input.',
  },
  select: {
    code: snippet`
      import { Select, type SelectOption } from '@/design-system/components';

      const breeds: SelectOption[] = [
        { value: 'british-shorthair', label: 'British Shorthair', hint: 'Detected from photo' },
        { value: 'persian', label: 'Persian' },
        { value: 'mixed', label: 'Mixed / Deshi' },
      ];

      <Select label="Breed" options={breeds} placeholder="Choose a breed" value={breed} onChange={setBreed} />
      <Select label="Breed" options={breeds} name="breed" helper="Not sure? Choose Mixed / Deshi." />
      <Select label="Breed" options={breeds} error="Pick a breed to continue." />
      <Select label="Breed" options={breeds} defaultValue="persian" disabled />
    `,
    props: [
      ['label', 'ReactNode', 'required'],
      ['options', '{ value, label, hint?, disabled? }[]', 'required'],
      ['value / defaultValue', 'string | null', 'null'],
      ['onChange', '(value: string) => void'],
      ['placeholder', 'string', "'Choose…'"],
      ['helper', 'ReactNode'],
      ['error', 'boolean | ReactNode'],
      ['name', 'string'],
      ['disabled', 'boolean', 'false'],
      ['listboxPlacement', "'overlay' | 'inline'", "'overlay'"],
      ['surface', SURFACE, "'canvas'"],
    ],
    note: 'Not a native select: pass `name` to submit the value with a form (it renders a hidden input). Option labels are strings so type-ahead can match them.',
  },
  chip: {
    code: snippet`
      import { Chip, ChipGroup, InputChip } from '@/design-system/components';

      <ChipGroup label="Filter the log">
        <Chip selected={showDone} count={5} onClick={() => setShowDone(!showDone)}>Done</Chip>
      </ChipGroup>
      <ChipGroup label="Task type" type="radio">
        <Chip kind="choice" icon="food" selected={task === 'meal'} onClick={() => setTask('meal')}>Meal</Chip>
        <Chip kind="choice" icon="water" selected={task === 'water'} onClick={() => setTask('water')}>Water</Chip>
      </ChipGroup>
      <InputChip removeLabel="Remove: Chicken allergy" onRemove={() => removeTag('allergy')}>Chicken allergy</InputChip>
    `,
    props: [
      'Chip',
      ['kind', "'filter' | 'choice'", "'filter'"],
      ['selected', 'boolean', 'false'],
      ['icon', 'IconName'],
      ['count', 'number | string'],
      ['surface', SURFACE, "'canvas'"],
      'InputChip',
      ['removeLabel', 'string', 'required'],
      ['onRemove', '() => void'],
      ['disabled', 'boolean', 'false'],
      'ChipGroup',
      ['label', 'string', 'required'],
      ['type', "'group' | 'radio'", "'group'"],
    ],
    note: 'Choice chips belong in a `ChipGroup type="radio"`, which gives them radio roles and arrow-key selection.',
  },
  card: {
    code: snippet`
      import { Button, Card } from '@/design-system/components';

      <Card kicker="Next · 18:30" kickerIcon="clock" title="Dinner" action={<Button size="sm" iconLeft="check">Mark done</Button>}>
        In 48 min · 40 g dry food
      </Card>
      <Card variant="photo" media={{ src: '/photos/pet-lalu.jpg', alt: 'Lalu on a lakeside path' }} title="Lalu's evening walk" />
      <Card variant="alert" kicker="Record alert · Today 10:00" title="Fresh water not logged yet" />
      <Card variant="stat" kicker="Weight" stat={{ value: '4.6', unit: 'kg', delta: '+0.2 kg this month' }} />
      <Card href="/passport" kicker="Mishti" kickerIcon="passport" title="Passport">Vaccines, weight and vet notes.</Card>
      <Card title="Dinner" loading />
    `,
    props: [
      ['variant', "'surface' | 'photo' | 'sense' | 'alert' | 'stat'", "'surface'"],
      ['kicker', 'ReactNode'],
      ['kickerIcon', 'IconName | null', 'by variant'],
      ['title', 'ReactNode'],
      ['titleAs', "'h2' | 'h3' | 'h4' | 'p'", "'h3'"],
      ['href', 'string'],
      ['action', 'ReactNode'],
      ['media', '{ src, alt }'],
      ['stat', '{ value, unit?, delta?, deltaTone? }'],
      ['loading', 'boolean', 'false'],
    ],
    note: '`href` puts the link on the title and stretches it over the card; an `action` button stays clickable on its own. `kickerIcon={null}` hides the default icon.',
  },
  'list-row': {
    code: snippet`
      import { ListGroup, ListRow } from '@/design-system/components';

      <ListGroup>
        <ListRow icon="syringe" iconTone="care" title="Vaccinations" subtitle="Next: rabies booster, 07 Dec" href="/passport/vaccines" />
        <ListRow avatar={{ src: '/photos/pet-mishti.jpg' }} title="Mishti" subtitle="British Shorthair · 3 years" value="4.6 kg" />
        <ListRow icon="bell" title="Dinner reminders" trailing="switch" checked={remind} onCheckedChange={setRemind} />
        <ListRow icon="lock" title="Export records" onClick={openMembership} disabled />
      </ListGroup>
    `,
    props: [
      ['title', 'ReactNode', 'required'],
      ['subtitle', 'ReactNode'],
      ['icon', 'IconName'],
      ['iconTone', "'neutral' | 'care' | 'ai' | 'danger'", "'neutral'"],
      ['avatar', '{ src, alt? }'],
      ['value', 'ReactNode'],
      ['trailing', "'chevron' | 'switch' | 'none'", 'chevron if clickable'],
      ['checked / defaultChecked', 'boolean'],
      ['onCheckedChange', '(checked: boolean) => void'],
      ['href / onClick', 'string / () => void'],
      ['disabled', 'boolean', 'false'],
    ],
    note: 'A row renders as a link, button, label (switch rows) or plain div; other HTML attributes are not forwarded. `ListGroup` wraps each row in an `<li>`.',
  },
  switch: {
    code: snippet`
      import { Switch } from '@/design-system/components';

      <Switch label="Remind me 15 minutes before" checked={remind} onCheckedChange={setRemind} />
      <Switch aria-label="Dinner reminders" defaultChecked />
      <Switch aria-label="Dinner reminders" disabled />
    `,
    props: [
      ['checked', 'boolean'],
      ['defaultChecked', 'boolean', 'false'],
      ['onCheckedChange', '(checked: boolean) => void'],
      ['label', 'ReactNode'],
      ['disabled', 'boolean'],
      ['…rest', '<button> attributes'],
    ],
    note: 'Without a visible `label`, pass `aria-label` or `aria-labelledby`. Inside a list, use a `ListRow` with `trailing="switch"` instead.',
  },
  tabs: {
    code: snippet`
      import { SegmentedControl, Tabs } from '@/design-system/components';

      const repeatOptions = [
        { value: 'daily', label: 'Daily' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'custom', label: 'Custom' },
      ];

      <SegmentedControl label="Repeat" options={repeatOptions} value={repeat} onChange={setRepeat} />
      <SegmentedControl label="Repeat" options={repeatOptions} surface="canvas" defaultValue="weekly" />
      <Tabs
        label="Mishti's profile"
        items={[
          { value: 'overview', label: 'Overview', content: <OverviewPanel /> },
          { value: 'records', label: 'Records', count: 12, content: <RecordsPanel /> },
        ]}
      />
    `,
    props: [
      'SegmentedControl',
      ['label', 'string', 'required'],
      ['options', '{ value, label, disabled? }[]', 'required'],
      ['value / defaultValue', 'string', 'first option'],
      ['onChange', '(value: string) => void'],
      ['surface', "'card' | 'canvas'", "'card'"],
      'Tabs',
      ['label', 'string', 'required'],
      ['items', '{ value, label, count?, content?, disabled? }[]', 'required'],
      ['value / defaultValue', 'string', 'first item'],
      ['onChange', '(value: string) => void'],
    ],
    note: 'SegmentedControl defaults to `surface="card"`; pass `"canvas"` on the sage background. Tabs render linked panels only when items have `content`.',
  },
  'bottom-nav': {
    code: snippet`
      import { BottomNav, type BottomNavItem } from '@/design-system/components';

      const destinations: BottomNavItem[] = [
        { key: 'today', label: 'Today', icon: 'today', href: '/today' },
        { key: 'journal', label: 'Journal', icon: 'journal', href: '/journal', badge: 3 },
        { key: 'sense', label: 'Sense', icon: 'sense', href: '/sense' },
        { key: 'vets', label: 'Vets', icon: 'vets', href: '/vets' },
        { key: 'shop', label: 'Shop', icon: 'shop', href: '/shop', badge: true },
      ];

      <BottomNav items={destinations} activeKey="today" />
    `,
    props: [
      ['items', '{ key, label, icon, href?, badge?, badgeLabel? }[]', 'required'],
      ['activeKey', 'string', 'required'],
      ['onSelect', '(key: string, event) => void'],
      ['label', 'string', "'Main'"],
      ['position', "'fixed' | 'static'", "'fixed'"],
    ],
    note: 'Items with `href` render links, others buttons. `badge: true` shows a dot; a number shows a count, capped at 99+.',
  },
  sheet: {
    code: snippet`
      import { Button, Sheet, TextField } from '@/design-system/components';

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        kicker="Mishti · 18:30"
        title="Log dinner"
        description="40 g dry food, as planned. Add a note if she left any."
        actions={
          <>
            <Button variant="accent" size="lg" fullWidth iconLeft="check" onClick={logDinner}>Mark done</Button>
            <Button variant="ghost" size="lg" fullWidth onClick={() => setOpen(false)}>Cancel</Button>
          </>
        }
      >
        <TextField label="Note" surface="card" placeholder="e.g. left a little" />
      </Sheet>
    `,
    props: [
      ['open', 'boolean', 'required'],
      ['onClose', '() => void'],
      ['title', 'ReactNode', 'required'],
      ['kicker', 'ReactNode'],
      ['description', 'ReactNode'],
      ['children', 'ReactNode'],
      ['actions', 'ReactNode'],
      ['closeLabel', 'string', "'Close'"],
    ],
    note: 'Opens a native modal dialog. Escape, a scrim tap and the close button call `onClose`; omit `onClose` to hide the close button.',
  },
  dialog: {
    code: snippet`
      import { Dialog } from '@/design-system/components';

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        tone="danger"
        icon="trash"
        title="Delete this record?"
        primaryAction={{ label: 'Delete', onClick: deleteRecord, loading: deleting }}
        secondaryAction={{ label: 'Keep it' }}
      >
        The rabies booster entry will be removed from Mishti's passport. This can't be undone.
      </Dialog>
    `,
    props: [
      ['open', 'boolean', 'required'],
      ['onClose', '() => void'],
      ['title', 'ReactNode', 'required'],
      ['children', 'ReactNode'],
      ['icon', 'IconName'],
      ['tone', "'default' | 'danger'", "'default'"],
      ['primaryAction', '{ label, onClick?, loading? }', 'required'],
      ['secondaryAction', '{ label, onClick?, loading? }'],
    ],
    note: 'Without its own `onClick`, the secondary action calls `onClose`. The primary action never closes the dialog for you.',
  },
  toast: {
    code: snippet`
      import { Toast, ToastRegion } from '@/design-system/components';

      // Mount the region once; toasts inside use live="off" because the region announces them.
      <ToastRegion>
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            live="off"
            tone="success"
            title={toast.title}
            action={{ label: 'Undo', onClick: () => undo(toast.id) }}
            onDismiss={() => dismiss(toast.id)}
          />
        ))}
      </ToastRegion>
    `,
    props: [
      'Toast',
      ['tone', "'success' | 'error' | 'info'", "'info'"],
      ['title', 'ReactNode', 'required'],
      ['message', 'ReactNode'],
      ['action', '{ label, onClick? }'],
      ['onDismiss', '() => void'],
      ['icon', 'IconName', 'by tone'],
      ['live', "'polite' | 'assertive' | 'off'", 'by tone'],
      ['animate', 'boolean', 'true'],
      'ToastRegion',
      ['position', "'fixed' | 'absolute' | 'static'", "'fixed'"],
      ['label', 'string', "'Notifications'"],
    ],
    note: 'Toasts do not time out on their own: remove them from state yourself (this page uses 5 s). `onDismiss` adds the close button.',
  },
  'empty-state': {
    code: snippet`
      import { Button, EmptyState } from '@/design-system/components';

      <EmptyState
        src="/design-system/species/dog.svg"
        title="No routines yet"
        text="Add a meal, walk or medicine and we'll remind you gently."
        action={<Button variant="accent" iconLeft="plus" onClick={addRoutine}>Add care</Button>}
      />
      <EmptyState framed titleAs="h3" src="/design-system/species/fish.svg" title="Your cart is empty" />
    `,
    props: [
      ['title', 'ReactNode', 'required'],
      ['titleAs', "'h2' | 'h3' | 'p'", "'h2'"],
      ['text', 'ReactNode'],
      ['action', 'ReactNode'],
      ['src', 'string'],
      ['alt', 'string', "''"],
      ['framed', 'boolean', 'false'],
    ],
    note: 'Illustration paths come from `SPECIES` in `@/design-system/species`. The image is decorative by default; the title carries the meaning.',
  },
  skeleton: {
    code: snippet`
      import { ListGroup, Skeleton } from '@/design-system/components';

      <ListGroup>
        <Skeleton variant="row" label="Loading routines" />
      </ListGroup>
      <Skeleton variant="card" lines={3} label="Loading journal" />
      <Skeleton variant="text" width="80%" />
      <Skeleton variant="circle" width={48} height={48} />
    `,
    props: [
      ['variant', "'text' | 'block' | 'circle' | 'row' | 'card'", "'text'"],
      ['width / height', 'number | string', 'by variant'],
      ['lines', 'number', '2'],
      ['label', 'string', "'Loading'"],
    ],
    note: '`row` and `card` announce `label` (role="status"). `text`, `block` and `circle` are silent, so wrap a group of them in your own status region.',
  },
};

/** Renders `backtick` spans in a note as inline code. */
function withCode(text: string): ReactNode[] {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 === 1 ? <code key={i}>{part}</code> : part));
}

const BUTTON_ROWS: Array<{ variant: ButtonVariant; title: string; note: string; text: TextKey; icon?: IconName }> = [
  { variant: 'primary', title: 'Primary', note: 'Pine Ink. The main action on a screen.', text: 'continue' },
  { variant: 'accent', title: 'Accent', note: 'Marigold. The one care moment per screen.', text: 'addCare', icon: 'plus' },
  { variant: 'secondary', title: 'Secondary', note: 'Outline partner to a primary.', text: 'remindMe' },
  { variant: 'ghost', title: 'Ghost', note: 'Low emphasis: skip, cancel, tertiary links.', text: 'skip' },
  { variant: 'danger', title: 'Danger', note: 'Persimmon. Delete or end, nothing else.', text: 'deleteRecord', icon: 'trash' },
];

const BREED_VALUES = ['british-shorthair', 'persian', 'bengal', 'siamese', 'mixed'];

const BREED_OPTIONS = t.breeds.map((label, i) => ({
  value: BREED_VALUES[i],
  label,
  hint: i === 0 ? t.breedHint : undefined,
}));

const NAV_ITEMS: BottomNavItem[] = [
  { key: 'today', label: t.today, icon: 'today' },
  { key: 'journal', label: t.journal, icon: 'journal', badge: 3, badgeLabel: t.journalBadge },
  { key: 'sense', label: t.sense, icon: 'sense' },
  { key: 'vets', label: t.vets, icon: 'vets' },
  { key: 'shop', label: t.shop, icon: 'shop', badge: true, badgeLabel: t.newWord },
];

const TASK_CHIPS: Array<{ value: string; text: TextKey; icon: IconName }> = [
  { value: 'meal', text: 'meal', icon: 'food' },
  { value: 'water', text: 'water', icon: 'water' },
  { value: 'medicine', text: 'medicine', icon: 'pill' },
  { value: 'walk', text: 'walk', icon: 'paw' },
  { value: 'litter', text: 'litter', icon: 'litter' },
  { value: 'play', text: 'play', icon: 'play' },
];

const noop = () => {};

/* ------------------------------------------------------------ layout bits */

/** Copies a snippet to the clipboard and confirms in place (and to screen readers). */
function CopyButton({ text, name }: { text: string; name: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<number | undefined>(undefined);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Clipboard API missing or blocked (e.g. plain http): fall back to a hidden textarea.
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      area.remove();
    }
    setStatus(ok ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus('idle'), 1800);
  };

  return (
    <>
      <button type="button" className={s.copyBtn} data-status={status} onClick={copy}>
        <Icon name={status === 'copied' ? 'check' : 'copy'} size={15} />
        <span>{status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : 'Copy'}</span>
        <span className={s.srOnly}> {name} usage code</span>
      </button>
      <span className={s.srOnly} role="status">
        {status === 'copied' ? `${name} usage code copied` : status === 'failed' ? 'Copy failed' : ''}
      </span>
    </>
  );
}

function Usage({ name, doc }: { name: string; doc: UsageDoc }) {
  return (
    <div className={s.usageWrap}>
      <div className={s.usage}>
        <div className={s.codePanel}>
          <div className={s.panelHead}>
            <span className={s.panelTitle}>Usage</span>
            <CopyButton text={doc.code} name={name} />
          </div>
          {/* Focusable so keyboard users can scroll long lines sideways. */}
          <pre className={s.pre} tabIndex={0}>
            <code>{doc.code}</code>
          </pre>
        </div>
        <div className={s.apiPanel}>
          <table className={s.props}>
            <caption className={s.panelTitle}>Props</caption>
            <thead>
              <tr>
                <th scope="col">Prop</th>
                <th scope="col">Type</th>
                <th scope="col">Default</th>
              </tr>
            </thead>
            <tbody>
              {doc.props.map((row, i) =>
                typeof row === 'string' ? (
                  <tr key={i} className={s.propGroup}>
                    <th scope="colgroup" colSpan={3}>
                      {row}
                    </th>
                  </tr>
                ) : (
                  <tr key={i}>
                    <td className={s.propName}>
                      <code>{row[0]}</code>
                    </td>
                    <td className={s.propType}>
                      <code>{row[1]}</code>
                    </td>
                    <td className={s.propDefault}>
                      {row[2] === 'required' ? (
                        <span className={s.required}>required</span>
                      ) : row[2] ? (
                        <code>{row[2]}</code>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
          {doc.note && <p className={s.apiNote}>{withCode(doc.note)}</p>}
        </div>
      </div>
    </div>
  );
}

function Section({
  id,
  title,
  intro,
  actions,
  children,
}: {
  id: SectionId;
  title: string;
  intro: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={`cmp-${id}`} className={s.section} aria-labelledby={`cmp-${id}-title`}>
      <header className={s.sectionHead}>
        <div className={s.sectionText}>
          <h3 id={`cmp-${id}-title`} className={s.sectionTitle}>
            {title}
          </h3>
          <p className={s.intro}>{intro}</p>
        </div>
        {actions && <div className={s.sectionActions}>{actions}</div>}
      </header>
      <Usage name={title} doc={USAGE[id]} />
      {children}
    </section>
  );
}

function Subhead({ title, note }: { title: string; note: string }) {
  return (
    <div className={s.subhead}>
      <h4 className={s.subTitle}>{title}</h4>
      <p className={s.subNote}>{note}</p>
    </div>
  );
}

/** Specimen grid. */
function Grid({ min = 210, children }: { min?: number; children: ReactNode }) {
  return (
    <div className={s.grid} style={{ '--tile-min': `${min}px` } as CSSProperties}>
      {children}
    </div>
  );
}

function Specimen({
  label,
  children,
  span,
  align = 'center',
}: {
  label: string;
  children: ReactNode;
  span?: 'full';
  align?: 'center' | 'stretch';
}) {
  return (
    <figure className={s.tile} data-span={span}>
      <div className={s.stage} data-align={align}>
        {children}
      </div>
      <figcaption className={s.tileLabel}>{label}</figcaption>
    </figure>
  );
}

/** Phone-sized frame with a decorative screen behind, for overlay specimens. */
function Phone({ children }: { children: ReactNode }) {
  return (
    <div className={s.phone}>
      <div className={s.screen}>
        <div className={s.fake} aria-hidden="true">
          <span className={s.fakeKicker}>{t.fakeKicker}</span>
          <span className={s.fakeTitle}>{t.fakeTitle}</span>
          <span className={s.fakeRing} />
          <span className={s.fakeBar} />
          <span className={s.fakeBar} data-short="true" />
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- gallery */

type LiveToastKind = 'logged' | 'deleted' | 'error' | 'joining';

interface LiveToast {
  id: number;
  kind: LiveToastKind;
}

const DEMO_ORDER: LiveToastKind[] = ['logged', 'error', 'joining'];

const TOAST_COPY: Record<LiveToastKind, { tone: ToastTone; title: string; message: string; action: string }> = {
  logged: { tone: 'success', title: t.toastSuccess, message: t.toastSuccessMsg, action: t.undo },
  deleted: { tone: 'success', title: t.toastDeleted, message: t.toastDeletedMsg, action: t.undo },
  error: { tone: 'error', title: t.toastError, message: t.toastErrorMsg, action: t.retry },
  joining: { tone: 'info', title: t.toastInfo, message: t.toastInfoMsg, action: t.view },
};

export function ComponentGallery() {
  const [theme, setTheme] = useState<Theme>('light');

  // Interactive specimens
  const [filters, setFilters] = useState<Record<'done' | 'missed' | 'later', boolean>>({
    done: true,
    missed: false,
    later: false,
  });
  const [task, setTask] = useState('meal');
  const [tags, setTags] = useState<Array<'allergy' | 'grainFree'>>(['allergy', 'grainFree']);
  const [dockActive, setDockActive] = useState('today');

  // Live overlays
  const [liveSheet, setLiveSheet] = useState(false);
  const [liveDialog, setLiveDialog] = useState(false);
  const [toasts, setToasts] = useState<LiveToast[]>([]);
  const toastSeq = useRef(0);

  const pushToast = (kind: LiveToastKind) => {
    toastSeq.current += 1;
    const id = toastSeq.current;
    setToasts((list) => [...list.slice(-2), { id, kind }]);
    window.setTimeout(() => setToasts((list) => list.filter((item) => item.id !== id)), 5000);
  };
  const dropToast = (id: number) => setToasts((list) => list.filter((item) => item.id !== id));

  const staticSheetActions = (
    <>
      <Button variant="accent" size="lg" fullWidth iconLeft="check">
        {t.markDone}
      </Button>
      <Button variant="ghost" size="lg" fullWidth>
        {t.cancel}
      </Button>
    </>
  );

  return (
    <div className={s.root} data-theme={theme}>
      <div className={s.toolbar}>
        <div className={s.toolbarText}>
          <p className={s.eyebrow}>Preview</p>
          <p className={s.toolbarHint}>The theme swaps every token to its dark value. Each component has copy-ready usage code.</p>
        </div>
        <div className={s.controls}>
          <div className={s.control}>
            <span className={s.controlLabel} aria-hidden="true">
              Theme
            </span>
            <SegmentedControl
              className={s.controlSeg}
              label="Theme"
              surface="card"
              value={theme}
              onChange={(v) => setTheme(v as Theme)}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
            />
          </div>
        </div>
      </div>

      <nav className={s.index} aria-label="Components on this page">
        {SECTIONS.map(([id, name]) => (
          <a key={id} href={`#cmp-${id}`} className={s.indexLink}>
            {name}
          </a>
        ))}
      </nav>

      <p className={s.lede}>
        {withCode(
          'Import everything from `@/design-system/components`. The `state` prop (and `inline` on Sheet and Dialog) only forces a look for this page; leave it unset in product code.',
        )}
      </p>

      <div className={s.sections}>
        {/* ------------------------------------------------------------ Button */}
        <Section
          id="button"
          title="Button"
          intro="Pill buttons. One Pine Ink primary per view; Marigold only for the single care moment (log, add routine). Labels are verbs and wrap instead of truncating. sm keeps a 44px hit area; loading keeps focus and sets aria-busy."
        >
          {BUTTON_ROWS.map((row) => (
            <div key={row.variant} className={s.block}>
              <Subhead title={row.title} note={row.note} />
              <Grid min={170}>
                <Specimen label="Default">
                  <Button variant={row.variant} iconLeft={row.icon}>
                    {t[row.text]}
                  </Button>
                </Specimen>
                <Specimen label="Pressed">
                  <Button variant={row.variant} iconLeft={row.icon} state="pressed">
                    {t[row.text]}
                  </Button>
                </Specimen>
                <Specimen label="Focus">
                  <Button variant={row.variant} iconLeft={row.icon} state="focus">
                    {t[row.text]}
                  </Button>
                </Specimen>
                <Specimen label="Disabled">
                  <Button variant={row.variant} iconLeft={row.icon} disabled>
                    {t[row.text]}
                  </Button>
                </Specimen>
                <Specimen label="Loading">
                  <Button variant={row.variant} iconLeft={row.icon} loading loadingLabel={t.saving}>
                    {t[row.text]}
                  </Button>
                </Specimen>
              </Grid>
            </div>
          ))}
          <div className={s.block}>
            <Subhead title="Sizes and options" note="lg 56 · md 48 · sm 36. Icons sit left for actions, right for forward motion." />
            <Grid min={200}>
              <Specimen label="Size lg">
                <Button size="lg">{t.bookVet}</Button>
              </Specimen>
              <Specimen label="Size md">
                <Button size="md">{t.bookVet}</Button>
              </Specimen>
              <Specimen label="Size sm">
                <Button size="sm">{t.bookVet}</Button>
              </Specimen>
              <Specimen label="Icon left">
                <Button variant="accent" iconLeft="plus">
                  {t.addCare}
                </Button>
              </Specimen>
              <Specimen label="Icon right">
                <Button variant="secondary" iconRight="chevron-right">
                  {t.continue}
                </Button>
              </Specimen>
              <Specimen label="Full width" align="stretch">
                <Button size="lg" fullWidth iconRight="chevron-right">
                  {t.continue}
                </Button>
              </Specimen>
              <Specimen label="Long label wraps" align="stretch">
                <Button variant="secondary" fullWidth>
                  {t.longLabel}
                </Button>
              </Specimen>
            </Grid>
          </div>
        </Section>

        {/* --------------------------------------------------------- TextField */}
        <Section
          id="text-field"
          title="TextField"
          intro="Mono label above a white field on sage (sunken fill on a white card). Helper text explains; an error says how to fix it, in Persimmon with an icon, and sets aria-invalid. Input text is 16px so iOS never zooms."
        >
          <Grid min={240}>
            <Specimen label="Default" align="stretch">
              <TextField label={t.petName} placeholder={t.petNamePh} />
            </Specimen>
            <Specimen label="Focus" align="stretch">
              <TextField label={t.petName} placeholder={t.petNamePh} state="focus" />
            </Specimen>
            <Specimen label="Filled" align="stretch">
              <TextField label={t.email} type="email" autoComplete="off" defaultValue={t.emailVal} />
            </Specimen>
            <Specimen label="Error" align="stretch">
              <TextField label={t.phone} prefix="+880" type="tel" inputMode="numeric" defaultValue="1711-23" error={t.phoneErr} />
            </Specimen>
            <Specimen label="Disabled" align="stretch">
              <TextField label={t.clinicId} defaultValue={t.clinicIdVal} helper={t.clinicHelp} disabled />
            </Specimen>
            <Specimen label="Loading" align="stretch">
              <TextField label={t.username} prefix="@" autoComplete="off" defaultValue={t.usernameVal} loading loadingLabel={t.checking} />
            </Specimen>
            <Specimen label="Prefix · helper" align="stretch">
              <TextField label={t.phone} prefix="+880" type="tel" inputMode="numeric" placeholder="17XX-XXXXXX" helper={t.phoneHelp} />
            </Specimen>
            <Specimen label="Trailing icon" align="stretch">
              <TextField label={t.search} type="search" placeholder={t.searchPh} trailingIcon="search" />
            </Specimen>
            <Specimen label="On a card" align="stretch">
              <div className={s.miniCard}>
                <TextField label={t.petName} surface="card" defaultValue={t.petNameVal} />
              </div>
            </Specimen>
          </Grid>
        </Section>

        {/* ------------------------------------------------------------ Select */}
        <Section
          id="select"
          title="Select"
          intro="Select-only combobox for five or more options: arrow keys, Home/End, type-ahead, Enter to pick, Esc to close; focus never leaves the field. Fewer options: use a SegmentedControl or choice chips."
        >
          <Grid min={240}>
            <Specimen label="Closed · placeholder" align="stretch">
              <Select label={t.breed} options={BREED_OPTIONS} placeholder={t.breedPh} helper={t.breedHelp} />
            </Specimen>
            <Specimen label="Selected · try it" align="stretch">
              <Select label={t.breed} options={BREED_OPTIONS} placeholder={t.breedPh} defaultValue="british-shorthair" />
            </Specimen>
            <Specimen label="Open · listbox" align="stretch">
              <Select
                label={t.breed}
                options={BREED_OPTIONS}
                placeholder={t.breedPh}
                defaultValue="british-shorthair"
                open
                listboxPlacement="inline"
              />
            </Specimen>
            <Specimen label="Disabled" align="stretch">
              <Select label={t.breed} options={BREED_OPTIONS} defaultValue="persian" disabled />
            </Specimen>
            <Specimen label="Error" align="stretch">
              <Select label={t.breed} options={BREED_OPTIONS} placeholder={t.breedPh} error={t.breedErr} />
            </Specimen>
          </Grid>
        </Section>

        {/* -------------------------------------------------------------- Chip */}
        <Section
          id="chip"
          title="Chip"
          intro="Filter chips toggle on their own (aria-pressed). Choice chips pick one inside a radiogroup (arrow keys move the choice). Input chips hold values the person entered, each with a labelled remove button. 36px tall, 44px hit area."
        >
          <Grid min={190}>
            <Specimen label="Filter · default">
              <Chip>{t.later}</Chip>
            </Specimen>
            <Specimen label="Filter · selected · count">
              <Chip selected count={5}>
                {t.done}
              </Chip>
            </Specimen>
            <Specimen label="Filter · pressed">
              <Chip state="pressed" count={1}>
                {t.missed}
              </Chip>
            </Specimen>
            <Specimen label="Filter · focus">
              <Chip state="focus" count={1}>
                {t.missed}
              </Chip>
            </Specimen>
            <Specimen label="Filter · disabled">
              <Chip disabled count={0}>
                {t.later}
              </Chip>
            </Specimen>
            <Specimen label="With icon">
              <Chip icon="water" selected>
                {t.water}
              </Chip>
            </Specimen>
            <Specimen label="Input · pressed remove">
              <InputChip removeLabel={`${t.remove}: ${t.allergy}`} state="pressed">
                {t.allergy}
              </InputChip>
            </Specimen>
            <Specimen label="On a card">
              <div className={s.miniCard}>
                <div className={s.row}>
                  <Chip surface="card">{t.later}</Chip>
                  <Chip surface="card" selected count={5}>
                    {t.done}
                  </Chip>
                </div>
              </div>
            </Specimen>
          </Grid>
          <Grid min={300}>
            <Specimen label="Filter group · try it" align="stretch">
              <ChipGroup label={t.filterLog}>
                {(['done', 'missed', 'later'] as const).map((key) => (
                  <Chip
                    key={key}
                    selected={filters[key]}
                    count={key === 'done' ? 5 : key === 'missed' ? 1 : 2}
                    onClick={() => setFilters((f) => ({ ...f, [key]: !f[key] }))}
                  >
                    {t[key]}
                  </Chip>
                ))}
              </ChipGroup>
            </Specimen>
            <Specimen label="Choice · radiogroup · try it" align="stretch">
              <ChipGroup label={t.taskType} type="radio">
                {TASK_CHIPS.map((chip) => (
                  <Chip
                    key={chip.value}
                    kind="choice"
                    icon={chip.icon}
                    selected={task === chip.value}
                    onClick={() => setTask(chip.value)}
                  >
                    {t[chip.text]}
                  </Chip>
                ))}
              </ChipGroup>
            </Specimen>
            <Specimen label="Input · removable · try it" align="stretch">
              <ChipGroup label={t.allergy}>
                {tags.map((tag) => (
                  <InputChip
                    key={tag}
                    removeLabel={`${t.remove}: ${t[tag]}`}
                    onRemove={() => setTags((list) => list.filter((x) => x !== tag))}
                  >
                    {t[tag]}
                  </InputChip>
                ))}
                {tags.length === 0 && (
                  <Button variant="ghost" size="sm" iconLeft="refresh" onClick={() => setTags(['allergy', 'grainFree'])}>
                    {t.reset}
                  </Button>
                )}
              </ChipGroup>
            </Specimen>
          </Grid>
        </Section>

        {/* -------------------------------------------------------------- Card */}
        <Section
          id="card"
          title="Card"
          intro="White on sage. Lilac belongs to Sense (AI) only; a Persimmon edge marks an overdue record and nothing else. Link cards put the link on the title and stretch it over the card, so a button inside still works on its own."
        >
          <Grid min={260}>
            <Specimen label="Surface · action" align="stretch">
              <Card
                kicker={t.surfaceKicker}
                kickerIcon="clock"
                title={t.surfaceTitle}
                action={
                  <Button size="sm" iconLeft="check">
                    {t.markDone}
                  </Button>
                }
              >
                {t.surfaceBody}
              </Card>
            </Specimen>
            <Specimen label="Photo" align="stretch">
              <Card variant="photo" media={{ src: '/photos/pet-lalu.jpg', alt: t.photoAlt }} kicker={t.photoKicker} title={t.photoTitle}>
                {t.photoBody}
              </Card>
            </Specimen>
            <Specimen label="Sense · AI" align="stretch">
              <Card
                variant="sense"
                kicker={t.senseKicker}
                title={t.senseTitle}
                action={
                  <Button size="sm" iconRight="chevron-right">
                    {t.open}
                  </Button>
                }
              >
                {t.senseBody}
              </Card>
            </Specimen>
            <Specimen label="Record alert" align="stretch">
              <Card
                variant="alert"
                kicker={t.alertKicker}
                title={t.alertTitle}
                action={
                  <Button size="sm" iconLeft="plus">
                    {t.logNow}
                  </Button>
                }
              >
                {t.alertBody}
              </Card>
            </Specimen>
            <Specimen label="Stat" align="stretch">
              <Card
                variant="stat"
                kicker={t.statKicker}
                kickerIcon="weight"
                stat={{ value: t.statValue, unit: t.statUnit, delta: t.statDelta }}
              />
            </Specimen>
            <Specimen label="Link · try it" align="stretch">
              <Card href="#cmp-card" kicker={t.linkKicker} kickerIcon="passport" title={t.linkTitle}>
                {t.linkBody}
              </Card>
            </Specimen>
            <Specimen label="Pressed" align="stretch">
              <Card href="#cmp-card" kicker={t.linkKicker} kickerIcon="passport" title={t.linkTitle} state="pressed">
                {t.linkBody}
              </Card>
            </Specimen>
            <Specimen label="Focus" align="stretch">
              <Card href="#cmp-card" kicker={t.linkKicker} kickerIcon="passport" title={t.linkTitle} state="focus">
                {t.linkBody}
              </Card>
            </Specimen>
            <Specimen label="Loading" align="stretch">
              <Card kicker={t.surfaceKicker} title={t.surfaceTitle} loading loadingLabel={t.loading} />
            </Specimen>
          </Grid>
        </Section>

        {/* ----------------------------------------------------------- ListRow */}
        <Section
          id="list-row"
          title="ListRow"
          intro="Records, settings and people inside a white ListGroup. The whole row is the target (60px); switch rows toggle from anywhere on the row. Trailing values use the mono record voice."
        >
          <Grid min={280}>
            <Specimen label="Icon · chevron" align="stretch">
              <ListGroup>
                <ListRow icon="syringe" iconTone="care" title={t.vaccines} subtitle={t.vaccinesSub} onClick={noop} />
              </ListGroup>
            </Specimen>
            <Specimen label="Avatar · value" align="stretch">
              <ListGroup>
                <ListRow avatar={{ src: '/photos/pet-mishti.jpg' }} title={t.mishti} subtitle={t.mishtiSub} value={t.weightVal} />
              </ListGroup>
            </Specimen>
            <Specimen label="Switch · try it" align="stretch">
              <ListGroup>
                <ListRow icon="bell" title={t.reminders} subtitle={t.remindersSub} trailing="switch" defaultChecked />
              </ListGroup>
            </Specimen>
            <Specimen label="Overdue tone" align="stretch">
              <ListGroup>
                <ListRow icon="pill" iconTone="danger" title={t.deworming} subtitle={t.dewormingSub} onClick={noop} />
              </ListGroup>
            </Specimen>
            <Specimen label="Pressed" align="stretch">
              <ListGroup>
                <ListRow icon="doc" title={t.records} subtitle={t.recordsSub} onClick={noop} state="pressed" />
              </ListGroup>
            </Specimen>
            <Specimen label="Focus" align="stretch">
              <ListGroup>
                <ListRow icon="doc" title={t.records} subtitle={t.recordsSub} onClick={noop} state="focus" />
              </ListGroup>
            </Specimen>
            <Specimen label="Disabled" align="stretch">
              <ListGroup>
                <ListRow icon="lock" title={t.exportRecords} subtitle={t.exportSub} onClick={noop} disabled />
              </ListGroup>
            </Specimen>
            <Specimen label="Grouped" align="stretch">
              <ListGroup>
                <ListRow avatar={{ src: '/photos/owner-nusrat.jpg' }} title={t.owner} subtitle={t.ownerSub} onClick={noop} />
                <ListRow icon="syringe" iconTone="care" title={t.vaccines} subtitle={t.vaccinesSub} onClick={noop} />
                <ListRow icon="bell" title={t.reminders} trailing="switch" />
              </ListGroup>
            </Specimen>
          </Grid>
        </Section>

        {/* ------------------------------------------------------------ Switch */}
        <Section
          id="switch"
          title="Switch"
          intro="Immediate on/off settings (role=switch). The thumb shows a check when on, so the state never depends on colour alone. Pair it with a visible label or a ListRow."
        >
          <Grid min={150}>
            <Specimen label="Off">
              <Switch aria-label={t.switchLabel} />
            </Specimen>
            <Specimen label="On">
              <Switch aria-label={t.switchLabel} defaultChecked />
            </Specimen>
            <Specimen label="Pressed">
              <Switch aria-label={t.switchLabel} defaultChecked state="pressed" />
            </Specimen>
            <Specimen label="Focus">
              <Switch aria-label={t.switchLabel} state="focus" />
            </Specimen>
            <Specimen label="Disabled · off">
              <Switch aria-label={t.switchLabel} disabled />
            </Specimen>
            <Specimen label="Disabled · on">
              <Switch aria-label={t.switchLabel} defaultChecked disabled />
            </Specimen>
          </Grid>
          <Grid min={300}>
            <Specimen label="With label · try it">
              <Switch label={t.switchLabel} defaultChecked />
            </Specimen>
          </Grid>
        </Section>

        {/* -------------------------------------------------------------- Tabs */}
        <Section
          id="tabs"
          title="Tabs"
          intro="Segmented control picks one of two to four short options (radiogroup; sunken track on a card, white on sage). Underline tabs switch between views of one subject (tablist; arrow keys, Home/End)."
        >
          <Grid min={280}>
            <Specimen label="Segmented · on a card · try it" align="stretch">
              <div className={s.miniCard}>
                <div className={s.labelRow}>
                  <span className={s.rowLabel}>{t.repeat}</span>
                  <SegmentedControl
                    label={t.repeat}
                    defaultValue="daily"
                    options={[
                      { value: 'daily', label: t.daily },
                      { value: 'weekly', label: t.weekly },
                      { value: 'custom', label: t.custom },
                    ]}
                  />
                </div>
              </div>
            </Specimen>
            <Specimen label="Segmented · focus" align="stretch">
              <div className={s.miniCard}>
                <SegmentedControl
                  label={t.repeat}
                  defaultValue="weekly"
                  state="focus"
                  options={[
                    { value: 'daily', label: t.daily },
                    { value: 'weekly', label: t.weekly },
                    { value: 'custom', label: t.custom },
                  ]}
                />
              </div>
            </Specimen>
            <Specimen label="Segmented · on canvas" align="stretch">
              <SegmentedControl
                label={t.gender}
                surface="canvas"
                defaultValue="female"
                options={[
                  { value: 'female', label: t.female },
                  { value: 'male', label: t.male },
                  { value: 'unsure', label: t.unsure },
                ]}
              />
            </Specimen>
            <Specimen label="Underline · panels · try it" align="stretch">
              <Tabs
                label={t.profileTabs}
                items={[
                  { value: 'overview', label: t.overview, content: <p className={s.panelText}>{t.overviewBody}</p> },
                  { value: 'health', label: t.health, count: 1, content: <p className={s.panelText}>{t.healthBody}</p> },
                  { value: 'records', label: t.history, count: 12, content: <p className={s.panelText}>{t.historyBody}</p> },
                ]}
              />
            </Specimen>
            <Specimen label="Underline · focus" align="stretch">
              <Tabs
                label={t.profileTabs}
                defaultValue="health"
                state="focus"
                items={[
                  { value: 'overview', label: t.overview },
                  { value: 'health', label: t.health, count: 1 },
                  { value: 'records', label: t.history, count: 12 },
                ]}
              />
            </Specimen>
          </Grid>
        </Section>

        {/* --------------------------------------------------------- BottomNav */}
        <Section
          id="bottom-nav"
          title="BottomNav"
          intro="Floating Pine Ink dock with five destinations. The current one gets the Marigold pill and its label; the others are icon-only with an accessible name. Badges are Persimmon and spoken as part of the name."
        >
          <Grid min={360}>
            <Specimen label="Today active · badges · try it">
              <div className={s.dockStage}>
                <BottomNav
                  items={NAV_ITEMS}
                  activeKey={dockActive}
                  onSelect={(key) => setDockActive(key)}
                  position="static"
                  label={t.mainNav}
                />
              </div>
            </Specimen>
            <Specimen label="Sense active · focus on Shop">
              <div className={s.dockStage}>
                <BottomNav
                  items={NAV_ITEMS}
                  activeKey="sense"
                  position="static"
                  label={t.mainNav}
                  forced={{ key: 'shop', state: 'focus' }}
                />
              </div>
            </Specimen>
          </Grid>
        </Section>

        {/* ------------------------------------------------------------- Sheet */}
        <Section
          id="sheet"
          title="Sheet"
          intro="Bottom sheet for a focused task over the current screen. Built on the native dialog element: focus is contained, Esc and the scrim close it, focus returns to the trigger. Main action first, stacked full width."
          actions={
            <Button variant="secondary" size="sm" iconLeft="play" onClick={() => setLiveSheet(true)}>
              Open live sheet
            </Button>
          }
        >
          <Grid min={360}>
            <Specimen label="Inline specimen · open">
              <Phone>
                <Sheet
                  inline
                  open
                  onClose={noop}
                  kicker={t.sheetKicker}
                  title={t.sheetTitle}
                  description={t.sheetBody}
                  closeLabel={t.close}
                  actions={staticSheetActions}
                >
                  <TextField label={t.note} surface="card" placeholder={t.notePh} />
                </Sheet>
              </Phone>
            </Specimen>
          </Grid>
        </Section>

        {/* ------------------------------------------------------------ Dialog */}
        <Section
          id="dialog"
          title="Dialog"
          intro="Short confirmations only; anything with inputs belongs in a Sheet. Destructive dialogs use the Persimmon button and role alertdialog, and start focus on the safe choice."
          actions={
            <Button variant="secondary" size="sm" iconLeft="play" onClick={() => setLiveDialog(true)}>
              Open live dialog
            </Button>
          }
        >
          <Grid min={360}>
            <Specimen label="Default">
              <Phone>
                <Dialog
                  inline
                  open
                  icon="bell"
                  title={t.dlgTitle}
                  primaryAction={{ label: t.turnOn }}
                  secondaryAction={{ label: t.notNow }}
                >
                  {t.dlgBody}
                </Dialog>
              </Phone>
            </Specimen>
            <Specimen label="Destructive">
              <Phone>
                <Dialog
                  inline
                  open
                  tone="danger"
                  icon="trash"
                  title={t.delTitle}
                  primaryAction={{ label: t.del }}
                  secondaryAction={{ label: t.keep }}
                >
                  {t.delBody}
                </Dialog>
              </Phone>
            </Specimen>
          </Grid>
        </Section>

        {/* ------------------------------------------------------------- Toast */}
        <Section
          id="toast"
          title="Toast"
          intro="Brief, calm feedback on the inverse surface, just above the dock. Success and info are announced politely, errors assertively. One action at most; never the only place an error is explained."
          actions={
            <Button variant="secondary" size="sm" iconLeft="play" onClick={() => pushToast(DEMO_ORDER[toastSeq.current % DEMO_ORDER.length])}>
              Show live toast
            </Button>
          }
        >
          <Grid min={320}>
            <Specimen label="Success · action" align="stretch">
              <Toast tone="success" live="off" animate={false} title={t.toastSuccess} message={t.toastSuccessMsg} action={{ label: t.undo }} />
            </Specimen>
            <Specimen label="Error · retry" align="stretch">
              <Toast tone="error" live="off" animate={false} title={t.toastError} message={t.toastErrorMsg} action={{ label: t.retry }} />
            </Specimen>
            <Specimen label="Info" align="stretch">
              <Toast tone="info" live="off" animate={false} title={t.toastInfo} message={t.toastInfoMsg} />
            </Specimen>
            <Specimen label="Action · dismiss" align="stretch">
              <Toast
                tone="success"
                live="off"
                animate={false}
                title={t.toastBooked}
                action={{ label: t.view }}
                onDismiss={noop}
                dismissLabel={t.dismiss}
              />
            </Specimen>
          </Grid>
          <Grid min={360}>
            <Specimen label="In context · above the dock">
              <Phone>
                <ToastRegion position="absolute" style={{ bottom: 100 }} label={t.notifications}>
                  <Toast tone="success" live="off" animate={false} title={t.toastSuccess} message={t.toastSuccessMsg} action={{ label: t.undo }} />
                </ToastRegion>
                <div className={s.phoneDock}>
                  <BottomNav items={NAV_ITEMS} activeKey="today" position="static" label={t.mainNav} />
                </div>
              </Phone>
            </Specimen>
          </Grid>
        </Section>

        {/* -------------------------------------------------------- EmptyState */}
        <Section
          id="empty-state"
          title="EmptyState"
          intro="A species illustration, one sentence and one next step. The illustration is decorative; the title carries the meaning. Pick the species of the pet in view."
        >
          <Grid min={260}>
            <Specimen label="Dog · CTA">
              <EmptyState
                src="/design-system/species/dog.svg"
                title={t.emptyTitle}
                titleAs="p"
                text={t.emptyText}
                action={
                  <Button variant="accent" iconLeft="plus">
                    {t.addCare}
                  </Button>
                }
              />
            </Specimen>
            <Specimen label="Bird · secondary CTA">
              <EmptyState
                src="/design-system/species/bird.svg"
                title={t.emptyBirdTitle}
                titleAs="p"
                text={t.emptyBirdText}
                action={
                  <Button variant="secondary" iconLeft="doc-add">
                    {t.addRecord}
                  </Button>
                }
              />
            </Specimen>
            <Specimen label="Fish · framed">
              <EmptyState
                framed
                src="/design-system/species/fish.svg"
                title={t.emptyCartTitle}
                titleAs="p"
                text={t.emptyCartText}
                action={
                  <Button variant="ghost" iconRight="chevron-right">
                    {t.browse}
                  </Button>
                }
              />
            </Specimen>
          </Grid>
        </Section>

        {/* ---------------------------------------------------------- Skeleton */}
        <Section
          id="skeleton"
          title="Skeleton"
          intro="Placeholders shaped like the content they replace, on the sunken fill. The shimmer stops entirely under prefers-reduced-motion; screen readers hear a single Loading status."
        >
          <Grid min={260}>
            <Specimen label="Row" align="stretch">
              <ListGroup>
                <Skeleton variant="row" label={t.loading} />
                <Skeleton variant="row" label={t.loading} />
              </ListGroup>
            </Specimen>
            <Specimen label="Card" align="stretch">
              <Skeleton variant="card" lines={2} label={t.loading} />
            </Specimen>
            <Specimen label="Text lines" align="stretch">
              <div className={s.stack} role="status">
                <span className={s.srOnly}>{t.loading}</span>
                <Skeleton variant="text" width="80%" />
                <Skeleton variant="text" width="100%" />
                <Skeleton variant="text" width="56%" />
              </div>
            </Specimen>
            <Specimen label="Primitives">
              <div className={s.row}>
                <Skeleton variant="circle" width={48} height={48} />
                <Skeleton variant="block" width={120} height={72} />
              </div>
            </Specimen>
          </Grid>
        </Section>
      </div>

      {/* Live overlays: real modals and a real live region. */}
      <div>
        <Sheet
          open={liveSheet}
          onClose={() => setLiveSheet(false)}
          kicker={t.sheetKicker}
          title={t.sheetTitle}
          description={t.sheetBody}
          closeLabel={t.close}
          actions={
            <>
              <Button
                variant="accent"
                size="lg"
                fullWidth
                iconLeft="check"
                onClick={() => {
                  setLiveSheet(false);
                  pushToast('logged');
                }}
              >
                {t.markDone}
              </Button>
              <Button variant="ghost" size="lg" fullWidth onClick={() => setLiveSheet(false)}>
                {t.cancel}
              </Button>
            </>
          }
        >
          <TextField label={t.note} surface="card" placeholder={t.notePh} />
        </Sheet>
        <Dialog
          open={liveDialog}
          onClose={() => setLiveDialog(false)}
          tone="danger"
          icon="trash"
          title={t.delTitle}
          primaryAction={{
            label: t.del,
            onClick: () => {
              setLiveDialog(false);
              pushToast('deleted');
            },
          }}
          secondaryAction={{ label: t.keep, onClick: () => setLiveDialog(false) }}
        >
          {t.delBody}
        </Dialog>
        <ToastRegion label={t.notifications}>
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              tone={TOAST_COPY[toast.kind].tone}
              live="off"
              title={TOAST_COPY[toast.kind].title}
              message={TOAST_COPY[toast.kind].message}
              action={{ label: TOAST_COPY[toast.kind].action, onClick: () => dropToast(toast.id) }}
              onDismiss={() => dropToast(toast.id)}
              dismissLabel={t.dismiss}
            />
          ))}
        </ToastRegion>
      </div>
    </div>
  );
}
