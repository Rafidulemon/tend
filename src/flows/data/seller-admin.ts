import type { Flow } from '../types';

/*
 * KAN-95 · Seller app (phone) and Admin Panel (desktop) flows.
 * No hi-fi exists for either product yet — these flows come first.
 *
 * Story dates use the real 2026 calendar:
 *   - Paws & Claws signs up and is approved, and Dr. Farhana is verified, on Sun 4 Oct 2026
 *     (so the shop has sales history by December).
 *   - Orders, payouts and the refund happen around Sun 6 Dec 2026.
 *   - Nusrat's order PWL-20481 (৳4,920, bKash) matches the hi-fi Cart / Checkout / OrderTracking screens.
 * Commission rates (10% most categories, 12% toys & accessories) are placeholders until KAN-129 decides.
 */

type Edge = Flow['edges'][number];

const H = (from: string, to: string, label?: string): Edge => (label ? { from, to, label, path: 'happy' } : { from, to, path: 'happy' });
const A = (from: string, to: string, label?: string): Edge => (label ? { from, to, label, path: 'alt' } : { from, to, path: 'alt' });
const X = (from: string, to: string, label?: string): Edge => (label ? { from, to, label, path: 'error' } : { from, to, path: 'error' });

/** Pawly Seller app bottom navigation. */
const SELLER_TABS = ['Home', 'Orders', 'Products', 'Payouts', 'Store'];
const sellerTabs = (active: number) => ({ items: SELLER_TABS, active });

/** Pawly Admin Panel sidebar. */
const ADMIN_NAV = ['Dashboard', 'Vets', 'Sellers', 'Orders', 'Refunds', 'Support', 'Payouts', 'Audit log', 'Settings'] as const;
type AdminSection = (typeof ADMIN_NAV)[number];
const nav = (section: AdminSection) => ({ items: [...ADMIN_NAV], active: ADMIN_NAV.indexOf(section) });

export const sellerAdminFlows: Flow[] = [
  /* ================================================================== */
  /* 1 · Seller onboarding and KYC                                       */
  /* ================================================================== */
  {
    id: 'seller-onboarding',
    role: 'seller',
    title: 'Onboarding and KYC',
    summary:
      'Kamrul signs Paws & Claws up in the Seller app, uploads KYC documents and a payout account, waits for Pawly’s approval, then sets up his store.',
    actor: 'Kamrul Hasan, owner of Paws & Claws Pet Shop, Dhanmondi',
    device: 'phone',
    entry: [
      'Pawly Seller app, first open (App Store / Google Play)',
      '“Sell on Pawly” link on the Pawly website',
      'Invite SMS from the Pawly partnerships team',
    ],
    success: 'Paws & Claws is approved, the store profile is set up and Kamrul is prompted to add his first product.',
    tickets: ['KAN-98', 'KAN-128', 'KAN-151', 'KAN-129', 'KAN-178'],
    start: 'phone',
    nodes: [
      {
        id: 'phone',
        kind: 'screen',
        title: 'Sell on Pawly — phone number',
        purpose: 'Kamrul enters his mobile number to start a seller account.',
        notes: [
          'Bangladesh numbers only: +880 is fixed, 10 digits after it; “Send code” stays disabled until the number is valid.',
          'The “have these ready” list sets expectations so nobody stalls halfway looking for a document.',
          'If the number already has a seller account, the code logs in instead of signing up.',
          'The Seller Agreement (commission, payouts, returns) opens in a sheet from the checkbox label.',
        ],
        blocks: [
          { t: 'image', label: 'Pawly Seller logo', h: 56 },
          { t: 'heading', text: 'Sell on Pawly', sub: 'Reach pet parents across Dhaka. Setup takes about 10 minutes.' },
          { t: 'input', label: 'Mobile number', value: '+880 1819-552047', hint: 'We’ll text you a 6-digit code' },
          { t: 'text', text: 'Have these ready:' },
          {
            t: 'list',
            items: [
              'Trade licence',
              'Owner NID, front and back',
              'TIN or BIN certificate, if you have one',
              'A photo of your shop front',
              'bKash / Nagad merchant number or bank account',
            ],
          },
          { t: 'check', label: 'I agree to the Pawly Seller Agreement', checked: true },
          { t: 'button', label: 'Send code', to: 'otp' },
          { t: 'link', label: 'Already selling on Pawly? Log in', align: 'center' },
        ],
      },
      {
        id: 'otp',
        kind: 'screen',
        title: 'Verify phone',
        purpose: 'Kamrul types the 6-digit code sent by SMS.',
        notes: [
          'Auto-fills from the SMS on Android; paste works on iOS.',
          'Wrong code: “That code didn’t match — 4 tries left”. After 5 wrong tries, wait 15 minutes.',
          'Resend unlocks after 60 s; a code expires after 5 minutes.',
        ],
        blocks: [
          { t: 'appbar', title: 'Verify your number', backTo: 'phone' },
          { t: 'heading', text: 'Enter the 6-digit code', sub: 'Sent by SMS to +880 1819-552047' },
          { t: 'otp', length: 6, filled: 6 },
          { t: 'link', label: 'Resend code in 0:42', align: 'center' },
          { t: 'button', label: 'Verify', to: 'otp-check' },
        ],
      },
      { id: 'otp-check', kind: 'decision', title: 'Code correct?' },
      {
        id: 'business',
        kind: 'screen',
        title: 'Business details',
        purpose: 'Kamrul describes his shop: name, type, address and what he sells.',
        notes: [
          'Business type changes the next step: a pharmacy also uploads a DGDA drug licence (open question).',
          'The address is the courier pickup point; “Area” decides the Pawly Express pickup slots.',
          'Categories decide which category tree Add product offers; editable later in Store.',
          'Progress saves after every step — reopening the app resumes here.',
        ],
        blocks: [
          { t: 'appbar', title: 'Set up your shop' },
          { t: 'progress', step: 1, total: 4, label: 'Business' },
          { t: 'input', label: 'Shop name', value: 'Paws & Claws Pet Shop' },
          { t: 'chips', label: 'Business type', items: ['Pet shop', 'Brand', 'Pharmacy'], selected: [0] },
          { t: 'input', label: 'Owner name (as on NID)', value: 'Kamrul Hasan' },
          { t: 'input', label: 'Shop address', value: 'House 14, Road 9/A, Dhanmondi, Dhaka 1209' },
          { t: 'select', label: 'Area', value: 'Dhanmondi' },
          {
            t: 'chips',
            label: 'What you sell',
            items: ['Food', 'Treats', 'Litter', 'Health & dental', 'Grooming', 'Toys & accessories'],
            selected: [0, 1, 2, 3, 5],
          },
          { t: 'button', label: 'Continue', to: 'kyc' },
        ],
      },
      {
        id: 'kyc',
        kind: 'screen',
        title: 'KYC documents',
        purpose: 'Kamrul photographs his trade licence, NID, TIN/BIN and shop front.',
        notes: [
          'Camera opens with a document frame; a blur and glare check runs on the phone (“Looks blurry — retake?”) but never blocks.',
          'Required: trade licence, NID front and back, shop photo. TIN / BIN is optional.',
          'Each upload shows progress and can be replaced; files are encrypted and visible only to Pawly ops.',
          'Upload rows are at least 44 px tall and carry a text label, not just an icon.',
        ],
        blocks: [
          { t: 'appbar', title: 'Set up your shop', backTo: 'business' },
          { t: 'progress', step: 2, total: 4, label: 'Documents' },
          { t: 'heading', text: 'Verify your business', sub: 'Clear photos, all four corners in frame.' },
          { t: 'upload', label: 'Trade licence', file: 'trade-licence.jpg', status: 'uploaded', hint: 'TRAD/DNCC/045812/2026' },
          { t: 'upload', label: 'Owner NID — front', file: 'nid-front.jpg', status: 'uploaded' },
          { t: 'upload', label: 'Owner NID — back', file: 'nid-back.jpg', status: 'uploaded' },
          { t: 'upload', label: 'TIN or BIN certificate', status: 'empty', hint: 'Optional' },
          { t: 'upload', label: 'Shop front photo', file: 'shop-front.jpg', status: 'uploaded', hint: 'Signboard visible' },
          { t: 'button', label: 'Continue', to: 'payout' },
        ],
      },
      {
        id: 'payout',
        kind: 'screen',
        title: 'Payout account',
        purpose: 'Kamrul chooses where Pawly sends his money.',
        notes: [
          'The account name must match the trade licence or the owner’s NID — a mismatch is the most common reason payouts fail.',
          'Bank option asks for bank, branch, account name, account number and routing number (BEFTN).',
          'Saved numbers are masked everywhere (··2047). Changing the account later needs a new OTP and a Pawly re-check.',
        ],
        blocks: [
          { t: 'appbar', title: 'Set up your shop', backTo: 'kyc' },
          { t: 'progress', step: 3, total: 4, label: 'Payout' },
          { t: 'heading', text: 'Where should we pay you?' },
          { t: 'check', label: 'bKash merchant', radio: true, checked: true },
          { t: 'check', label: 'Nagad merchant', radio: true },
          { t: 'check', label: 'Bank account', radio: true },
          { t: 'input', label: 'bKash merchant number', value: '+880 1819-552047' },
          { t: 'input', label: 'Account name', value: 'Paws & Claws Pet Shop', hint: 'Exactly as registered with bKash' },
          { t: 'banner', text: 'The name must match your trade licence or your NID, or payouts can’t be sent.', tone: 'info' },
          { t: 'button', label: 'Continue', to: 'review' },
        ],
      },
      {
        id: 'review',
        kind: 'screen',
        title: 'Review and submit',
        purpose: 'Kamrul checks everything once and submits it for review.',
        notes: [
          'Each section links back to its step; answers are kept.',
          'Submit is disabled until every required item is present.',
          'After submitting, details lock until Pawly replies, so nothing changes mid-review.',
        ],
        blocks: [
          { t: 'appbar', title: 'Set up your shop', backTo: 'payout' },
          { t: 'progress', step: 4, total: 4, label: 'Review' },
          {
            t: 'kv',
            title: 'Business',
            items: [
              { k: 'Shop', v: 'Paws & Claws Pet Shop' },
              { k: 'Type', v: 'Pet shop' },
              { k: 'Address', v: 'House 14, Road 9/A, Dhanmondi' },
              { k: 'Sells', v: 'Food, treats, litter, health & dental, toys & accessories' },
            ],
          },
          { t: 'link', label: 'Edit business details', to: 'business' },
          {
            t: 'kv',
            title: 'Documents',
            items: [
              { k: 'Trade licence', v: 'Uploaded' },
              { k: 'NID front and back', v: 'Uploaded' },
              { k: 'TIN / BIN', v: 'Not added (optional)' },
              { k: 'Shop photo', v: 'Uploaded' },
            ],
          },
          {
            t: 'kv',
            title: 'Payout',
            items: [
              { k: 'bKash merchant', v: '··2047' },
              { k: 'Account name', v: 'Paws & Claws Pet Shop' },
            ],
          },
          { t: 'check', label: 'These details are true and I accept the Seller Agreement', checked: true },
          { t: 'button', label: 'Submit for review', to: 'auto-check' },
        ],
      },
      {
        id: 'auto-check',
        kind: 'system',
        title: 'Automatic document check',
        note: 'Checks every file is readable (blur, glare), reads the licence number and expiry date, and looks for a duplicate phone, NID or licence. Pass → admin review queue; fail → ask for a new photo.',
      },
      {
        id: 'status',
        kind: 'screen',
        title: 'Application status',
        purpose: 'Kamrul sees that his application is in review and what comes next.',
        notes: [
          'States: Submitted → In review → Approved / Needs changes / Rejected — the same screen shows each one.',
          'Push and SMS on every change; the app opens here until the shop is approved.',
          'While in review Kamrul can draft products but not publish them (open question).',
        ],
        blocks: [
          { t: 'appbar', title: 'Application' },
          { t: 'heading', text: 'Thanks, Kamrul — we’re on it', sub: 'Most shops hear back within 1 working day.' },
          {
            t: 'timeline',
            items: [
              { title: 'Submitted', sub: 'Sun 4 Oct, 11:42', done: true },
              { title: 'In review', sub: 'Pawly is checking your documents', current: true },
              { title: 'Approved', sub: 'Set up your store and add products' },
            ],
          },
          { t: 'text', text: 'We’ll send a notification and an SMS as soon as there’s news.', muted: true },
          { t: 'button', label: 'Got it', to: 'admin-approval' },
          { t: 'link', label: 'Questions? Chat with Pawly support', align: 'center' },
        ],
      },
      {
        id: 'admin-approval',
        kind: 'handoff',
        title: 'Pawly ops reviews the application',
        flow: 'admin-approve-seller',
        note: 'Sharmin Akter checks the licence, NID, payout account name and shop photo, then approves, asks for changes or rejects.',
      },
      { id: 'outcome', kind: 'decision', title: 'Pawly’s decision?' },
      {
        id: 'push-approved',
        kind: 'system',
        title: 'Approval push + SMS',
        note: '“Paws & Claws is approved on Pawly.” Commission rates set by ops are saved; product publishing unlocks.',
      },
      {
        id: 'needs-changes',
        kind: 'screen',
        title: 'Fix a document',
        purpose: 'Kamrul re-uploads the one document that couldn’t be accepted.',
        notes: [
          'Only flagged items reopen; everything else stays as submitted.',
          'Reasons come from templates: blurry, expired (shows the date), name doesn’t match, wrong document.',
          'Expired copy: “Your trade licence expired on 30 Jun 2026 — upload the renewed one.”',
          'Resubmitting runs the same auto-check and returns to the front of the review queue.',
        ],
        blocks: [
          { t: 'appbar', title: 'Application' },
          { t: 'banner', text: 'One document needs a new photo. Everything else looks good.', tone: 'warning' },
          {
            t: 'upload',
            label: 'Trade licence',
            file: 'trade-licence.jpg',
            status: 'error',
            hint: 'Blurry — we couldn’t read the licence number or expiry date.',
          },
          { t: 'text', text: 'Tip: lay it flat in daylight, no flash, all four corners in frame.', muted: true },
          {
            t: 'buttons',
            items: [
              { label: 'Take photo', kind: 'secondary' },
              { label: 'Choose from gallery', kind: 'secondary' },
            ],
          },
          { t: 'button', label: 'Resubmit', to: 'auto-check' },
        ],
      },
      { id: 'rejected', kind: 'end', title: 'Rejected — reason sent by SMS', outcome: 'stop' },
      {
        id: 'store-setup',
        kind: 'screen',
        title: 'Store profile + first product',
        purpose: 'Kamrul finishes his public store page and is prompted to add a first product.',
        notes: [
          'Logo and cover are optional; the cover defaults to the shop-front photo from KYC.',
          'Opening hours drive the order-acceptance timer (orders after closing wait until opening).',
          'The store is visible to shoppers once it has 1 live product.',
        ],
        tabbar: sellerTabs(4),
        blocks: [
          { t: 'banner', text: 'You’re approved! Paws & Claws can start selling.', tone: 'success' },
          { t: 'image', label: 'Cover photo', h: 96 },
          { t: 'image', label: 'Logo', h: 56, round: true },
          { t: 'input', label: 'Store name', value: 'Paws & Claws Pet Shop' },
          {
            t: 'textarea',
            label: 'About the shop',
            value: 'Family-run pet shop in Dhanmondi. Cat and dog food, litter, toys and everyday health basics.',
          },
          { t: 'input', label: 'Opening hours', value: 'Sat–Thu 10:00–21:00, Fri 15:00–21:00' },
          { t: 'empty', title: 'No products yet', text: 'Add your first product — it takes under 2 minutes.', action: 'Add product', to: 'first-product' },
          { t: 'link', label: 'I’ll do it later', align: 'center', to: 'store-live' },
        ],
      },
      {
        id: 'first-product',
        kind: 'handoff',
        title: 'Add the first product',
        flow: 'seller-add-product',
        note: 'Opens Add product with the store’s categories pre-selected.',
      },
      { id: 'store-live', kind: 'end', title: 'Store set up, ready to sell', outcome: 'success' },
    ],
    edges: [
      H('phone', 'otp', 'Send code'),
      H('otp', 'otp-check', 'Verify'),
      A('otp', 'phone', 'Change number'),
      H('otp-check', 'business', 'Correct'),
      X('otp-check', 'otp', 'Wrong or expired code'),
      H('business', 'kyc'),
      A('kyc', 'business', 'Back'),
      H('kyc', 'payout'),
      A('payout', 'kyc', 'Back'),
      H('payout', 'review'),
      A('review', 'payout', 'Back'),
      H('review', 'auto-check', 'Submit'),
      A('review', 'business', 'Edit'),
      H('auto-check', 'status', 'Readable and valid'),
      X('auto-check', 'needs-changes', 'Blurry or expired'),
      H('status', 'admin-approval'),
      H('admin-approval', 'outcome'),
      H('outcome', 'push-approved', 'Approved'),
      X('outcome', 'needs-changes', 'Needs changes'),
      X('outcome', 'rejected', 'Rejected'),
      A('needs-changes', 'auto-check', 'Resubmit'),
      H('push-approved', 'store-setup'),
      H('store-setup', 'first-product', 'Add product'),
      A('store-setup', 'store-live', 'Later'),
      H('first-product', 'store-live'),
    ],
    questions: [
      {
        ticket: 'KAN-128',
        owner: 'Azmir',
        question:
          'Which KYC documents are mandatory for each business type? Is TIN/BIN ever required, does a pharmacy need a DGDA drug licence, does a brand need a distributor letter?',
        why: 'Decides the document list on the KYC step, the API validation and the admin checklist.',
        proposal:
          'Everyone: trade licence, owner NID front and back, shop photo. TIN/BIN optional. Pharmacy adds a DGDA drug licence; brand adds a trademark or distributor letter (optional).',
      },
      {
        ticket: 'KAN-128',
        owner: 'Azmir',
        question:
          'Do we run automatic checks on submit (blur, licence expiry by OCR, duplicate NID / licence / phone), or does ops check everything by hand?',
        why: 'An automatic check gives instant “retake” feedback and shrinks the admin queue, but it’s backend work.',
        proposal: 'Light server check for readability, expiry date and duplicates; everything else manual in the admin queue.',
      },
      {
        ticket: 'KAN-151',
        owner: 'Imtious',
        question:
          'Is seller sign-up phone + OTP only, or email + password like the pet-parent app? Can a shop add staff logins (e.g. a packer) later?',
        why: 'Sets the auth screens and whether orders and payouts need role-based access inside the Seller app.',
        proposal: 'Phone + OTP for the owner at launch; staff accounts with limited roles after MVP.',
      },
      {
        ticket: 'KAN-129',
        owner: 'Azmir',
        question:
          'How do we verify the payout account before the first payout: name lookup with bKash / Nagad, a ৳1 test transfer, or a manual name match by ops?',
        why: 'A wrong account name is the main cause of failed payouts; the answer changes the payout step and the admin checks.',
        proposal: 'Ops compares the account name with the licence or NID at approval; the first real payout confirms it.',
      },
      {
        ticket: 'KAN-98',
        owner: 'Rafidul',
        question: 'What can a seller do while the application is in review — draft products, set up the store profile?',
        why: 'Letting sellers prepare while waiting means they go live the moment they’re approved.',
        proposal: 'Drafts and store profile allowed; publishing and orders unlock on approval.',
      },
    ],
  },

  /* ================================================================== */
  /* 2 · Seller adds a product                                           */
  /* ================================================================== */
  {
    id: 'seller-add-product',
    role: 'seller',
    title: 'Add a product',
    summary:
      'Kamrul lists Whiskas Adult Ocean Fish with photos, variants, prices and fit-check details in under 2 minutes, then Pawly checks it before it goes live.',
    actor: 'Kamrul Hasan, owner of Paws & Claws Pet Shop, Dhanmondi',
    device: 'phone',
    entry: ['Products tab → “+ Add”', 'First-product prompt after approval', 'Low-stock alert → “Add a similar product”'],
    success: 'Whiskas Adult Ocean Fish 1.2 kg passes Pawly’s check and is live in the shop with 3 variants and fit-check details.',
    tickets: ['KAN-98', 'KAN-127', 'KAN-128', 'KAN-132', 'KAN-200'],
    start: 'products',
    nodes: [
      {
        id: 'products',
        kind: 'screen',
        title: 'Products',
        purpose: 'Kamrul sees his catalogue and starts adding a product.',
        notes: [
          'Tabs carry counts from the API; list pages 20 at a time and searches by name or SKU.',
          'Low-stock threshold is 5 per variant by default (editable per product).',
          'Empty state for a new store: “Add your first product — about 2 minutes”.',
        ],
        tabbar: sellerTabs(2),
        blocks: [
          { t: 'appbar', title: 'Products', action: '+ Add', actionTo: 'photos' },
          { t: 'search', placeholder: 'Search 23 products or SKU' },
          { t: 'tabs', items: ['All 23', 'Live 20', 'In review 1', 'Drafts 2'], active: 0 },
          { t: 'banner', text: '2 products are running low on stock.', tone: 'warning', action: 'Restock' },
          { t: 'row', title: 'Enzymatic Dental Gel 70 g', sub: '৳890 · 4 left', badge: 'Low stock', icon: true, chevron: true },
          { t: 'row', title: 'Me-O Kitten Ocean Fish 1.1 kg', sub: '৳780 · 2 left', badge: 'Low stock', icon: true, chevron: true },
          { t: 'row', title: 'Bentonite Cat Litter 10 L', sub: '৳1,150 · 26 in stock', badge: 'Live', icon: true, chevron: true },
          { t: 'row', title: 'Cactus Scratching Post 72 cm', sub: 'Draft · price missing', badge: 'Draft', icon: true, chevron: true },
          { t: 'button', label: 'Add product', to: 'photos' },
        ],
      },
      {
        id: 'photos',
        kind: 'screen',
        title: 'Photos',
        purpose: 'Kamrul takes or picks photos; the first one is the cover.',
        notes: [
          'Camera opens first (fastest). Photos are compressed on the phone (long edge 1,600 px) and upload in the background.',
          'Min 1, max 8 photos, JPG or PNG up to 10 MB. Drag to reorder; long-press to set the cover.',
          'Steps never block: required fields are checked once, at Publish, so a half-done draft can be saved anytime.',
        ],
        blocks: [
          { t: 'appbar', title: 'Add product', backTo: 'products', action: 'Save draft', actionTo: 'draft' },
          { t: 'progress', step: 1, total: 4, label: 'Photos' },
          { t: 'heading', text: 'Add photos', sub: 'At least 1. The first photo is the cover.' },
          {
            t: 'columns',
            cols: [[{ t: 'image', label: 'Cover · front', h: 96 }], [{ t: 'image', label: 'Back · ingredients', h: 96 }], [{ t: 'image', label: '+ Add', h: 96 }]],
          },
          {
            t: 'buttons',
            items: [
              { label: 'Take photo', kind: 'secondary' },
              { label: 'Gallery', kind: 'secondary' },
            ],
          },
          { t: 'text', text: 'Tip: plain background, whole pack in frame.', muted: true },
          { t: 'button', label: 'Next: details', to: 'photo-upload' },
        ],
      },
      { id: 'photo-upload', kind: 'decision', title: 'All photos uploaded?' },
      {
        id: 'photo-failed',
        kind: 'screen',
        title: 'Photo upload failed',
        purpose: 'Kamrul retries or removes the photo that didn’t upload.',
        notes: [
          'Shown only after 3 automatic retries with back-off; nothing else the seller typed is lost.',
          'If the cover fails, the next photo becomes the cover.',
          'Too large or wrong file type get their own message (“Photos must be under 10 MB”).',
        ],
        blocks: [
          { t: 'appbar', title: 'Add product', backTo: 'photos' },
          { t: 'progress', step: 1, total: 4, label: 'Photos' },
          { t: 'heading', text: '1 photo didn’t upload' },
          {
            t: 'upload',
            label: 'Back · ingredients',
            file: 'IMG_2041.jpg',
            status: 'error',
            hint: 'Upload failed — weak connection. Your other photo is saved.',
          },
          {
            t: 'buttons',
            items: [
              { label: 'Remove photo', kind: 'secondary', to: 'details' },
              { label: 'Retry', kind: 'primary', to: 'photo-upload' },
            ],
          },
        ],
      },
      {
        id: 'details',
        kind: 'screen',
        title: 'Details',
        purpose: 'Kamrul names the product and tags category, species and brand.',
        notes: [
          'Category is suggested from the name (one tap to accept).',
          'Brand picker uses Pawly’s brand list, with free text or “No brand” as fallback.',
          'Required: name, category, at least 1 species, brand. Description is optional to stay under 2 minutes.',
          'Barcode scan fills name and brand if a shared catalogue exists (open question).',
        ],
        blocks: [
          { t: 'appbar', title: 'Add product', backTo: 'photos', action: 'Save draft', actionTo: 'draft' },
          { t: 'progress', step: 2, total: 4, label: 'Details' },
          { t: 'link', label: 'Scan barcode to fill this in' },
          { t: 'input', label: 'Product name', value: 'Whiskas Adult Ocean Fish 1.2 kg', hint: 'Brand + product + size works best' },
          { t: 'select', label: 'Category', value: 'Cat › Dry food (suggested)' },
          { t: 'chips', label: 'For', items: ['Cat', 'Dog', 'Bird', 'Fish', 'Small pets'], selected: [0] },
          { t: 'select', label: 'Brand', value: 'Whiskas' },
          {
            t: 'textarea',
            label: 'Description',
            optional: true,
            value: 'Complete dry food for adult cats, 1 year and up. Ocean fish flavour with omega-6 and zinc for skin and coat.',
          },
          { t: 'button', label: 'Next: variants and price', to: 'variants' },
        ],
      },
      {
        id: 'variants',
        kind: 'screen',
        title: 'Variants, price and stock',
        purpose: 'Kamrul adds the sizes he sells, each with price, member price, stock and SKU.',
        notes: [
          'Member price must be lower than the price; it shows to Pawly Plus members.',
          'Stock 0 is allowed and shows “Out of stock” to shoppers. SKU is generated if left empty.',
          '“+ Add variant” copies price and stock from the one above to save typing.',
        ],
        blocks: [
          { t: 'appbar', title: 'Add product', backTo: 'details', action: 'Save draft', actionTo: 'draft' },
          { t: 'progress', step: 3, total: 4, label: 'Variants and price' },
          { t: 'chips', label: 'Varies by', items: ['Size / weight', 'Flavour', 'No variants'], selected: [0] },
          { t: 'divider', label: '1.2 kg' },
          {
            t: 'columns',
            cols: [
              [{ t: 'input', label: 'Price', value: '৳1,250' }],
              [{ t: 'input', label: 'Member price', value: '৳1,190', optional: true }],
            ],
          },
          {
            t: 'columns',
            cols: [
              [{ t: 'input', label: 'Stock', value: '34' }],
              [{ t: 'input', label: 'SKU', value: 'PC-WHI-OF-1200', optional: true }],
            ],
          },
          { t: 'row', title: '480 g', sub: '৳560 · stock 20', chevron: true },
          { t: 'row', title: '3 kg', sub: '৳2,950 · stock 8', chevron: true },
          { t: 'link', label: '+ Add variant' },
          { t: 'button', label: 'Next: fit check', to: 'fit' },
        ],
      },
      {
        id: 'fit',
        kind: 'screen',
        title: 'Fit-check details',
        purpose: 'Kamrul tags life stage and ingredients so shoppers get the pet fit check.',
        notes: [
          'Ingredient list is fixed and shared with health-record allergies, so “Contains chicken” matches Mishti’s chicken allergy exactly.',
          'Life stage is required; ingredients can be “Not sure”, which hides the fit-check badge rather than guessing.',
          'Prescription items are held for Pawly review and need a vet’s note to buy.',
        ],
        blocks: [
          { t: 'appbar', title: 'Add product', backTo: 'variants', action: 'Save draft', actionTo: 'draft' },
          { t: 'progress', step: 4, total: 4, label: 'Fit check' },
          { t: 'heading', text: 'Who is it for?', sub: 'Pawly checks this against each pet’s age and allergies.' },
          { t: 'chips', label: 'Life stage', items: ['Kitten / puppy', 'Adult', 'Senior', 'All ages'], selected: [1] },
          { t: 'chips', label: 'Contains', items: ['Chicken', 'Beef', 'Fish', 'Grain', 'Dairy', 'Egg', 'Soy', 'Not sure'], selected: [0, 2, 3] },
          { t: 'chips', label: 'Free from', items: ['Grain-free', 'Gluten-free', 'No artificial colours'] },
          { t: 'toggle', label: 'Needs a vet prescription', sub: 'Pharmacy items only', on: false },
          { t: 'button', label: 'Preview', to: 'preview' },
        ],
      },
      {
        id: 'preview',
        kind: 'screen',
        title: 'Preview',
        purpose: 'Kamrul sees the listing as shoppers will, then publishes or saves a draft.',
        notes: [
          'Mirrors the shopper Product page (hi-fi “Product”), including the fit-check line.',
          'Publish runs the required-field check; Save draft keeps everything without checks.',
          'States the review time up front so a pending listing isn’t a surprise.',
        ],
        blocks: [
          { t: 'appbar', title: 'Preview', backTo: 'fit' },
          { t: 'image', label: 'Cover photo', h: 160 },
          { t: 'heading', text: 'Whiskas Adult Ocean Fish 1.2 kg', sub: 'Whiskas · Cat › Dry food' },
          {
            t: 'kv',
            items: [
              { k: 'Price', v: '৳1,250' },
              { k: 'Pawly Plus price', v: '৳1,190' },
              { k: 'Sizes', v: '480 g · 1.2 kg · 3 kg' },
              { k: 'Ships from', v: 'Paws & Claws Pet Shop, Dhanmondi' },
            ],
          },
          { t: 'banner', text: 'Fit check: pets allergic to chicken will see “Contains chicken”.', tone: 'info' },
          { t: 'text', text: 'New listings get a quick check by Pawly before going live — usually within 2 hours.', muted: true },
          {
            t: 'buttons',
            items: [
              { label: 'Save draft', kind: 'secondary', to: 'draft' },
              { label: 'Publish', kind: 'primary', to: 'ready' },
            ],
          },
        ],
      },
      { id: 'ready', kind: 'decision', title: 'Required fields complete?' },
      {
        id: 'missing',
        kind: 'screen',
        title: 'Fix missing fields',
        purpose: 'Kamrul fixes what’s missing right here, without going back through the steps.',
        notes: [
          'Lists only the fields that block publishing, fixable in place; the count is in the title.',
          'Validation copy says what to do, not just what’s wrong.',
          'Server repeats every check; the same errors come back if the app is out of date.',
        ],
        blocks: [
          { t: 'appbar', title: 'Almost there', backTo: 'preview' },
          { t: 'banner', text: '2 things to fix before publishing.', tone: 'error' },
          { t: 'input', label: 'Stock · 3 kg', placeholder: '0', error: 'Required — enter 0 if you have none' },
          { t: 'input', label: 'Member price · 1.2 kg', value: '৳1,290', error: 'Must be lower than the price (৳1,250)' },
          { t: 'button', label: 'Publish', to: 'ready' },
          { t: 'link', label: 'Save as draft instead', align: 'center', to: 'draft' },
        ],
      },
      {
        id: 'auto-screen',
        kind: 'system',
        title: 'Listing auto-check',
        note: 'Checks for banned or prescription-only items, price outliers against similar listings, duplicates and text in photos. Listing saved as “In review”.',
      },
      {
        id: 'in-review',
        kind: 'screen',
        title: 'Sent for review',
        purpose: 'Kamrul sees the product is waiting for Pawly’s check and can add another.',
        notes: [
          'Review target: under 2 hours, 09:00–21:00; push when it’s live or needs changes.',
          'Price and stock edits on a live product skip review; name, photos, category and fit-check changes go back to review.',
          'Trusted sellers may skip review later (open question).',
        ],
        blocks: [
          { t: 'appbar', title: 'Submitted' },
          { t: 'heading', text: 'Sent for a quick check', sub: 'Usually under 2 hours. We’ll tell you when it’s live.' },
          {
            t: 'timeline',
            items: [
              { title: 'Submitted', sub: '11:48', done: true },
              { title: 'Pawly check', sub: 'Photos, category and fit-check details', current: true },
              { title: 'Live in the shop' },
            ],
          },
          { t: 'card', title: 'Whiskas Adult Ocean Fish 1.2 kg', sub: '3 sizes · ৳560–৳2,950', badge: 'In review', media: true },
          {
            t: 'buttons',
            items: [
              { label: 'Add another', kind: 'secondary', to: 'photos' },
              { label: 'Done', kind: 'primary', to: 'review-outcome' },
            ],
          },
        ],
      },
      { id: 'review-outcome', kind: 'decision', title: 'Pawly check result?' },
      {
        id: 'go-live',
        kind: 'system',
        title: 'Listing goes live',
        note: 'Push: “Whiskas Adult Ocean Fish is live.” Product indexed in search and category pages; fit check active.',
      },
      { id: 'live', kind: 'end', title: 'Product live in the Pawly shop', outcome: 'success' },
      { id: 'draft', kind: 'end', title: 'Saved as draft' },
    ],
    edges: [
      H('products', 'photos', '+ Add'),
      A('photos', 'products', 'Back'),
      A('photos', 'draft', 'Save draft'),
      H('photos', 'photo-upload', 'Next'),
      H('photo-upload', 'details', 'Uploaded'),
      X('photo-upload', 'photo-failed', 'One failed'),
      A('photo-failed', 'photos', 'Back'),
      A('photo-failed', 'details', 'Remove photo'),
      X('photo-failed', 'photo-upload', 'Retry'),
      A('details', 'photos', 'Back'),
      A('details', 'draft', 'Save draft'),
      H('details', 'variants'),
      A('variants', 'details', 'Back'),
      A('variants', 'draft', 'Save draft'),
      H('variants', 'fit'),
      A('fit', 'variants', 'Back'),
      A('fit', 'draft', 'Save draft'),
      H('fit', 'preview'),
      A('preview', 'fit', 'Back'),
      A('preview', 'draft', 'Save draft'),
      H('preview', 'ready', 'Publish'),
      H('ready', 'auto-screen', 'All set'),
      X('ready', 'missing', 'Missing or invalid fields'),
      A('missing', 'preview', 'Back'),
      A('missing', 'ready', 'Publish'),
      A('missing', 'draft', 'Save draft'),
      H('auto-screen', 'in-review'),
      H('in-review', 'review-outcome', 'Done'),
      A('in-review', 'photos', 'Add another'),
      H('review-outcome', 'go-live', 'Approved'),
      X('review-outcome', 'details', 'Changes requested'),
      H('go-live', 'live'),
    ],
    questions: [
      {
        ticket: 'KAN-128',
        owner: 'Azmir',
        question:
          'Does every new product need a Pawly review before it goes live, or only a seller’s first listings, pharmacy items and auto-check flags?',
        why: 'Changes time-to-live, the product status model (draft / in review / live / changes requested) and ops workload.',
        proposal:
          'Wireframes design for a review on every new listing (target under 2 hours, 09:00–21:00); price and stock edits skip review. Relax to “first 10 listings + flagged” once ops is busy.',
      },
      {
        ticket: 'KAN-127',
        owner: 'Azmir',
        question:
          'Is there a shared Pawly catalogue (one Whiskas 1.2 kg page with offers from many shops), or does each seller create their own listing?',
        why: 'Decides barcode prefill, duplicate handling and how search results look when 5 shops sell the same bag.',
        proposal: 'Each seller lists separately at launch; barcode scan prefills from a small seed catalogue later.',
      },
      {
        ticket: 'KAN-132',
        owner: 'Azmir',
        question:
          'Who owns the fixed ingredient / allergen list used by both product tags and pet health records, and is “Contains” required for food and treats?',
        why: 'The shopper fit check only works if product tags and pet allergies use the same list.',
        proposal: 'One shared list in the API (chicken, beef, fish, grain, dairy, egg, soy…); required for food and treats, with a “Not sure” option.',
      },
      {
        ticket: 'KAN-127',
        owner: 'Azmir',
        question: 'Who funds the Pawly Plus member price — the seller (they set it per variant) or Pawly (a platform-wide discount)?',
        why: 'Decides whether the member-price field exists in the Seller app and how commission is calculated on discounted sales.',
        proposal: 'Optional seller-set member price per variant; commission is charged on the price actually paid.',
      },
      {
        ticket: 'KAN-200',
        owner: 'Imtious',
        question: 'On a weak connection, should the draft persist on the phone and photos keep uploading in the background if the app closes?',
        why: 'Sellers add products in the shop on mobile data; losing a half-made listing breaks the 2-minute goal.',
        proposal: 'Autosave the draft locally after every step; background upload with retry; sync the draft to the server on Next.',
      },
    ],
  },

  /* ================================================================== */
  /* 3 · Seller receives and fulfils an order                            */
  /* ================================================================== */
  {
    id: 'seller-fulfil-order',
    role: 'seller',
    title: 'Receive and fulfil an order',
    summary:
      'A new order pings Kamrul; he accepts it (or ships part of it when an item has run out), packs it, books a Pawly Express pickup and follows it to delivery or return.',
    actor: 'Kamrul Hasan, owner of Paws & Claws Pet Shop, Dhanmondi',
    device: 'phone',
    entry: ['Push “New order”', 'Orders tab → New', 'SMS fallback if the app hasn’t been opened for 5 minutes'],
    success: 'Order PWL-20517 is delivered to the customer and its money is pending until the return window closes.',
    tickets: ['KAN-98', 'KAN-127', 'KAN-213', 'KAN-152', 'KAN-230'],
    start: 'push',
    nodes: [
      {
        id: 'push',
        kind: 'screen',
        title: 'New order push',
        purpose: 'Kamrul gets a notification for a new order and opens it.',
        notes: [
          'Loud “new order” sound by default (the shop floor is noisy); can be changed in settings.',
          'Payload: order number, item count, total, payment state, accept-by time.',
          'SMS fallback after 5 minutes unopened; push opens Orders → New with the order on top.',
        ],
        blocks: [
          { t: 'text', text: 'Sun 6 Dec', muted: true },
          { t: 'heading', text: '11:52' },
          {
            t: 'card',
            title: 'Pawly Seller · New order',
            sub: 'PWL-20517 · 2 items · ৳3,450 paid by bKash. Accept by 12:22.',
            to: 'orders',
          },
        ],
      },
      {
        id: 'orders',
        kind: 'screen',
        title: 'Orders',
        purpose: 'Kamrul sees orders by status and opens the new one.',
        notes: [
          'Status tabs scroll sideways: New, Accepted, Packed, Shipped, Delivered, Cancelled, Returned.',
          'New is sorted by time left; rows show a live countdown.',
          'Empty New tab: “No new orders — we’ll ping you.”',
        ],
        tabbar: sellerTabs(1),
        blocks: [
          { t: 'appbar', title: 'Orders' },
          { t: 'tabs', items: ['New 1', 'Accepted 2', 'Packed 1', 'Shipped 4', 'Delivered', 'Cancelled', 'Returned'], active: 0 },
          {
            t: 'row',
            title: 'PWL-20517 · 2 items · ৳3,450',
            sub: 'Mohammadpur · Paid by bKash',
            meta: '28 min left',
            badge: 'New',
            chevron: true,
            to: 'detail',
          },
          { t: 'text', text: 'Accept new orders within 30 minutes. Orders not accepted in time are cancelled and refunded.', muted: true },
        ],
      },
      {
        id: 'detail',
        kind: 'screen',
        title: 'Order detail',
        purpose: 'Kamrul checks items, customer area and payment, then accepts or says he can’t fulfil.',
        notes: [
          'Customer phone and full address appear only after Accept, and are hidden again 7 days after delivery.',
          'COD orders say “Cash on delivery — rider collects ৳3,450” instead of “Paid”; packing is the same.',
          'Timer counts shop hours only; a reminder push + SMS goes out at 15 minutes left.',
          'Commission line uses the placeholder 10% rate.',
        ],
        blocks: [
          { t: 'appbar', title: 'PWL-20517', backTo: 'orders' },
          { t: 'banner', text: 'Accept by 12:22 — 28 minutes left', tone: 'warning' },
          {
            t: 'kv',
            title: 'Items',
            items: [
              { k: 'Whiskas Adult Ocean Fish 1.2 kg × 2', v: '৳2,500' },
              { k: 'Enzymatic Dental Gel 70 g × 1', v: '৳890' },
              { k: 'Delivery (paid by customer)', v: '৳60' },
              { k: 'Total', v: '৳3,450', strong: true },
            ],
          },
          {
            t: 'kv',
            title: 'Customer and payment',
            items: [
              { k: 'Customer', v: 'Shirin A. · Mohammadpur, Dhaka' },
              { k: 'Delivery slot', v: 'Today 18:00–21:00' },
              { k: 'Payment', v: 'Paid · bKash' },
              { k: 'You earn', v: '৳3,051 after 10% commission' },
            ],
          },
          {
            t: 'buttons',
            items: [
              { label: 'Can’t fulfil', kind: 'secondary', to: 'cant-fulfil' },
              { label: 'Accept order', kind: 'primary', to: 'accepted' },
            ],
          },
        ],
      },
      {
        id: 'accepted',
        kind: 'system',
        title: 'Order accepted',
        note: 'Status → Accepted. Customer sees “Paws & Claws is packing your order”; address and phone unlock for the seller. Stock was reserved at checkout.',
      },
      {
        id: 'timeout',
        kind: 'system',
        title: 'Not accepted in 30 min',
        note: 'Reminder at 15 minutes (push + SMS). At 30 minutes the order is cancelled, the customer refunded in full and shown similar items from other shops.',
      },
      {
        id: 'cant-fulfil',
        kind: 'screen',
        title: 'Can’t fulfil (sheet)',
        purpose: 'Kamrul says why; if one item is out of stock he can still ship the rest.',
        notes: [
          '“Out of stock” sets that variant’s stock to 0 so nobody else can order it until restocked.',
          '“Ship the rest” appears only while at least one item is still available.',
          'Every reason is logged; frequent cancellations lower the shop’s ranking (rule to be agreed).',
        ],
        blocks: [
          { t: 'appbar', title: 'PWL-20517', backTo: 'detail' },
          {
            t: 'kv',
            items: [
              { k: 'Whiskas Adult Ocean Fish 1.2 kg × 2', v: '৳2,500' },
              { k: 'Enzymatic Dental Gel 70 g × 1', v: '৳890' },
            ],
          },
          {
            t: 'sheet',
            title: 'Can’t fulfil this order?',
            blocks: [
              { t: 'check', label: 'An item is out of stock', radio: true, checked: true },
              { t: 'check', label: 'Shop is closed today', radio: true },
              { t: 'check', label: 'Price or listing mistake', radio: true },
              { t: 'check', label: 'Something else', radio: true },
              { t: 'select', label: 'Which item?', value: 'Enzymatic Dental Gel 70 g × 1' },
              { t: 'text', text: 'You can still ship the Whiskas. We’ll refund ৳890 to the customer’s bKash and let them know.' },
              {
                t: 'buttons',
                items: [
                  { label: 'Cancel whole order', kind: 'danger', to: 'cancel' },
                  { label: 'Ship the rest', kind: 'primary', to: 'partial' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'partial',
        kind: 'system',
        title: 'Partial refund ৳890',
        note: 'Refunds the missing item through bKash (marked refunded only after the verified callback), sets its stock to 0 and tells the customer. COD: the rider collects ৳2,560 instead.',
      },
      {
        id: 'cancel',
        kind: 'system',
        title: 'Cancel + full refund',
        note: 'Refunds ৳3,450 via bKash, notifies the customer, releases stock and logs the reason against the shop’s cancellation rate.',
      },
      { id: 'cancelled', kind: 'end', title: 'Order cancelled, customer refunded', outcome: 'stop' },
      {
        id: 'pack',
        kind: 'screen',
        title: 'Pack (checklist)',
        purpose: 'Kamrul ticks each item into the box and marks the order packed.',
        notes: [
          '“Packed” unlocks when every item line is ticked; invoice and seal are reminders. Scanning a barcode ticks the item.',
          'Parcel size picks the Pawly Express vehicle (bike or van).',
          'Optional parcel photo is kept for 30 days as proof if a customer reports something missing.',
        ],
        blocks: [
          { t: 'appbar', title: 'Pack PWL-20517', backTo: 'detail' },
          { t: 'text', text: 'Tick each item as it goes in the box.' },
          { t: 'check', label: 'Whiskas Adult Ocean Fish 1.2 kg × 2', checked: true },
          { t: 'check', label: 'Enzymatic Dental Gel 70 g × 1', checked: true },
          { t: 'check', label: 'Invoice slip inside', checked: true },
          { t: 'check', label: 'Sealed, order number on the parcel' },
          { t: 'select', label: 'Parcel size', value: 'Small · up to 3 kg' },
          { t: 'upload', label: 'Photo of the packed parcel', status: 'empty', hint: 'Optional — helps if something is reported missing' },
          { t: 'button', label: 'Packed', to: 'ship' },
        ],
      },
      {
        id: 'ship',
        kind: 'screen',
        title: 'Arrange delivery',
        purpose: 'Kamrul books a Pawly Express pickup, or prints a label for his own courier.',
        notes: [
          'Pickup slots come from the Pawly Express API for the shop’s area; full slots are disabled.',
          'Pickup must leave time for the customer’s delivery slot (18:00–21:00 here).',
          'Own-courier option is shown only if Pawly allows external couriers (open question).',
        ],
        blocks: [
          { t: 'appbar', title: 'Arrange delivery', backTo: 'pack' },
          { t: 'check', label: 'Pawly Express pickup', radio: true, checked: true },
          { t: 'slots', label: 'Pickup today', items: ['12:00–14:00', '14:00–16:00', '16:00–18:00', '18:00–20:00'], selected: 2, disabled: [0] },
          { t: 'check', label: 'My own courier — print a label', radio: true },
          { t: 'button', label: 'Request pickup 16:00–18:00', to: 'pex' },
          { t: 'link', label: 'Use my own courier and print a label', align: 'center', to: 'label' },
        ],
      },
      {
        id: 'pex',
        kind: 'external',
        title: 'Pawly Express books a rider',
        note: 'Courier API returns the rider, a pickup OTP and tracking no. PEX-7781204. If no rider is free in that slot, the seller picks another.',
      },
      {
        id: 'label',
        kind: 'system',
        title: 'Shipping label (PDF)',
        note: 'A6 label with order QR, customer area and COD amount (৳0, prepaid). Seller types the courier’s tracking number; status → Shipped.',
      },
      {
        id: 'shipped',
        kind: 'screen',
        title: 'Shipped (tracking)',
        purpose: 'Kamrul sees the parcel was picked up and follows it.',
        notes: [
          'Tracking events come from courier webhooks; the customer sees the same steps in Order tracking.',
          'Pickup is confirmed by the rider entering the seller’s pickup OTP.',
          'Failed delivery: 3 attempts, then the parcel returns to the shop and the customer is refunded.',
        ],
        blocks: [
          { t: 'appbar', title: 'PWL-20517', backTo: 'orders' },
          { t: 'heading', text: 'Shipped', sub: 'Picked up 16:42 by Pawly Express' },
          {
            t: 'kv',
            items: [
              { k: 'Tracking', v: 'PEX-7781204' },
              { k: 'Rider', v: 'Rahim · Pawly Express' },
              { k: 'Expected', v: 'Today 18:00–21:00' },
            ],
          },
          {
            t: 'timeline',
            items: [
              { title: 'Placed', sub: '11:52', done: true },
              { title: 'Accepted', sub: '11:58', done: true },
              { title: 'Packed', sub: '12:20', done: true },
              { title: 'Picked up', sub: '16:42 · pickup OTP matched', done: true, current: true },
              { title: 'Delivered' },
            ],
          },
          { t: 'button', label: 'Done', kind: 'secondary', to: 'delivery' },
        ],
      },
      {
        id: 'delivery',
        kind: 'external',
        title: 'Pawly Express delivers',
        note: 'Rider confirms with the customer’s delivery OTP; the courier webhook moves the order to Delivered. COD: rider collects cash and remits it to Pawly.',
      },
      { id: 'rto', kind: 'end', title: 'Returned to shop after 3 failed tries', outcome: 'stop' },
      {
        id: 'delivered',
        kind: 'screen',
        title: 'Delivered',
        purpose: 'Kamrul sees the order is delivered and when its money becomes available.',
        notes: [
          'Money stays Pending until the return window closes, then becomes Available for the next payout.',
          'The delivery fee goes to Pawly Express and isn’t part of the seller’s money.',
          '7-day return window is a placeholder (open question).',
        ],
        blocks: [
          { t: 'appbar', title: 'PWL-20517', backTo: 'orders' },
          { t: 'banner', text: 'Delivered Sun 6 Dec, 19:05', tone: 'success' },
          {
            t: 'kv',
            title: 'Your money',
            items: [
              { k: 'Items sold', v: '৳3,390' },
              { k: 'Pawly commission (10%)', v: '−৳339' },
              { k: 'You get', v: '৳3,051', strong: true },
              { k: 'Available from', v: 'Sun 13 Dec, after the return window' },
            ],
          },
          { t: 'button', label: 'Done', to: 'return-window' },
        ],
      },
      { id: 'return-window', kind: 'decision', title: 'Return requested within 7 days?' },
      { id: 'done', kind: 'end', title: 'Delivered, payout pending', outcome: 'success' },
      {
        id: 'return',
        kind: 'screen',
        title: 'Return request',
        purpose: 'Kamrul reviews the customer’s return reason and photo, then accepts or disputes.',
        notes: [
          'Seller has 48 hours to answer; no answer means the return is accepted.',
          'Disputes go to Pawly support with photos from both sides (the parcel photo helps here).',
          'The refund comes out of the pending payout; commission on the item is returned.',
        ],
        blocks: [
          { t: 'appbar', title: 'Return request', backTo: 'orders' },
          { t: 'banner', text: 'Shirin A. wants to return 1 item from PWL-20517.', tone: 'info' },
          { t: 'row', title: 'Whiskas Adult Ocean Fish 1.2 kg × 1', sub: 'Reason: bag torn on arrival', meta: '৳1,250', icon: true },
          { t: 'image', label: 'Customer photo: torn bag', h: 120 },
          {
            t: 'kv',
            items: [
              { k: 'Refund to customer', v: '৳1,250' },
              { k: 'Return pickup', v: 'Pawly Express, Mon 7 Dec' },
              { k: 'Reply by', v: 'Tue 8 Dec, 19:05' },
            ],
          },
          {
            t: 'buttons',
            items: [
              { label: 'Dispute', kind: 'secondary', to: 'dispute' },
              { label: 'Accept return', kind: 'primary', to: 'return-pickup' },
            ],
          },
        ],
      },
      {
        id: 'return-pickup',
        kind: 'system',
        title: 'Return pickup + refund',
        note: 'Pawly Express collects the bag; once the shop confirms it arrived, ৳1,250 is refunded via bKash and taken off the pending payout (৳125 commission returned).',
      },
      { id: 'returned', kind: 'end', title: 'Return completed' },
      {
        id: 'dispute',
        kind: 'handoff',
        title: 'Pawly support decides',
        flow: 'admin-refund-order',
        note: 'Support reviews both sides’ photos within 48 hours; finance refunds in the Admin Panel if the customer is right.',
      },
      { id: 'dispute-closed', kind: 'end', title: 'Dispute decided by Pawly' },
    ],
    edges: [
      H('push', 'orders', 'Open'),
      H('orders', 'detail'),
      A('detail', 'orders', 'Back'),
      H('detail', 'accepted', 'Accept'),
      X('detail', 'cant-fulfil', 'Can’t fulfil'),
      X('detail', 'timeout', 'No answer in 30 min'),
      H('accepted', 'pack'),
      H('timeout', 'cancelled'),
      A('cant-fulfil', 'detail', 'Back'),
      A('cant-fulfil', 'partial', 'Ship the rest'),
      X('cant-fulfil', 'cancel', 'Cancel order'),
      A('partial', 'pack'),
      X('cancel', 'cancelled'),
      A('pack', 'detail', 'Back'),
      H('pack', 'ship', 'Packed'),
      A('ship', 'pack', 'Back'),
      H('ship', 'pex', 'Request pickup'),
      A('ship', 'label', 'Own courier'),
      H('pex', 'shipped', 'Rider booked'),
      X('pex', 'ship', 'No rider in that slot'),
      A('label', 'shipped'),
      A('shipped', 'orders', 'Back'),
      H('shipped', 'delivery'),
      H('delivery', 'delivered', 'Delivered'),
      X('delivery', 'rto', '3 failed attempts'),
      A('delivered', 'orders', 'Back'),
      H('delivered', 'return-window'),
      H('return-window', 'done', 'No'),
      A('return-window', 'return', 'Yes, customer asks'),
      A('return', 'orders', 'Back'),
      A('return', 'return-pickup', 'Accept return'),
      A('return', 'dispute', 'Dispute'),
      A('return-pickup', 'returned'),
      A('dispute', 'dispute-closed'),
    ],
    questions: [
      {
        ticket: 'KAN-127',
        owner: 'Azmir',
        question:
          'How long does a seller have to accept an order, does the timer pause outside shop hours, and what happens on timeout?',
        why: 'Drives the countdown, reminder pushes, the auto-cancel job and how fast customers get refunds.',
        proposal:
          '30 minutes within shop hours (orders after closing wait until opening + 30 min); reminder at 15 min; auto-cancel with full refund.',
      },
      {
        ticket: 'KAN-152',
        owner: 'Imtious',
        question:
          'When one item is out of stock, can the seller ship the rest straight away (auto-refund the missing item), or must the customer agree first?',
        why: 'Asking the customer adds a waiting state and a customer-app screen; not asking risks unwanted half orders.',
        proposal: 'Ship the rest and auto-refund the missing item; the customer can cancel the remainder until pickup.',
      },
      {
        ticket: 'KAN-213',
        owner: 'Azmir',
        question:
          'Is Pawly Express the only courier at launch, or can sellers use their own (Pathao, Steadfast, RedX)? Does the Pawly Express API give pickup slots, pickup OTP and tracking webhooks?',
        why: 'Decides the Arrange delivery screen, label printing and where tracking data comes from.',
        proposal: 'Pawly Express pickup by default; own courier allowed with a printed label and a manually entered tracking number.',
      },
      {
        ticket: 'KAN-230',
        owner: 'Imtious',
        question: 'Which label format do shops need — A6 for thermal printers or A4 PDF — and do we support Bluetooth label printers?',
        why: 'Most small shops have no printer; the label step must work by sharing a PDF to a print shop or a phone printer.',
        proposal: 'A6 PDF with order QR, shareable from the phone; Bluetooth printing later.',
      },
      {
        ticket: 'KAN-127',
        owner: 'Azmir',
        question:
          'How long is the return window, which reasons qualify, and who pays the return pickup — seller, Pawly or customer — per reason?',
        why: 'Sets when seller money becomes available and what the return screen shows for “who pays”.',
        proposal: '7 days from delivery; damaged / wrong item → seller pays pickup; “changed my mind” for sealed items only, customer pays.',
      },
    ],
  },

  /* ================================================================== */
  /* 4 · Seller payouts                                                  */
  /* ================================================================== */
  {
    id: 'seller-payouts',
    role: 'seller',
    title: 'Payouts',
    summary:
      'Kamrul checks sales and his balance, reads the commission statement, requests an early payout to bKash, fixes a name mismatch if it fails, and downloads the monthly statement.',
    actor: 'Kamrul Hasan, owner of Paws & Claws Pet Shop, Dhanmondi',
    device: 'phone',
    entry: ['Home tab (sales dashboard)', 'Payouts tab', 'Push “Payout of ৳18,420 sent”', 'Monthly statement email on the 1st'],
    success: '৳18,420 reaches the bKash merchant wallet and the November statement is downloaded.',
    tickets: ['KAN-98', 'KAN-129', 'KAN-201'],
    start: 'dashboard',
    nodes: [
      {
        id: 'dashboard',
        kind: 'screen',
        title: 'Sales dashboard',
        purpose: 'Kamrul sees how the shop is doing and what he’s owed.',
        notes: [
          'Figures count delivered orders only; cancelled and refunded amounts are excluded.',
          'Chart has a text summary for screen readers (“Best day: Fri 27 Nov, ৳4,880”).',
          'Loading shows skeleton tiles; a new shop sees “Your first sale will show here”.',
        ],
        tabbar: sellerTabs(0),
        blocks: [
          { t: 'appbar', title: 'Paws & Claws' },
          { t: 'tabs', items: ['Today', '7 days', '30 days'], active: 2 },
          {
            t: 'stats',
            items: [
              { label: 'Sales', value: '৳61,300' },
              { label: 'Orders', value: '48' },
              { label: 'Avg. order', value: '৳1,277' },
              { label: 'Rating', value: '4.8' },
            ],
          },
          { t: 'image', label: 'Sales per day, last 30 days (bar chart)', h: 120 },
          { t: 'card', title: 'Balance', sub: '৳18,420 available · ৳9,130 pending', action: 'View payouts', actionTo: 'balance' },
          { t: 'row', title: 'Top seller: Whiskas Adult Ocean Fish 1.2 kg', sub: '22 sold · ৳27,500', chevron: true },
          { t: 'row', title: '2 products low on stock', sub: 'Enzymatic Dental Gel 70 g, Me-O Kitten 1.1 kg', badge: 'Restock', chevron: true },
        ],
      },
      {
        id: 'balance',
        kind: 'screen',
        title: 'Balance',
        purpose: 'Kamrul sees available and pending money and the payout schedule.',
        notes: [
          'Available = delivered and past the return window. Pending = not delivered yet, or still inside the window.',
          'COD money is pending until Pawly Express remits the cash (open question).',
          'Balance comes from the ledger, never computed in the app.',
        ],
        tabbar: sellerTabs(3),
        blocks: [
          { t: 'appbar', title: 'Payouts' },
          {
            t: 'stats',
            items: [
              { label: 'Available', value: '৳18,420' },
              { label: 'Pending', value: '৳9,130' },
            ],
          },
          { t: 'text', text: 'Pending is money from orders not delivered yet, or delivered less than 7 days ago.', muted: true },
          {
            t: 'kv',
            items: [
              { k: 'Next payout', v: 'Tue 8 Dec · automatic' },
              { k: 'Schedule', v: 'Weekly, every Tuesday' },
              { k: 'Pays to', v: 'bKash merchant ··2047' },
            ],
          },
          { t: 'row', title: 'Commission statement', sub: 'Every order, fee by fee', chevron: true, to: 'statement' },
          { t: 'row', title: 'Payout history', chevron: true, to: 'history' },
          { t: 'row', title: 'Monthly statements', sub: 'PDF and CSV', chevron: true, to: 'monthly' },
          { t: 'button', label: 'Request payout now', kind: 'secondary', to: 'request' },
        ],
      },
      {
        id: 'statement',
        kind: 'screen',
        title: 'Commission statement',
        purpose: 'Kamrul checks what Pawly took on each order.',
        notes: [
          'One line per order: items sold, commission (rate per category), refunds, net and status.',
          'Refunds paid by the seller return the commission on that item.',
          'Payment gateway fees are shown as “Paid by Pawly” until decided (open question).',
        ],
        blocks: [
          { t: 'appbar', title: 'Commission statement', backTo: 'balance' },
          { t: 'tabs', items: ['This week', 'November', 'Custom'], active: 0 },
          {
            t: 'kv',
            title: 'PWL-20517 · Sun 6 Dec',
            items: [
              { k: 'Items sold', v: '৳3,390' },
              { k: 'Commission 10%', v: '−৳339' },
              { k: 'Payment fee', v: 'Paid by Pawly' },
              { k: 'Net to you', v: '৳3,051', strong: true },
              { k: 'Status', v: 'Pending until Sun 13 Dec' },
            ],
          },
          { t: 'row', title: 'PWL-20481 · Sun 6 Dec', sub: 'Refund −৳1,950 · commission returned +৳234', badge: 'Adjusted' },
          { t: 'row', title: 'PWL-20489 · Thu 3 Dec', sub: 'Sold ৳1,250 · commission −৳125 · net ৳1,125', badge: 'Pending' },
          { t: 'row', title: 'PWL-20447 · Thu 26 Nov', sub: 'Sold ৳4,180 · commission −৳418 · net ৳3,762', badge: 'Available' },
          { t: 'button', label: 'Request payout', to: 'request' },
        ],
      },
      {
        id: 'request',
        kind: 'screen',
        title: 'Request payout (sheet)',
        purpose: 'Kamrul asks for his available balance now instead of waiting for Tuesday.',
        notes: [
          'Amount defaults to the full available balance; minimum ৳500.',
          'One free early payout a week (placeholder); the rest wait for the weekly run.',
          'Account shown masked with its name so a wrong account is spotted before sending.',
        ],
        blocks: [
          { t: 'appbar', title: 'Payouts' },
          {
            t: 'stats',
            items: [
              { label: 'Available', value: '৳18,420' },
              { label: 'Pending', value: '৳9,130' },
            ],
          },
          {
            t: 'sheet',
            title: 'Request payout',
            blocks: [
              { t: 'input', label: 'Amount', value: '৳18,420', hint: 'Up to ৳18,420 · minimum ৳500' },
              {
                t: 'kv',
                items: [
                  { k: 'To', v: 'bKash merchant ··2047' },
                  { k: 'Account name', v: 'Paws & Claws Pet Shop' },
                  { k: 'Fee', v: 'Free (1 early payout a week)' },
                  { k: 'Arrives', v: 'Within 1 working day' },
                ],
              },
              {
                t: 'buttons',
                items: [
                  { label: 'Cancel', kind: 'ghost', to: 'balance' },
                  { label: 'Request ৳18,420', kind: 'primary', to: 'payout-run' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'payout-run',
        kind: 'system',
        title: 'Payout run',
        note: 'Request joins the next payout run, which finance (Rakib Ahmed) approves in the Admin Panel. Ledger moves ৳18,420 from Available to In transit.',
      },
      {
        id: 'bkash',
        kind: 'external',
        title: 'bKash disbursement',
        note: 'bKash disbursement API sends the money to the merchant wallet and returns a TrxID, or an error such as an account name mismatch.',
      },
      { id: 'result', kind: 'decision', title: 'Payout sent?' },
      {
        id: 'history',
        kind: 'screen',
        title: 'Payout history',
        purpose: 'Kamrul sees every payout with its bKash transaction ID.',
        notes: [
          'Each row: amount, date, account, TrxID, status (Paid / In transit / Failed → resent).',
          'Tap a payout to see the orders it covers.',
          'Push and SMS on every payout sent or failed.',
        ],
        blocks: [
          { t: 'appbar', title: 'Payout history', backTo: 'balance' },
          { t: 'row', title: '৳18,420 · Mon 7 Dec', sub: 'bKash ··2047 · TrxID BK7Q2M9X4C', badge: 'Paid', chevron: true },
          { t: 'row', title: '৳12,760 · Tue 1 Dec', sub: 'bKash ··2047 · TrxID BK3H8D1L6P', badge: 'Paid', chevron: true },
          { t: 'row', title: '৳9,880 · Tue 24 Nov', sub: 'bKash ··2047 · TrxID BK9F4T7R2N', badge: 'Paid', chevron: true },
          { t: 'row', title: '৳11,240 · Wed 18 Nov', sub: 'Failed on Tue 17 Nov, resent next day', badge: 'Paid', chevron: true },
          { t: 'link', label: 'Monthly statements', to: 'monthly' },
          { t: 'toast', text: '৳18,420 sent to bKash ··2047' },
        ],
      },
      {
        id: 'monthly',
        kind: 'screen',
        title: 'Monthly statement',
        purpose: 'Kamrul downloads November’s statement for his accounts.',
        notes: [
          'Generated on the 1st for the previous month; PDF for records, CSV for an accountant.',
          'Totals reconcile: net earnings − paid out = carried into next month.',
          'VAT / tax lines to be confirmed with finance (open question).',
        ],
        blocks: [
          { t: 'appbar', title: 'November 2026', backTo: 'history' },
          {
            t: 'kv',
            items: [
              { k: 'Orders delivered', v: '47' },
              { k: 'Gross sales', v: '৳58,900' },
              { k: 'Refunds and returns', v: '−৳2,140' },
              { k: 'Pawly commission', v: '−৳5,830' },
              { k: 'Net earnings', v: '৳50,930', strong: true },
              { k: 'Paid out in November', v: '৳44,960' },
              { k: 'Carried into December', v: '৳5,970' },
            ],
          },
          { t: 'doc', label: 'Statement PDF · Paws & Claws Pet Shop · November 2026', h: 200 },
          {
            t: 'buttons',
            items: [
              { label: 'Download CSV', kind: 'secondary' },
              { label: 'Download PDF', kind: 'primary', to: 'downloaded' },
            ],
          },
        ],
      },
      {
        id: 'payout-failed',
        kind: 'screen',
        title: 'Payout failed',
        purpose: 'Kamrul learns why the payout failed and that his money is safe.',
        notes: [
          'Calm tone: money stays in the Pawly balance; nothing is lost.',
          'Reason comes from the provider error mapped to plain words.',
          'Push + SMS when a payout fails; support chat is one tap away.',
        ],
        blocks: [
          { t: 'appbar', title: 'Payout', backTo: 'balance' },
          { t: 'banner', text: 'We couldn’t send ৳18,420. Your money is safe in your Pawly balance.', tone: 'error' },
          {
            t: 'kv',
            items: [
              { k: 'Reason', v: 'bKash says the wallet is registered to a different name' },
              { k: 'Name on Pawly', v: 'Paws & Claws Pet Shop' },
              { k: 'Tried', v: 'Mon 7 Dec, 11:05' },
            ],
          },
          { t: 'text', text: 'Update the account name to match bKash exactly. Your NID name (Kamrul Hasan) is accepted too.' },
          { t: 'button', label: 'Update payout account', to: 'edit-account' },
          { t: 'link', label: 'Chat with Pawly support', align: 'center' },
        ],
      },
      {
        id: 'edit-account',
        kind: 'screen',
        title: 'Update payout account',
        purpose: 'Kamrul corrects the account name and confirms the change with an OTP.',
        notes: [
          'Every payout-account change needs an OTP to the owner’s phone and a finance re-check (fraud protection).',
          'Name must match the trade licence or the owner’s NID.',
          'Payouts pause until the re-check passes; the seller is told how long it usually takes.',
        ],
        blocks: [
          { t: 'appbar', title: 'Payout account', backTo: 'payout-failed' },
          { t: 'check', label: 'bKash merchant', radio: true, checked: true },
          { t: 'check', label: 'Nagad merchant', radio: true },
          { t: 'check', label: 'Bank account', radio: true },
          { t: 'input', label: 'bKash merchant number', value: '+880 1819-552047' },
          { t: 'input', label: 'Account name', value: 'Kamrul Hasan', hint: 'Exactly as registered with bKash — matches your NID' },
          { t: 'otp', length: 6, filled: 6, hint: 'Code sent to +880 1819-552047' },
          { t: 'button', label: 'Save and retry payout', to: 'recheck' },
        ],
      },
      {
        id: 'recheck',
        kind: 'system',
        title: 'Finance re-checks account',
        note: 'Rakib Ahmed (finance) matches the new name to the NID, usually the same working day; then the payout is retried in the next run.',
      },
      { id: 'downloaded', kind: 'end', title: 'Paid, statement downloaded', outcome: 'success' },
    ],
    edges: [
      H('dashboard', 'balance', 'View payouts'),
      H('balance', 'statement', 'Commission statement'),
      A('balance', 'history', 'Payout history'),
      A('balance', 'monthly', 'Monthly statements'),
      A('balance', 'request', 'Request payout'),
      A('statement', 'balance', 'Back'),
      H('statement', 'request', 'Request payout'),
      A('request', 'balance', 'Cancel'),
      H('request', 'payout-run', 'Request'),
      H('payout-run', 'bkash'),
      H('bkash', 'result'),
      H('result', 'history', 'Sent'),
      X('result', 'payout-failed', 'Name mismatch'),
      A('history', 'balance', 'Back'),
      H('history', 'monthly', 'Monthly statements'),
      A('monthly', 'history', 'Back'),
      H('monthly', 'downloaded', 'Download PDF'),
      A('payout-failed', 'balance', 'Back'),
      X('payout-failed', 'edit-account', 'Update account'),
      A('edit-account', 'payout-failed', 'Back'),
      X('edit-account', 'recheck', 'Save'),
      X('recheck', 'payout-run'),
    ],
    questions: [
      {
        ticket: 'KAN-129',
        owner: 'Azmir',
        question:
          'What is the commission model: one rate or per category, charged on item price only or including delivery, and who pays payment-gateway fees (bKash, Nagad, SSLCommerz)?',
        why: 'Every statement line, the order-detail “You earn” figure and the ledger postings depend on it.',
        proposal: 'Per-category rates (placeholder 10%, toys & accessories 12%) on the item price paid; delivery excluded; gateway fees absorbed by Pawly.',
      },
      {
        ticket: 'KAN-129',
        owner: 'Azmir',
        question: 'What is the payout schedule: weekly automatic, on-demand requests, a minimum amount, any fee for early payouts?',
        why: 'Decides the balance screen, the request sheet and how often finance runs payouts.',
        proposal: 'Automatic every Tuesday for available balances ≥ ৳500, plus one free on-demand request a week.',
      },
      {
        ticket: 'KAN-129',
        owner: 'Azmir',
        question:
          'When does pending money become available — delivery + 7-day return window? For COD, only after Pawly Express remits the cash to Pawly?',
        why: 'Sellers judge Pawly by how fast they get paid; the rule must be explainable in one line on the balance screen.',
        proposal: 'Prepaid: 7 days after delivery. COD: 7 days after delivery or when cash is remitted, whichever is later.',
      },
      {
        ticket: 'KAN-201',
        owner: 'Imtious',
        question: 'What must the monthly statement contain — PDF and CSV, VAT on Pawly’s commission, tax deducted at source — and is it emailed or app-only?',
        why: 'Shops hand these to accountants; missing tax lines make them useless for filing.',
        proposal: 'PDF + CSV in the app and by email on the 1st; VAT / TDS lines added once finance confirms what applies.',
      },
    ],
  },

  /* ================================================================== */
  /* 5 · Admin verifies a vet                                            */
  /* ================================================================== */
  {
    id: 'admin-verify-vet',
    role: 'admin',
    title: 'Verify a vet',
    summary:
      'Sharmin opens Dr. Farhana Rahman’s application, reviews her documents, checks BVC-04217 against the BVC register and approves, rejects or asks for changes.',
    actor: 'Sharmin Akter, operations, Pawly Admin Panel (signed in with 2FA)',
    device: 'desktop',
    entry: ['Admin Panel › Vets › Verification queue', 'Daily digest email “6 vets waiting”', 'Handoff from Vet app sign-up (vet-signup)'],
    success: 'Dr. Farhana Rahman is verified, visible to pet parents, notified, and the decision is in the audit log.',
    tickets: ['KAN-99', 'KAN-122', 'KAN-176', 'KAN-173'],
    start: 'queue',
    nodes: [
      {
        id: 'queue',
        kind: 'screen',
        title: 'Verification queue',
        purpose: 'Sharmin picks the oldest waiting application.',
        notes: [
          'Oldest first; rows over 24 hours get an “Overdue” badge. Search, filters, sorting, 50 rows a page, CSV export.',
          'Opening a row assigns it to you (soft lock) so two admins don’t review the same vet.',
          'Roles: Ops and Super admin can decide; Finance is read-only.',
        ],
        nav: nav('Vets'),
        blocks: [
          { t: 'heading', text: 'Vet verification', sub: 'Decide within 1 working day' },
          {
            t: 'stats',
            items: [
              { label: 'Waiting', value: '6' },
              { label: 'Over 24 h', value: '1' },
              { label: 'Approved this week', value: '14' },
              { label: 'Median time to decide', value: '9 h' },
            ],
          },
          { t: 'filters', search: 'Name, BVC no. or phone', items: ['Status: Waiting', 'Speciality: Any', 'Submitted: Last 7 days', 'Assigned: Anyone'] },
          {
            t: 'table',
            columns: ['Vet', 'BVC no.', 'Submitted', 'Waiting', 'Status', 'Assigned'],
            rows: [
              ['Dr. Farhana Rahman', 'BVC-04217', 'Sat 3 Oct, 09:14', '1 d 1 h', 'Overdue', '—'],
              ['Dr. Mahbub Alam', 'BVC-05530', 'Sat 3 Oct, 15:40', '18 h', 'Waiting', '—'],
              ['Dr. Nazia Sultana', 'BVC-03981', 'Sun 4 Oct, 08:05', '2 h', 'Resubmitted', '—'],
              ['Dr. Shafiqul Islam', 'BVC-06102', 'Sun 4 Oct, 10:20', '5 min', 'Possible duplicate', '—'],
            ],
            rowTo: 'detail',
            caption: 'Showing 4 of 6 waiting',
          },
        ],
      },
      {
        id: 'detail',
        kind: 'screen',
        title: 'Application + document viewer',
        purpose: 'Sharmin reviews the BVC certificate, NID, degree and selfie next to the application.',
        notes: [
          'Viewer: zoom, rotate, side-by-side compare (e.g. selfie vs NID photo); originals open in a new tab.',
          'Every document view is written to the audit log (personal data).',
          'Decision buttons stay locked until the BVC register check is recorded.',
        ],
        nav: nav('Vets'),
        blocks: [
          { t: 'appbar', title: 'Dr. Farhana Rahman · BVC-04217', backTo: 'queue', action: 'Assigned to you' },
          {
            t: 'columns',
            widths: [3, 2],
            cols: [
              [
                { t: 'tabs', items: ['BVC certificate', 'NID front', 'NID back', 'DVM degree', 'Selfie'], active: 0 },
                { t: 'doc', label: 'BVC registration certificate · BVC-04217', h: 380 },
                { t: 'text', text: 'Uploaded Sat 3 Oct, 09:12 · JPG · 2.1 MB', muted: true },
              ],
              [
                {
                  t: 'kv',
                  title: 'Application',
                  items: [
                    { k: 'Name', v: 'Dr. Farhana Rahman' },
                    { k: 'BVC no.', v: 'BVC-04217' },
                    { k: 'Speciality', v: 'Feline medicine · 11 yrs' },
                    { k: 'Degree', v: 'DVM, Bangladesh Agricultural University' },
                    { k: 'Chamber', v: 'Pawly Partner Clinic, Road 27, Dhanmondi' },
                  ],
                },
                {
                  t: 'kv',
                  title: 'Automatic checks',
                  items: [
                    { k: 'NID name vs application', v: 'Match' },
                    { k: 'Duplicate phone, NID or BVC no.', v: 'None found' },
                    { k: 'Selfie vs NID photo', v: 'Check by eye' },
                    { k: 'BVC register', v: 'Not checked yet', strong: true },
                  ],
                },
                { t: 'button', label: 'Check BVC register', to: 'bvc-check' },
              ],
            ],
          },
        ],
      },
      {
        id: 'bvc-check',
        kind: 'screen',
        title: 'BVC register check (modal)',
        purpose: 'Sharmin looks up BVC-04217 on the register and records what she found.',
        notes: [
          'Manual for MVP: open the Bangladesh Veterinary Council register, compare, attach a screenshot. If BVC data becomes available, this panel fills itself.',
          'Titles and prefixes (Dr., Md., Mst.) don’t count as a name mismatch.',
          'Result, method and evidence are stored on the application and in the audit log.',
        ],
        nav: nav('Vets'),
        blocks: [
          { t: 'appbar', title: 'Dr. Farhana Rahman · BVC-04217' },
          { t: 'doc', label: 'BVC registration certificate · BVC-04217', h: 240 },
          {
            t: 'sheet',
            title: 'BVC register check',
            blocks: [
              { t: 'text', text: 'Search BVC-04217 on the Bangladesh Veterinary Council register and compare.' },
              { t: 'link', label: 'Open BVC register in a new tab' },
              {
                t: 'columns',
                cols: [
                  [
                    {
                      t: 'kv',
                      title: 'Application',
                      items: [
                        { k: 'Name', v: 'Dr. Farhana Rahman' },
                        { k: 'Reg. no.', v: 'BVC-04217' },
                      ],
                    },
                  ],
                  [
                    {
                      t: 'kv',
                      title: 'Register',
                      items: [
                        { k: 'Name', v: 'Farhana Rahman' },
                        { k: 'Status', v: 'Active' },
                      ],
                    },
                  ],
                ],
              },
              { t: 'check', label: 'Found — name and number match', radio: true, checked: true },
              { t: 'check', label: 'Found — name or details differ', radio: true },
              { t: 'check', label: 'Not on the register', radio: true },
              { t: 'upload', label: 'Register screenshot (evidence)', file: 'bvc-04217-register.png', status: 'uploaded' },
              {
                t: 'buttons',
                items: [
                  { label: 'Cancel', kind: 'ghost', to: 'detail' },
                  { label: 'Save check', kind: 'primary', to: 'check-result' },
                ],
              },
            ],
          },
        ],
      },
      { id: 'check-result', kind: 'decision', title: 'Register result?' },
      {
        id: 'mismatch',
        kind: 'screen',
        title: 'Duplicate or name mismatch',
        purpose: 'Sharmin investigates a name that differs or a BVC number already used by another account.',
        notes: [
          'Shows every account sharing the BVC no., NID or phone, with status and created date.',
          'Only a real mismatch blocks approval; a title or spelling variant can be explained in the internal note.',
          'Merging accounts is a support task, not done here (avoids losing reviews or records).',
        ],
        nav: nav('Vets'),
        blocks: [
          { t: 'appbar', title: 'Needs a closer look · BVC-04217', backTo: 'detail' },
          { t: 'banner', text: 'This BVC number is already linked to another Pawly account, and the NID name differs from the register.', tone: 'warning' },
          {
            t: 'kv',
            title: 'Names',
            items: [
              { k: 'Application', v: 'Dr. Farhana Rahman' },
              { k: 'NID', v: 'Mst. Farhana Rahman' },
              { k: 'BVC register', v: 'Farhana Rahman' },
            ],
          },
          {
            t: 'table',
            caption: 'Accounts sharing BVC-04217',
            columns: ['Account', 'Name', 'Phone', 'Status', 'Created'],
            rows: [
              ['VET-00427 (this one)', 'Dr. Farhana Rahman', '+880 17•• •••315', 'Waiting', 'Sat 3 Oct'],
              ['VET-00412', 'Farhana R.', '+880 19•• •••207', 'Unverified, never finished', 'Wed 30 Sep'],
            ],
          },
          {
            t: 'buttons',
            items: [
              { label: 'Reject as duplicate', kind: 'danger', to: 'reject-modal' },
              { label: 'Request changes', kind: 'secondary', to: 'changes-modal' },
              { label: 'Explained — continue', kind: 'primary', to: 'decide' },
            ],
          },
        ],
      },
      {
        id: 'decide',
        kind: 'screen',
        title: 'Decision',
        purpose: 'Sharmin reviews the checks and approves, rejects or requests changes.',
        notes: [
          'Approve is enabled only when the register check is recorded and no blocking flag is open.',
          'Internal note is visible to admins only and kept with the decision.',
          'Every option opens a confirmation modal; nothing is sent on the first click.',
        ],
        nav: nav('Vets'),
        blocks: [
          { t: 'appbar', title: 'Decision · Dr. Farhana Rahman', backTo: 'detail' },
          {
            t: 'kv',
            title: 'Checks',
            items: [
              { k: 'Documents readable', v: 'Yes, all 5' },
              { k: 'NID name matches', v: 'Yes' },
              { k: 'BVC register', v: 'Match · Active · Sharmin A., 10:31', strong: true },
              { k: 'Duplicates', v: 'None' },
            ],
          },
          { t: 'textarea', label: 'Internal note', optional: true, value: 'Register screenshot attached. All documents clear.' },
          {
            t: 'buttons',
            items: [
              { label: 'Reject', kind: 'danger', to: 'reject-modal' },
              { label: 'Request changes', kind: 'secondary', to: 'changes-modal' },
              { label: 'Approve vet', kind: 'primary', to: 'approve-modal' },
            ],
          },
        ],
      },
      {
        id: 'approve-modal',
        kind: 'screen',
        title: 'Confirm approval (modal)',
        purpose: 'Sharmin confirms the approval and what the vet will be able to do.',
        notes: [
          'Says exactly what changes: profile goes live in Find a vet, bookings open.',
          'Approval can be reversed later only by suspending the vet (separate, logged action).',
        ],
        nav: nav('Vets'),
        blocks: [
          { t: 'appbar', title: 'Decision · Dr. Farhana Rahman' },
          { t: 'text', lines: 4 },
          {
            t: 'sheet',
            title: 'Approve Dr. Farhana Rahman?',
            blocks: [
              { t: 'text', text: 'She’ll appear in Find a vet with the “BVC verified” badge and can open her hours and take bookings.' },
              {
                t: 'kv',
                items: [
                  { k: 'BVC no.', v: 'BVC-04217' },
                  { k: 'Notify by', v: 'Push, SMS and email' },
                ],
              },
              {
                t: 'buttons',
                items: [
                  { label: 'Cancel', kind: 'ghost', to: 'decide' },
                  { label: 'Approve', kind: 'primary', to: 'notify-approved' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'reject-modal',
        kind: 'screen',
        title: 'Reject with reason (modal)',
        purpose: 'Sharmin picks a reason template, edits the message and rejects.',
        notes: [
          'Templates keep messages kind and consistent; the text is editable before sending.',
          'Reason is required; the vet sees the message, not the internal note.',
          'Rejected vets can apply again after fixing the issue (open question on waiting time).',
        ],
        nav: nav('Vets'),
        blocks: [
          { t: 'appbar', title: 'Decision · Dr. Farhana Rahman' },
          { t: 'text', lines: 4 },
          {
            t: 'sheet',
            title: 'Reject this application?',
            blocks: [
              {
                t: 'chips',
                label: 'Reason',
                items: ['BVC number not found', 'Name doesn’t match the register', 'Duplicate account', 'Documents unreadable', 'Registration expired'],
                selected: [0],
              },
              {
                t: 'textarea',
                label: 'Message to the vet',
                value:
                  'We couldn’t find BVC-04217 on the Bangladesh Veterinary Council register. If your registration is new, reply with your BVC certificate and we’ll check again.',
              },
              {
                t: 'buttons',
                items: [
                  { label: 'Cancel', kind: 'ghost', to: 'decide' },
                  { label: 'Reject application', kind: 'danger', to: 'notify-rejected' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'changes-modal',
        kind: 'screen',
        title: 'Request changes (modal)',
        purpose: 'Sharmin asks for specific documents again; the rest of the application is kept.',
        notes: [
          'Only ticked items reopen in the Vet app; the application returns to the queue when resubmitted.',
          'Message is pre-filled from the ticked items and editable.',
        ],
        nav: nav('Vets'),
        blocks: [
          { t: 'appbar', title: 'Decision · Dr. Farhana Rahman' },
          { t: 'text', lines: 4 },
          {
            t: 'sheet',
            title: 'Request changes',
            blocks: [
              { t: 'text', text: 'What does Dr. Farhana need to fix?' },
              { t: 'check', label: 'NID back — blurry', checked: true },
              { t: 'check', label: 'DVM degree certificate' },
              { t: 'check', label: 'Selfie' },
              { t: 'check', label: 'Name on the application' },
              {
                t: 'textarea',
                label: 'Message',
                value: 'Your NID back photo is blurry. Please retake it in good light with all four corners visible.',
              },
              {
                t: 'buttons',
                items: [
                  { label: 'Cancel', kind: 'ghost', to: 'decide' },
                  { label: 'Send request', kind: 'primary', to: 'notify-changes' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'notify-approved',
        kind: 'system',
        title: 'Verify + notify vet',
        note: 'Status → Verified; profile goes live in Find a vet; push + SMS + email “You’re verified on Pawly”; audit entry vet.approved.',
      },
      {
        id: 'notify-rejected',
        kind: 'system',
        title: 'Reject + notify vet',
        note: 'Status → Rejected; the message goes by email and SMS; the profile never goes live; audit entry vet.rejected.',
      },
      {
        id: 'notify-changes',
        kind: 'system',
        title: 'Request changes + notify vet',
        note: 'Status → Changes requested; ticked items reopen in the Vet app; push + SMS; audit entry vet.changes_requested.',
      },
      {
        id: 'audit',
        kind: 'screen',
        title: 'Audit log',
        purpose: 'Sharmin sees her decision recorded in the audit log.',
        notes: [
          'Append-only: actor, action, record, details, time and IP; nobody can edit or delete entries.',
          'Filter by actor, action, record or date; export CSV for compliance.',
          'Document views and sign-ins (with 2FA method) are logged too.',
        ],
        nav: nav('Audit log'),
        blocks: [
          { t: 'heading', text: 'Audit log' },
          { t: 'banner', text: 'Dr. Farhana Rahman approved. She has been notified.', tone: 'success' },
          { t: 'filters', search: 'Actor, record or action', items: ['Actor: Anyone', 'Action: Any', 'Date: Today'] },
          {
            t: 'table',
            columns: ['Time', 'Actor', 'Action', 'Record', 'Details'],
            rows: [
              ['Sun 4 Oct, 10:34', 'Sharmin Akter', 'vet.approved', 'VET-00427 · Dr. Farhana Rahman', 'Notified by push, SMS, email'],
              ['Sun 4 Oct, 10:31', 'Sharmin Akter', 'vet.bvc_check.recorded', 'VET-00427', 'Manual · match · screenshot'],
              ['Sun 4 Oct, 10:12', 'Sharmin Akter', 'vet.document.viewed', 'VET-00427', 'NID front, NID back, selfie'],
              ['Sun 4 Oct, 10:05', 'Sharmin Akter', 'vet.application.assigned', 'VET-00427', 'Self-assigned'],
              ['Sun 4 Oct, 09:58', 'Sharmin Akter', 'admin.signed_in', '—', '2FA · authenticator app'],
            ],
          },
          { t: 'button', label: 'Next in queue', to: 'done' },
        ],
      },
      { id: 'done', kind: 'end', title: 'Vet verified and logged', outcome: 'success' },
      { id: 'rejected', kind: 'end', title: 'Rejected — vet told why', outcome: 'stop' },
      { id: 'changes-sent', kind: 'end', title: 'Changes requested — vet resubmits' },
    ],
    edges: [
      H('queue', 'detail', 'Open'),
      A('detail', 'queue', 'Back'),
      H('detail', 'bvc-check', 'Check register'),
      A('bvc-check', 'detail', 'Cancel'),
      H('bvc-check', 'check-result', 'Save check'),
      H('check-result', 'decide', 'Match'),
      X('check-result', 'mismatch', 'Name differs or duplicate'),
      X('check-result', 'reject-modal', 'Not on the register'),
      A('mismatch', 'detail', 'Back'),
      X('mismatch', 'reject-modal', 'Reject as duplicate'),
      A('mismatch', 'changes-modal', 'Request changes'),
      A('mismatch', 'decide', 'Explained'),
      A('decide', 'detail', 'Back'),
      H('decide', 'approve-modal', 'Approve'),
      X('decide', 'reject-modal', 'Reject'),
      A('decide', 'changes-modal', 'Request changes'),
      A('approve-modal', 'decide', 'Cancel'),
      H('approve-modal', 'notify-approved', 'Approve'),
      A('reject-modal', 'decide', 'Cancel'),
      X('reject-modal', 'notify-rejected', 'Reject'),
      A('changes-modal', 'decide', 'Cancel'),
      A('changes-modal', 'notify-changes', 'Send request'),
      H('notify-approved', 'audit'),
      X('notify-rejected', 'rejected'),
      A('notify-changes', 'changes-sent'),
      H('audit', 'done', 'Next in queue'),
    ],
    questions: [
      {
        ticket: 'KAN-122',
        owner: 'Azmir',
        question:
          'Can we check registration numbers against the Bangladesh Veterinary Council register automatically (API or data export), or do admins look them up by hand?',
        why: 'Automatic checks change the detail page (a result instead of a manual form) and the time to verify.',
        proposal: 'Manual lookup with a screenshot as evidence for MVP; the same panel shows an automatic result if BVC data becomes available.',
      },
      {
        ticket: 'KAN-173',
        owner: 'Azmir',
        question: 'Which 2FA method do admins use — authenticator app, SMS OTP or email code — and how long does a trusted session last?',
        why: 'Sets the admin sign-in screens and the recovery process if a phone is lost.',
        proposal: 'Authenticator app (TOTP) with one-time backup codes; session expires after 12 hours or 30 minutes idle.',
      },
      {
        ticket: 'KAN-176',
        owner: 'Rafidul',
        question: 'Is one ops admin enough to approve a vet, or do approvals (or rejections for “duplicate account”) need a second reviewer?',
        why: 'A second reviewer adds a queue state (“waiting for second check”) and slows verification.',
        proposal: 'One reviewer decides; a weekly spot-check of 10% of approvals by a super admin.',
      },
      {
        ticket: 'KAN-122',
        owner: 'Azmir',
        question:
          'How long do we keep NID, certificate and selfie images after a decision, who may view them, and when can a rejected vet apply again?',
        why: 'These are sensitive personal documents; retention and access rules shape storage, the viewer and the audit log.',
        proposal: 'Ops and super admins only, every view logged; kept while the account is active + 1 year; rejected vets can reapply any time with new documents.',
      },
    ],
  },

  /* ================================================================== */
  /* 6 · Admin approves a seller                                         */
  /* ================================================================== */
  {
    id: 'admin-approve-seller',
    role: 'admin',
    title: 'Approve a seller',
    summary:
      'Sharmin reviews Paws & Claws Pet Shop’s licence, NID, payout account and shop photo, runs the checks, sets the commission and approves the shop.',
    actor: 'Sharmin Akter, operations, Pawly Admin Panel (custom rates approved by Rakib Ahmed, finance)',
    device: 'desktop',
    entry: ['Admin Panel › Sellers › Approval queue', 'Handoff from seller onboarding (seller-onboarding)', 'Daily digest email “4 sellers waiting”'],
    success: 'Paws & Claws Pet Shop is approved with category-default commission, Kamrul is notified and the decision is in the audit log.',
    tickets: ['KAN-99', 'KAN-128', 'KAN-129', 'KAN-178'],
    start: 'queue',
    nodes: [
      {
        id: 'queue',
        kind: 'screen',
        title: 'Seller approval queue',
        purpose: 'Sharmin opens the next shop waiting for approval.',
        notes: [
          'Oldest first; search, filters, sorting, 50 rows a page, CSV export.',
          'Resubmitted applications jump to the top with a “Resubmitted” badge.',
          'Opening a row assigns it to you so two admins don’t review the same shop.',
        ],
        nav: nav('Sellers'),
        blocks: [
          { t: 'heading', text: 'Seller approvals', sub: '4 waiting · decide within 1 working day' },
          { t: 'tabs', items: ['Waiting 4', 'Changes requested 1', 'Approved', 'Rejected'], active: 0 },
          { t: 'filters', search: 'Shop, owner or licence no.', items: ['Type: Any', 'Area: Any', 'Submitted: Last 7 days'] },
          {
            t: 'table',
            columns: ['Shop', 'Owner', 'Type', 'Area', 'Submitted', 'Waiting', 'Status'],
            rows: [
              ['Bark Avenue', 'Rumana Hoque', 'Brand', 'Gulshan', 'Fri 2 Oct, 16:10', '1 d 21 h', 'Resubmitted'],
              ['VetMed Pharmacy', 'Mizanur Rahman', 'Pharmacy', 'Mirpur', 'Sat 3 Oct, 12:30', '1 d 1 h', 'Waiting'],
              ['Purrfect Pets', 'Tasnim Ara', 'Pet shop', 'Uttara', 'Sat 3 Oct, 17:05', '20 h', 'Waiting'],
              ['Paws & Claws Pet Shop', 'Kamrul Hasan', 'Pet shop', 'Dhanmondi', 'Sun 4 Oct, 11:42', '2 h', 'Waiting'],
            ],
            rowTo: 'detail',
          },
        ],
      },
      {
        id: 'detail',
        kind: 'screen',
        title: 'Application detail',
        purpose: 'Sharmin reviews business info, licence, NID, payout account and shop photos.',
        notes: [
          'Document viewer: zoom, rotate, compare side by side; every view is logged.',
          'Payout number is shown in full here only (masked elsewhere), with the name as entered.',
          'Pharmacy applications show an extra DGDA licence tab.',
        ],
        nav: nav('Sellers'),
        blocks: [
          { t: 'appbar', title: 'Paws & Claws Pet Shop', backTo: 'queue', action: 'Assigned to you' },
          {
            t: 'columns',
            widths: [3, 2],
            cols: [
              [
                { t: 'tabs', items: ['Trade licence', 'NID front', 'NID back', 'Shop photo', 'TIN / BIN'], active: 0 },
                { t: 'doc', label: 'Trade licence · TRAD/DNCC/045812/2026', h: 380 },
              ],
              [
                {
                  t: 'kv',
                  title: 'Business',
                  items: [
                    { k: 'Type', v: 'Pet shop' },
                    { k: 'Owner', v: 'Kamrul Hasan' },
                    { k: 'Address', v: 'House 14, Road 9/A, Dhanmondi, Dhaka 1209' },
                    { k: 'Sells', v: 'Food, treats, litter, health & dental, toys & accessories' },
                    { k: 'Phone', v: '+880 1819-552047 (verified)' },
                  ],
                },
                {
                  t: 'kv',
                  title: 'Payout account',
                  items: [
                    { k: 'Method', v: 'bKash merchant' },
                    { k: 'Number', v: '+880 1819-552047' },
                    { k: 'Account name', v: 'Paws & Claws Pet Shop' },
                  ],
                },
                { t: 'button', label: 'Run checks', to: 'auto-checks' },
              ],
            ],
          },
        ],
      },
      {
        id: 'auto-checks',
        kind: 'system',
        title: 'System checks',
        note: 'Looks for a duplicate licence, NID or phone, validates the licence number format, reads the expiry date and compares the payout account name with the licence and NID names.',
      },
      {
        id: 'checks',
        kind: 'screen',
        title: 'Checks',
        purpose: 'Sharmin confirms the licence is valid and the payout account name matches, then decides.',
        notes: [
          'System rows fill in automatically; every manual box must be ticked before Approve unlocks.',
          'DNCC / DSCC trade licences run to 30 June each year; the expiry is stored and renewal reminders go out before it.',
          'Payout name must match the licence business name or the owner’s NID name.',
          'A failed row pre-fills the matching template in Request changes.',
        ],
        nav: nav('Sellers'),
        blocks: [
          { t: 'appbar', title: 'Paws & Claws Pet Shop · checks', backTo: 'detail' },
          {
            t: 'columns',
            cols: [
              [
                {
                  t: 'kv',
                  title: 'System checks',
                  items: [
                    { k: 'Duplicate licence, NID or phone', v: 'None found' },
                    { k: 'Licence number format', v: 'Valid · DNCC' },
                    { k: 'Licence expiry (read from photo)', v: '30 Jun 2027' },
                    { k: 'Payout name vs licence', v: 'Exact match' },
                  ],
                },
              ],
              [
                { t: 'text', text: 'Manual checks' },
                { t: 'check', label: 'Trade licence is genuine and readable', checked: true },
                { t: 'check', label: 'Licence holder matches shop and owner', checked: true },
                { t: 'check', label: 'NID photo and name match Kamrul Hasan', checked: true },
                { t: 'check', label: 'bKash account name matches licence or NID', checked: true },
                { t: 'check', label: 'Shop photo shows a real storefront with signage', checked: true },
              ],
            ],
          },
          { t: 'textarea', label: 'Internal note', optional: true, value: 'Shop found on Google Maps at Road 9/A, signboard matches.' },
          {
            t: 'buttons',
            items: [
              { label: 'Reject', kind: 'danger', to: 'reject-modal' },
              { label: 'Request changes', kind: 'secondary', to: 'changes-modal' },
              { label: 'Approve…', kind: 'primary', to: 'commission' },
            ],
          },
        ],
      },
      {
        id: 'commission',
        kind: 'screen',
        title: 'Set commission',
        purpose: 'Sharmin keeps the category default rates or proposes a custom rate.',
        notes: [
          'Rates are placeholders until finance decides (open question).',
          'A rate has an effective date and never applies to orders placed before it.',
          'Custom rates go to finance (Rakib Ahmed) for approval before the shop can be approved on them.',
        ],
        nav: nav('Sellers'),
        blocks: [
          { t: 'appbar', title: 'Approve Paws & Claws · commission', backTo: 'checks' },
          { t: 'check', label: 'Category defaults', radio: true, checked: true },
          {
            t: 'table',
            columns: ['Category', 'Default rate', 'Sells it'],
            rows: [
              ['Food', '10%', 'Yes'],
              ['Treats', '10%', 'Yes'],
              ['Litter', '10%', 'Yes'],
              ['Health & dental', '10%', 'Yes'],
              ['Grooming', '10%', 'No'],
              ['Toys & accessories', '12%', 'Yes'],
            ],
          },
          { t: 'check', label: 'Custom rate for this seller', radio: true },
          { t: 'input', label: 'Custom rate', placeholder: 'e.g. 8%', optional: true, hint: 'Needs finance approval' },
          { t: 'input', label: 'Effective from', value: 'Sun 4 Oct 2026' },
          { t: 'link', label: 'Propose a custom rate instead', to: 'finance-approval' },
          {
            t: 'buttons',
            items: [
              { label: 'Back', kind: 'ghost', to: 'checks' },
              { label: 'Continue', kind: 'primary', to: 'confirm' },
            ],
          },
        ],
      },
      {
        id: 'finance-approval',
        kind: 'system',
        title: 'Finance approves custom rate',
        note: 'Rakib Ahmed (finance) approves or edits the proposed rate in Payouts › Commission settings; Sharmin is notified and continues.',
      },
      {
        id: 'confirm',
        kind: 'screen',
        title: 'Confirm approval (modal)',
        purpose: 'Sharmin confirms the approval, commission and what the seller can now do.',
        notes: [
          'Summarises everything that takes effect on approval; nothing is sent until “Approve seller”.',
          'The store can be paused later from the seller record (separate, logged action).',
        ],
        nav: nav('Sellers'),
        blocks: [
          { t: 'appbar', title: 'Approve Paws & Claws · commission' },
          { t: 'text', lines: 4 },
          {
            t: 'sheet',
            title: 'Approve Paws & Claws Pet Shop?',
            blocks: [
              {
                t: 'kv',
                items: [
                  { k: 'Commission', v: 'Category defaults (10–12%)' },
                  { k: 'Payouts', v: 'Weekly to bKash merchant ··2047' },
                  { k: 'Seller can', v: 'Publish products and take orders right away' },
                  { k: 'Notify', v: 'Push and SMS to Kamrul Hasan' },
                ],
              },
              {
                t: 'buttons',
                items: [
                  { label: 'Cancel', kind: 'ghost', to: 'commission' },
                  { label: 'Approve seller', kind: 'primary', to: 'notify-approved' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'changes-modal',
        kind: 'screen',
        title: 'Request changes (modal)',
        purpose: 'Sharmin asks for a corrected document or payout account; the rest is kept.',
        notes: [
          'Ticked items reopen in the Seller app; the message is editable and pre-filled from failed checks.',
          'Payout name mismatch is the most common reason — template explains which names are accepted.',
        ],
        nav: nav('Sellers'),
        blocks: [
          { t: 'appbar', title: 'Paws & Claws Pet Shop · checks' },
          { t: 'text', lines: 4 },
          {
            t: 'sheet',
            title: 'Request changes from Paws & Claws',
            blocks: [
              { t: 'check', label: 'Payout account name doesn’t match the licence or NID', checked: true },
              { t: 'check', label: 'Trade licence blurry or expired' },
              { t: 'check', label: 'Shop photo doesn’t show the signboard' },
              {
                t: 'textarea',
                label: 'Message to the seller',
                value:
                  'Your bKash merchant account is registered to a different name. Please add an account in the name of Paws & Claws Pet Shop or Kamrul Hasan.',
              },
              {
                t: 'buttons',
                items: [
                  { label: 'Cancel', kind: 'ghost', to: 'checks' },
                  { label: 'Send request', kind: 'primary', to: 'notify-changes' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'reject-modal',
        kind: 'screen',
        title: 'Reject with reason (modal)',
        purpose: 'Sharmin rejects the application with a templated, editable reason.',
        notes: [
          'Reason is required; the seller gets the message by SMS and in the app.',
          'Use Reject only when a fix isn’t possible (prohibited products, fake licence); otherwise Request changes.',
        ],
        nav: nav('Sellers'),
        blocks: [
          { t: 'appbar', title: 'Paws & Claws Pet Shop · checks' },
          { t: 'text', lines: 4 },
          {
            t: 'sheet',
            title: 'Reject this application?',
            blocks: [
              {
                t: 'chips',
                label: 'Reason',
                items: ['Licence not valid', 'Business can’t be verified', 'Prohibited products', 'Duplicate account'],
                selected: [1],
              },
              {
                t: 'textarea',
                label: 'Message to the seller',
                value: 'We couldn’t verify the shop at the address on your trade licence. You’re welcome to apply again with updated documents.',
              },
              {
                t: 'buttons',
                items: [
                  { label: 'Cancel', kind: 'ghost', to: 'checks' },
                  { label: 'Reject application', kind: 'danger', to: 'notify-rejected' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'notify-approved',
        kind: 'system',
        title: 'Approve + notify seller',
        note: 'Status → Approved; commission rates saved with their effective date; push + SMS “Paws & Claws is approved”; audit entry seller.approved.',
      },
      {
        id: 'notify-changes',
        kind: 'system',
        title: 'Request changes + notify',
        note: 'Status → Changes requested; ticked items reopen in the Seller app; push + SMS; audit entry seller.changes_requested.',
      },
      {
        id: 'notify-rejected',
        kind: 'system',
        title: 'Reject + notify seller',
        note: 'Status → Rejected; message sent by SMS and in the app; audit entry seller.rejected.',
      },
      {
        id: 'record',
        kind: 'screen',
        title: 'Seller record + audit log',
        purpose: 'Sharmin sees the approved shop and the audit trail of her decision.',
        notes: [
          'Audit entries are append-only: who, what, when and from which IP.',
          'Every decision path (approve, changes, reject, commission change) writes an entry.',
          'From here ops can pause the store or open its orders; finance can change commission.',
        ],
        nav: nav('Sellers'),
        blocks: [
          { t: 'heading', text: 'Paws & Claws Pet Shop', sub: 'Approved Sun 4 Oct, 13:58 by Sharmin Akter' },
          { t: 'banner', text: 'Approved. Kamrul Hasan has been notified by push and SMS.', tone: 'success' },
          {
            t: 'columns',
            widths: [2, 3],
            cols: [
              [
                {
                  t: 'kv',
                  items: [
                    { k: 'Seller ID', v: 'SEL-00186' },
                    { k: 'Owner', v: 'Kamrul Hasan' },
                    { k: 'Area', v: 'Dhanmondi' },
                    { k: 'Commission', v: 'Category defaults' },
                    { k: 'Payout', v: 'bKash merchant ··2047, weekly' },
                    { k: 'Licence expires', v: '30 Jun 2027' },
                  ],
                },
              ],
              [
                {
                  t: 'table',
                  caption: 'Audit log',
                  columns: ['Time', 'Actor', 'Action', 'Details'],
                  rows: [
                    ['Sun 4 Oct, 13:58', 'Sharmin Akter', 'seller.approved', 'Commission: category defaults'],
                    ['Sun 4 Oct, 13:52', 'Sharmin Akter', 'seller.checks.completed', '5 of 5 manual checks'],
                    ['Sun 4 Oct, 13:40', 'Sharmin Akter', 'seller.application.assigned', 'Self-assigned'],
                    ['Sun 4 Oct, 11:42', 'System', 'seller.application.submitted', 'Auto-check passed'],
                  ],
                },
              ],
            ],
          },
          { t: 'link', label: 'See what Kamrul sees next in the Seller app', to: 'seller-side' },
          { t: 'button', label: 'Next application', to: 'done' },
        ],
      },
      {
        id: 'seller-side',
        kind: 'handoff',
        title: 'Seller sets up the store',
        flow: 'seller-onboarding',
        note: 'Kamrul gets the approval push and moves on to his store profile and first product.',
      },
      {
        id: 'seller-fixes',
        kind: 'handoff',
        title: 'Seller fixes and resubmits',
        flow: 'seller-onboarding',
        note: 'The flagged items reopen in the Seller app; the resubmission returns to the top of this queue.',
      },
      { id: 'done', kind: 'end', title: 'Seller approved and logged', outcome: 'success' },
      { id: 'changes-sent', kind: 'end', title: 'Changes requested' },
      { id: 'rejected', kind: 'end', title: 'Application rejected', outcome: 'stop' },
    ],
    edges: [
      H('queue', 'detail', 'Open'),
      A('detail', 'queue', 'Back'),
      H('detail', 'auto-checks', 'Run checks'),
      H('auto-checks', 'checks'),
      A('checks', 'detail', 'Back'),
      H('checks', 'commission', 'Approve'),
      X('checks', 'changes-modal', 'Request changes'),
      X('checks', 'reject-modal', 'Reject'),
      A('commission', 'checks', 'Back'),
      H('commission', 'confirm', 'Category defaults'),
      A('commission', 'finance-approval', 'Custom rate'),
      A('finance-approval', 'confirm'),
      A('confirm', 'commission', 'Cancel'),
      H('confirm', 'notify-approved', 'Approve seller'),
      A('changes-modal', 'checks', 'Cancel'),
      X('changes-modal', 'notify-changes', 'Send request'),
      A('reject-modal', 'checks', 'Cancel'),
      X('reject-modal', 'notify-rejected', 'Reject'),
      H('notify-approved', 'record'),
      X('notify-changes', 'seller-fixes'),
      X('notify-rejected', 'rejected'),
      H('record', 'done', 'Next application'),
      A('record', 'seller-side', 'Seller’s view'),
      A('seller-side', 'done'),
      A('seller-fixes', 'changes-sent'),
    ],
    questions: [
      {
        ticket: 'KAN-129',
        owner: 'Azmir',
        question:
          'What are the default commission rates per category, who may set a custom rate for one seller (ops or finance), and does it need approval?',
        why: 'The commission step, the statements in the Seller app and the ledger all use these rates.',
        proposal: 'Placeholder defaults 10% (12% toys & accessories); custom rates proposed by ops and approved by finance; rates carry an effective date and are never retroactive.',
      },
      {
        ticket: 'KAN-128',
        owner: 'Azmir',
        question:
          'Can trade licences be verified online with DNCC / DSCC, or is it a visual check? What happens when a licence expires after approval?',
        why: 'Decides whether “licence valid” is a system or manual check, and whether we need expiry reminders and auto-pause.',
        proposal: 'Visual check plus stored expiry date (30 June); reminders 30 and 7 days before; listings paused 15 days after expiry until renewed.',
      },
      {
        ticket: 'KAN-128',
        owner: 'Azmir',
        question:
          'Which payout account names are acceptable — only the licence business name, or the owner’s NID name too? Are personal bKash wallets allowed for sole proprietors?',
        why: 'This is the main approval check and the main cause of failed payouts; ops needs a clear rule.',
        proposal: 'Business name or owner’s NID name; personal wallets allowed only if in the owner’s name.',
      },
      {
        ticket: 'KAN-178',
        owner: 'Rafidul',
        question: 'Do pharmacies need extra review (DGDA drug licence, a pharmacist on record) and should prescription items stay hidden until a prescription check exists?',
        why: 'Selling medicines without checks is a legal risk; it adds a document tab and checklist rows for pharmacy applications.',
        proposal: 'Pharmacy type requires a DGDA licence upload and an extra manual check; prescription-only items blocked at launch.',
      },
    ],
  },

  /* ================================================================== */
  /* 7 · Admin refunds an order                                          */
  /* ================================================================== */
  {
    id: 'admin-refund-order',
    role: 'admin',
    title: 'Refund an order',
    summary:
      'From a support ticket, Rakib refunds ৳1,950 for the cracked scratching post in Nusrat’s order PWL-20481 through bKash, charged to the seller, with a manual path for COD or a failed provider refund.',
    actor: 'Rakib Ahmed, finance, Pawly Admin Panel (ticket triaged by Sharmin Akter, operations)',
    device: 'desktop',
    entry: ['Admin Panel › Orders (filters)', 'Support ticket SUP-3318 waiting for a refund decision', 'Seller return dispute (seller-fulfil-order)'],
    success: '৳1,950 is back in Nusrat’s bKash, the ledger and the seller’s payout are updated, both sides are notified and the ticket is closed.',
    tickets: ['KAN-99', 'KAN-129', 'KAN-180', 'KAN-182'],
    start: 'orders',
    nodes: [
      {
        id: 'orders',
        kind: 'screen',
        title: 'Orders',
        purpose: 'Rakib finds the order with filters, or opens the refund ticket.',
        notes: [
          'Search by order no., customer or phone; filters combine; sort any column; 50 rows a page; CSV export.',
          'Statuses follow the order state machine: placed, accepted, packed, shipped, delivered, cancelled, return requested, refunded.',
          'Banner surfaces tickets waiting for a refund decision so they don’t sit in Support.',
        ],
        nav: nav('Orders'),
        blocks: [
          { t: 'heading', text: 'Orders', sub: '1,284 in the last 30 days' },
          { t: 'banner', text: '2 support tickets are waiting for a refund decision.', tone: 'info', action: 'Open SUP-3318', to: 'ticket' },
          { t: 'filters', search: 'Order no., customer or phone', items: ['Status: Delivered', 'Seller: Any', 'Date: Last 30 days', 'Payment: Any'] },
          {
            t: 'table',
            columns: ['Order', 'Placed', 'Customer', 'Seller', 'Total', 'Payment', 'Status'],
            rows: [
              ['PWL-20481', 'Sat 28 Nov, 17:51', 'Nusrat Jahan', 'Paws & Claws Pet Shop', '৳4,920', 'bKash', 'Delivered'],
              ['PWL-20489', 'Thu 3 Dec, 10:20', 'Mehnaz Chowdhury', 'Paws & Claws Pet Shop', '৳1,250', 'Nagad', 'Delivered'],
              ['PWL-20496', 'Thu 3 Dec, 12:05', 'Sabbir Hossain', 'Purrfect Pets', '৳2,640', 'Card · SSLCommerz', 'Return requested'],
              ['PWL-20502', 'Fri 4 Dec, 19:30', 'Tahsin Kabir', 'Purrfect Pets', '৳1,780', 'Cash on delivery', 'Delivered'],
            ],
            rowTo: 'detail',
            caption: 'Showing 4 of 312 delivered orders',
          },
        ],
      },
      {
        id: 'ticket',
        kind: 'screen',
        title: 'Support ticket',
        purpose: 'Rakib reads Nusrat’s complaint and the ops check, then opens the order.',
        notes: [
          'Shows the customer’s photos and internal notes (internal notes never reach the customer).',
          'Ops triages and proposes; finance decides the refund.',
          'Return window is judged by when the ticket was opened, not when the refund is made.',
        ],
        nav: nav('Support'),
        blocks: [
          { t: 'appbar', title: 'SUP-3318 · Damaged item', backTo: 'orders' },
          {
            t: 'columns',
            widths: [3, 2],
            cols: [
              [
                {
                  t: 'chat',
                  messages: [
                    {
                      from: 'them',
                      text: 'Nusrat Jahan: The cactus scratching post from order PWL-20481 arrived with the base cracked. Mishti can’t use it. Photos attached.',
                    },
                    {
                      from: 'system',
                      text: 'Internal · Sharmin Akter: photos confirm a cracked base; the parcel had no padding. Suggest a ৳1,950 partial refund, seller pays.',
                    },
                  ],
                },
                { t: 'image', label: 'Customer photo: cracked base', h: 140 },
              ],
              [
                {
                  t: 'kv',
                  items: [
                    { k: 'Customer', v: 'Nusrat Jahan' },
                    { k: 'Order', v: 'PWL-20481 · ৳4,920' },
                    { k: 'Opened', v: 'Sat 5 Dec, 20:14' },
                    { k: 'Return window', v: 'Open at the time (until Sun 6 Dec, 11:52)' },
                    { k: 'Asks for', v: 'Refund for the scratching post' },
                  ],
                },
                { t: 'button', label: 'Open order PWL-20481', to: 'detail' },
              ],
            ],
          },
        ],
      },
      {
        id: 'detail',
        kind: 'screen',
        title: 'Order detail',
        purpose: 'Rakib reads the timeline, items, payment reference and delivery before refunding.',
        notes: [
          'Payment panel shows the provider reference and refunds so far, so nobody refunds twice.',
          'Cancel is possible only before pickup; after delivery the actions are Refund and Return.',
          'Refund button is Finance-only; the API checks the role too.',
        ],
        nav: nav('Orders'),
        blocks: [
          { t: 'appbar', title: 'Order PWL-20481', backTo: 'orders', action: 'Export' },
          {
            t: 'columns',
            widths: [3, 2],
            cols: [
              [
                {
                  t: 'kv',
                  title: 'Items · Paws & Claws Pet Shop',
                  items: [
                    { k: 'Salmon & Pea Adult Dry · 2 kg × 1', v: '৳2,205' },
                    { k: 'Enzymatic Dental Gel · 70 g × 1', v: '৳765' },
                    { k: 'Cactus Scratching Post × 1', v: '৳1,950' },
                    { k: 'Delivery · Dhanmondi', v: 'Free (Plus)' },
                    { k: 'Total paid', v: '৳4,920', strong: true },
                  ],
                },
                {
                  t: 'kv',
                  title: 'Payment',
                  items: [
                    { k: 'Method', v: 'bKash (tokenised)' },
                    { k: 'Provider ref', v: 'TrxID 8N4K7Q2W1C' },
                    { k: 'Paid', v: 'Sat 28 Nov, 17:52 · callback verified' },
                    { k: 'Refunded so far', v: '৳0' },
                  ],
                },
                {
                  t: 'kv',
                  title: 'Delivery',
                  items: [
                    { k: 'To', v: 'Nusrat Jahan · House 27, Road 9A, Dhanmondi, Dhaka 1209' },
                    { k: 'Courier', v: 'Pawly Express · rider Rahim' },
                    { k: 'Delivered', v: 'Sun 29 Nov, 11:52 · OTP confirmed' },
                  ],
                },
              ],
              [
                {
                  t: 'timeline',
                  items: [
                    { title: 'Placed', sub: 'Sat 28 Nov, 17:51', done: true },
                    { title: 'Paid · bKash', sub: '17:52', done: true },
                    { title: 'Accepted by Paws & Claws', sub: '18:04', done: true },
                    { title: 'Packed at Mohammadpur hub', sub: 'Sun 29 Nov, 10:15', done: true },
                    { title: 'Delivered', sub: '11:52', done: true },
                    { title: 'Ticket SUP-3318 · damaged item', sub: 'Sat 5 Dec, 20:14', current: true },
                  ],
                },
              ],
            ],
          },
          {
            t: 'buttons',
            items: [
              { label: 'Cancel order', kind: 'secondary', disabled: true },
              { label: 'Refund…', kind: 'primary', to: 'refund' },
            ],
          },
        ],
      },
      {
        id: 'refund',
        kind: 'screen',
        title: 'Refund: full or partial',
        purpose: 'Rakib picks the items or amount, the reason and who bears the cost.',
        notes: [
          'Ticking items fills the amount; it can also be typed. Limit = paid − already refunded (৳4,920 − ৳0).',
          'Seller pays → taken from their next payout, commission on the item returned. Pawly pays → booked as a Pawly cost.',
          'Money always goes back to the original method; COD orders switch to a manual refund.',
        ],
        nav: nav('Orders'),
        blocks: [
          { t: 'appbar', title: 'Refund PWL-20481', backTo: 'detail' },
          { t: 'tabs', items: ['Partial refund', 'Full refund · ৳4,920'], active: 0 },
          {
            t: 'columns',
            widths: [3, 2],
            cols: [
              [
                { t: 'check', label: 'Salmon & Pea Adult Dry · 2 kg — ৳2,205' },
                { t: 'check', label: 'Enzymatic Dental Gel · 70 g — ৳765' },
                { t: 'check', label: 'Cactus Scratching Post — ৳1,950', checked: true },
                { t: 'input', label: 'Refund amount', value: '৳1,950', hint: 'Up to ৳4,920 (paid ৳4,920, refunded ৳0)' },
                { t: 'select', label: 'Reason', value: 'Damaged on arrival' },
                {
                  t: 'textarea',
                  label: 'Message to the customer',
                  value: 'Sorry Mishti’s scratching post arrived cracked. We’ve refunded ৳1,950 to your bKash — no need to send it back.',
                },
              ],
              [
                { t: 'text', text: 'Who pays for this refund?' },
                { t: 'check', label: 'Seller — Paws & Claws (packing fault)', radio: true, checked: true },
                { t: 'check', label: 'Pawly (goodwill or courier damage)', radio: true },
                { t: 'toggle', label: 'Collect the item back', sub: 'Off — customer keeps or disposes of it', on: false },
                {
                  t: 'kv',
                  items: [
                    { k: 'Refund to', v: 'bKash +880 17•• •••482 (original payment)' },
                    { k: 'Ticket', v: 'SUP-3318' },
                  ],
                },
              ],
            ],
          },
          {
            t: 'buttons',
            items: [
              { label: 'Cancel', kind: 'ghost', to: 'detail' },
              { label: 'Review refund', kind: 'primary', to: 'amount-ok' },
            ],
          },
        ],
      },
      { id: 'amount-ok', kind: 'decision', title: 'Amount within what was paid?' },
      {
        id: 'over-limit',
        kind: 'screen',
        title: 'Amount over the limit',
        purpose: 'Rakib is stopped from refunding more than the customer paid.',
        notes: [
          'Checked as you type and again by the API against the ledger (the source of truth).',
          'Refundable = paid − already refunded; delivery counts only if it was charged (free here, Plus).',
          'Review stays disabled until the amount is valid.',
        ],
        nav: nav('Orders'),
        blocks: [
          { t: 'appbar', title: 'Refund PWL-20481', backTo: 'detail' },
          { t: 'tabs', items: ['Partial refund', 'Full refund · ৳4,920'], active: 0 },
          {
            t: 'input',
            label: 'Refund amount',
            value: '৳5,200',
            error: 'Can’t be more than ৳4,920 — that’s what the customer paid (৳0 refunded so far).',
          },
          { t: 'select', label: 'Reason', value: 'Damaged on arrival' },
          { t: 'link', label: 'Use the item total instead (৳1,950)', to: 'refund' },
          {
            t: 'buttons',
            items: [
              { label: 'Cancel', kind: 'ghost', to: 'detail' },
              { label: 'Review refund', kind: 'primary', disabled: true },
            ],
          },
        ],
      },
      {
        id: 'confirm',
        kind: 'screen',
        title: 'Confirm refund (modal)',
        purpose: 'Rakib confirms the amount, destination and who pays.',
        notes: [
          'Destructive action: states it can’t be undone and how long the money takes to arrive.',
          'Shows the seller impact (payout deduction, commission returned) so finance sees both sides.',
          'Button repeats the amount to prevent a wrong-amount click.',
        ],
        nav: nav('Orders'),
        blocks: [
          { t: 'appbar', title: 'Refund PWL-20481' },
          { t: 'text', lines: 4 },
          {
            t: 'sheet',
            title: 'Refund ৳1,950 to Nusrat Jahan?',
            blocks: [
              {
                t: 'kv',
                items: [
                  { k: 'Order', v: 'PWL-20481' },
                  { k: 'Item', v: 'Cactus Scratching Post × 1' },
                  { k: 'Refund', v: '৳1,950', strong: true },
                  { k: 'To', v: 'bKash +880 17•• •••482' },
                  { k: 'Paid by', v: 'Paws & Claws: ৳1,716 from next payout (৳234 commission returned)' },
                ],
              },
              { t: 'text', text: 'This can’t be undone. bKash and Nagad refunds usually arrive within minutes; card refunds can take 7–10 working days.' },
              {
                t: 'buttons',
                items: [
                  { label: 'Go back', kind: 'ghost', to: 'refund' },
                  { label: 'Refund ৳1,950', kind: 'danger', to: 'method' },
                ],
              },
            ],
          },
        ],
      },
      { id: 'method', kind: 'decision', title: 'How was the order paid?' },
      {
        id: 'provider',
        kind: 'external',
        title: 'Refund via bKash / Nagad / SSLCommerz',
        note: 'Refund request to the original provider (bKash here) with payment ref TrxID 8N4K7Q2W1C and an idempotency key. Refund shows as “Processing”.',
      },
      {
        id: 'callback',
        kind: 'system',
        title: 'Provider callback',
        note: 'Signed webhook (signature verified), or a status check after 30 minutes. No refund is marked done without it.',
      },
      { id: 'callback-ok', kind: 'decision', title: 'Refund confirmed by provider?' },
      {
        id: 'manual',
        kind: 'screen',
        title: 'Manual refund (COD or failed)',
        purpose: 'Rakib sends the money from Pawly’s bKash merchant wallet and records the transfer.',
        notes: [
          'Used for cash-on-delivery orders and when a provider refund fails after 3 automatic retries.',
          'The customer’s number is confirmed with them directly, never copied from a ticket message alone.',
          'Needs a second approver before it’s recorded; the TrxID is matched in reconciliation.',
          'Whole process is a proposal (open question on COD refunds).',
        ],
        nav: nav('Refunds'),
        blocks: [
          { t: 'appbar', title: 'Manual refund · PWL-20481', backTo: 'detail' },
          { t: 'banner', text: 'This refund can’t go through the provider: the order was cash on delivery, or the provider refund failed.', tone: 'warning' },
          {
            t: 'columns',
            cols: [
              [
                { t: 'input', label: 'Customer’s bKash number', value: '+880 1711-234482', hint: 'Confirmed with Nusrat in chat, Sun 6 Dec 14:31' },
                { t: 'input', label: 'Amount', value: '৳1,950' },
                { t: 'input', label: 'TrxID of your bKash transfer', value: '9QZ3M8K1HD' },
              ],
              [
                { t: 'upload', label: 'Transfer receipt', file: 'bkash-receipt-9QZ3M8K1HD.png', status: 'uploaded' },
                { t: 'select', label: 'Second approver', value: 'Sharmin Akter (operations)' },
              ],
            ],
          },
          {
            t: 'buttons',
            items: [
              { label: 'Cancel', kind: 'ghost', to: 'detail' },
              { label: 'Record manual refund', kind: 'primary', to: 'ledger' },
            ],
          },
        ],
      },
      {
        id: 'ledger',
        kind: 'system',
        title: 'Ledger + notifications',
        note: 'Double-entry postings: customer refund ৳1,950; seller payable −৳1,716; Pawly commission −৳234. Push + SMS to Nusrat, notice to Paws & Claws, audit entry order.refund.completed.',
      },
      {
        id: 'status',
        kind: 'screen',
        title: 'Refund status',
        purpose: 'Rakib sees the refund confirmed end to end and closes the ticket.',
        notes: [
          'Statuses: Processing → Confirmed by provider → Ledger updated → Notified; or Failed → Manual.',
          'Provider refund ID is kept for reconciliation and customer queries.',
          'Order shows “Delivered · partly refunded”; the seller sees the adjustment on their statement.',
        ],
        nav: nav('Refunds'),
        blocks: [
          { t: 'appbar', title: 'Refund RF-00932 · PWL-20481' },
          { t: 'banner', text: 'Refunded ৳1,950 to bKash +880 17•• •••482. Nusrat and Paws & Claws have been told.', tone: 'success' },
          {
            t: 'columns',
            widths: [3, 2],
            cols: [
              [
                {
                  t: 'timeline',
                  items: [
                    { title: 'Refund requested', sub: 'Rakib Ahmed · Sun 6 Dec, 14:20', done: true },
                    { title: 'Sent to bKash', sub: '14:20 · ref TrxID 8N4K7Q2W1C', done: true },
                    { title: 'bKash confirmed', sub: '14:21 · signed callback verified', done: true },
                    { title: 'Ledger updated', sub: '14:21 · seller −৳1,716, commission −৳234', done: true },
                    { title: 'Customer and seller notified', sub: '14:21', done: true, current: true },
                  ],
                },
              ],
              [
                {
                  t: 'kv',
                  items: [
                    { k: 'Refund ID', v: 'RF-00932' },
                    { k: 'bKash refund ID', v: '8N4K9X5T2B' },
                    { k: 'Type', v: 'Partial · damaged on arrival' },
                    { k: 'Borne by', v: 'Paws & Claws Pet Shop' },
                    { k: 'Order now', v: 'Delivered · partly refunded' },
                  ],
                },
              ],
            ],
          },
          { t: 'button', label: 'Close ticket SUP-3318', to: 'done' },
        ],
      },
      { id: 'done', kind: 'end', title: 'Refunded, ticket closed', outcome: 'success' },
    ],
    edges: [
      H('orders', 'detail', 'Open order'),
      A('orders', 'ticket', 'From a ticket'),
      A('ticket', 'orders', 'Back'),
      A('ticket', 'detail', 'Open order'),
      A('detail', 'orders', 'Back'),
      H('detail', 'refund', 'Refund'),
      A('refund', 'detail', 'Cancel'),
      H('refund', 'amount-ok', 'Review refund'),
      H('amount-ok', 'confirm', 'Within the limit'),
      X('amount-ok', 'over-limit', 'More than paid'),
      A('over-limit', 'detail', 'Cancel'),
      A('over-limit', 'refund', 'Fix amount'),
      A('confirm', 'refund', 'Go back'),
      H('confirm', 'method', 'Refund'),
      H('method', 'provider', 'bKash, Nagad or card'),
      A('method', 'manual', 'Cash on delivery'),
      H('provider', 'callback'),
      H('callback', 'callback-ok'),
      H('callback-ok', 'ledger', 'Confirmed'),
      X('callback-ok', 'manual', 'Failed or no reply'),
      A('manual', 'detail', 'Cancel'),
      A('manual', 'ledger', 'Record manual refund'),
      H('ledger', 'status'),
      H('status', 'done', 'Close ticket'),
    ],
    questions: [
      {
        ticket: 'KAN-129',
        owner: 'Azmir',
        question:
          'How do we refund cash-on-delivery orders — manual bKash / Nagad transfer from Pawly’s merchant wallet, store credit or bank transfer — and how does it fit “no payment state change without a verified callback”?',
        why: 'COD is common for shop orders; without a rule finance can’t refund them and reconciliation breaks.',
        proposal: 'Manual send from Pawly’s bKash merchant wallet, recorded with TrxID + receipt, second approver, reconciled as “manual refund” in the ledger.',
      },
      {
        ticket: 'KAN-129',
        owner: 'Azmir',
        question:
          'Who bears a refund by reason — seller (packing fault, wrong item), Pawly (goodwill), Pawly Express (damage in transit) — and is commission returned when the seller pays?',
        why: 'The “who pays” control, the ledger postings and the seller’s statement all depend on it.',
        proposal: 'Seller faults charged to the seller with commission on the item returned; courier damage charged to Pawly Express; goodwill booked to Pawly.',
      },
      {
        ticket: 'KAN-180',
        owner: 'Azmir',
        question: 'Which roles can refund and up to what amount? Do refunds above a threshold need a second admin?',
        why: 'Adds an approval state to the refund and decides who sees the Refund button.',
        proposal: 'Ops can prepare, finance confirms; refunds over ৳5,000 and every manual refund need a second approver.',
      },
      {
        ticket: 'KAN-180',
        owner: 'Azmir',
        question:
          'Do our bKash, Nagad and SSLCommerz merchant accounts support partial refunds, and is there a time limit after payment for refunding through the provider?',
        why: 'If a provider can’t refund partially or after N days, those refunds must go to the manual path automatically.',
        proposal: 'Assume partial refunds are supported; route anything the provider rejects to the manual refund screen.',
      },
      {
        ticket: 'KAN-182',
        owner: 'Rafidul',
        question: 'When a provider refund fails, how many automatic retries before it moves to manual, and what does the customer see meanwhile?',
        why: 'Decides the refund status model and the customer-facing message while money is in limbo.',
        proposal: '3 retries over 30 minutes, then a “Refund failed” queue for manual refund; the customer sees “Refund processing” throughout.',
      },
    ],
  },
];
