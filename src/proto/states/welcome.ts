import type { StateNotes } from '../states';

/** What the empty, loading and error states mean on each screen in this group. */
export const welcomeStates: Record<string, StateNotes> = {
  Welcome: {
    empty: 'Welcome has no data, so empty shows the closest real case: back here after logging out, with a “records are safe” note and Log in as the main button.',
    loading: 'The launch screen: the Pawly logo on Pine Ink while the app checks for a saved session.',
    error: 'Launched offline: a banner says the tour still works, and the trial button waits for a connection.',
  },
  LearnMore: {
    empty: 'The tour has no data, so empty shows the closest real case: coming back after finishing it, a one-screen recap of the five features (Replay restarts it).',
    loading: 'Slide photos are still downloading: the cards are skeletons, while the text, dots and Next already work.',
    error: 'Offline: the tour still works, and the last slide’s button says to connect before starting the trial.',
  },
  Trial: {
    empty: 'This app store account already had its trial: no timeline, just Free or Pet Plus and a “Continue with…” button.',
    loading: 'Today’s prices are loading: skeleton plan cards and a disabled Start button with a spinner.',
    error: 'Prices couldn’t load: a banner with Retry over the prices saved on 26 Nov. The trial still starts, free.',
  },
  SignUp: {
    empty: 'The untouched form: empty fields, Send OTP and Continue disabled, with a hint to add and verify the email.',
    loading: 'Checking the emailed code: all six digits in, fields locked, and Continue shows “Verifying code…”.',
    error: 'The code doesn’t match: the boxes turn red with “2 tries left” and a Resend code link.',
  },
  SignUpSecure: {
    empty: 'The untouched form: no password, no division, human check and terms not done. Create account stays disabled.',
    loading: 'Creating the account: fields locked and the button shows a spinner with “Creating your account…”.',
    error: 'The passwords don’t match and the human check timed out: both are marked, and sliding the paw clears one.',
  },
  Login: {
    empty: 'The untouched form: empty fields and a disabled Log in, with a hint about what to enter.',
    loading: 'Logging in: fields locked and the button shows a spinner.',
    error: 'Wrong password: the field turns red, “Forgot password?” is highlighted, and the button says Try again.',
  },
  Onboarding: {
    empty: 'Nothing picked yet: no tile selected and Continue disabled until she taps a category.',
    loading: 'Category tiles are loading: tile-shaped skeletons, and Continue waits with a spinner.',
    error: 'Offline: a banner says she can still add her pet. It’s saved on this phone and syncs later.',
  },
  OnboardBasics: {
    empty: 'The untouched form: no name, breed, photo, age, gender or weight. Continue disabled until name and breed are in.',
    loading: 'Sense is reading the photo to detect the breed: the breed row is a skeleton and Continue waits.',
    error: 'Sense couldn’t tell the breed from the photo: the row is marked and she picks it from the list.',
  },
  OnboardHealth: {
    empty: 'Nothing added yet: a “No vaccines yet” card with Scan card or Add by hand, and no allergies. Everything is optional, so Next stays on.',
    loading: 'Sense is reading her vaccine card: skeleton vaccine rows, and Next waits.',
    error: 'Sense couldn’t read the card: a gentle note with Retake photo and Add by hand.',
  },
  OnboardRhythm: {
    empty: 'No suggestions for this kind of pet (an “Other” pet, say): “Build her day” with Add her first routine and quick starts. Saving still works.',
    loading: 'Sense is building suggestions from her basics: skeleton routine rows, and Save waits.',
    error: 'Saving failed: a banner with Retry says nothing is lost. Her details and routines stay on screen.',
  },
  PetSaved: {
    empty: 'Saved with only the basics: the passport preview says “No vaccines yet” with Scan card, and no allergy added.',
    loading: 'Still saving: “Making her passport…” with a skeleton passport and disabled buttons.',
    error: 'Saved while offline: a banner says Mishti is on this phone and syncs when she’s back online.',
  },
  Passport: {
    empty: 'No vaccines on file yet: identity and vitals show, and the stamps area asks her to add the vaccine card.',
    loading: 'The passport is loading: skeletons for the card, vitals, stamps and details. Share and QR wait.',
    error: 'Offline: a banner says the passport is saved on this phone and the QR still works. Sharing waits.',
  },
};
