export type QuantaState =
  | "idle"
  | "greeting"
  | "listening"
  | "thinking"
  | "speaking"
  | "happy"
  | "explaining"
  | "error"
  | "goodbye";

export interface QuantaDraftGreeting {
  language: "ta" | "tanglish" | "en";
  label: string;
  text: string;
  disclosure: string;
  needsNativeReview: true;
}

/**
 * Draft welcome greetings for Quanta when the user opens the chat drawer.
 * All Tamil and Tanglish greetings are flagged for native Tamil review before final launch.
 */
export const QUANTA_DRAFT_GREETINGS: Record<"ta" | "tanglish" | "en", QuantaDraftGreeting> = {
  ta: {
    language: "ta",
    label: "Tamil (தமிழ்) — Draft for Native Review",
    text: "வணக்கம்! உங்கள் வீட்டிற்கு என்ன மாதிரியான இன்டீரியர் டிசைன் வேண்டும்? நான் குவாண்டா — உங்களுக்கு உதவுகிறேன்!",
    disclosure: "குவாண்டா ஒரு AI உதவியாளர். கவி இன்டீரியர் குழுவினர் உங்கள் விசாரணையை நேரில் பரிசீலிப்பார்கள்.",
    needsNativeReview: true,
  },
  tanglish: {
    language: "tanglish",
    label: "Tanglish — Draft for Native Review",
    text: "Vanakkam! Unga veetukku or office-ku enna maadhiri interior design venum? Naan Quanta — ungalukku help panren!",
    disclosure: "Quanta is an AI assistant. Kavi's team will personally review your enquiry.",
    needsNativeReview: true,
  },
  en: {
    language: "en",
    label: "English (with Vanakkam touch)",
    text: "Vanakkam! What kind of interior design are you looking for? I'm Quanta, the AI assistant for Kavi Interior Designer (30 years of woodworking experience across Tamil Nadu). I can help with services, approximate budget ranges, and completed projects.",
    disclosure: "Quanta is an AI assistant. Kavi's team will personally review your enquiry.",
    needsNativeReview: true,
  },
};

export interface QuantaStateMetadata {
  state: QuantaState;
  labelEn: string;
  labelTa: string;
  motionDescription: string;
  reducedMotionPose: string;
  liveAnnouncementEn: string;
  liveAnnouncementTa: string;
}

export const QUANTA_STATES_META: Record<QuantaState, QuantaStateMetadata> = {
  idle: {
    state: "idle",
    labelEn: "Idle",
    labelTa: "காத்திருப்பு",
    motionDescription: "Slow eyelid blink every 4.5s using scaleY transform only",
    reducedMotionPose: "Calm upright perch, eyes open, neutral crest",
    liveAnnouncementEn: "Quanta is ready to help.",
    liveAnnouncementTa: "குவாண்டா உதவத் தயாராக உள்ளது.",
  },
  greeting: {
    state: "greeting",
    labelEn: "Greeting",
    labelTa: "வரவேற்பு",
    motionDescription: "Gentle wing wave (-28deg arc) and warm slight head tilt",
    reducedMotionPose: "Raised greeting wing and welcoming slight head tilt",
    liveAnnouncementEn: "Quanta greets you.",
    liveAnnouncementTa: "குவாண்டா உங்களை வரவேற்கிறது.",
  },
  listening: {
    state: "listening",
    labelEn: "Listening",
    labelTa: "கவனித்தல்",
    motionDescription:
      "Attentive 10deg head tilt with pulsing brass mic ring (transform & opacity)",
    reducedMotionPose: "10deg attentive head tilt with steady visible mic ring",
    liveAnnouncementEn: "Quanta is listening.",
    liveAnnouncementTa: "குவாண்டா கவனிக்கிறது.",
  },
  thinking: {
    state: "thinking",
    labelEn: "Thinking",
    labelTa: "சிந்தித்தல்",
    motionDescription: "Calm subtle vertical bob (-3px translateY)",
    reducedMotionPose: "Thoughtful upward head tilt (-8deg)",
    liveAnnouncementEn: "Quanta is preparing your answer.",
    liveAnnouncementTa: "குவாண்டா பதிலைத் தயார் செய்கிறது.",
  },
  speaking: {
    state: "speaking",
    labelEn: "Speaking",
    labelTa: "பேசுதல்",
    motionDescription: "Lower beak articulation synced to voice amplitude (0–1) or streaming text",
    reducedMotionPose: "Slightly parted beak indicating active speech output",
    liveAnnouncementEn: "Quanta is replying.",
    liveAnnouncementTa: "குவாண்டா பதிலளிக்கிறது.",
  },
  happy: {
    state: "happy",
    labelEn: "Happy",
    labelTa: "மகிழ்ச்சி",
    motionDescription: "Crisp double celebratory hop (-6px / -3px translateY)",
    reducedMotionPose: "Elevated upright posture with both wings subtly perked",
    liveAnnouncementEn: "Quanta has completed your request.",
    liveAnnouncementTa: "குவாண்டா உங்கள் தகவலைப் பதிவு செய்துள்ளது.",
  },
  explaining: {
    state: "explaining",
    labelEn: "Explaining",
    labelTa: "விளக்குதல்",
    motionDescription: "Open presenting right wing gesture with steady posture",
    reducedMotionPose: "Wing extended in an open presenting pose",
    liveAnnouncementEn: "Quanta is explaining the details.",
    liveAnnouncementTa: "குவாண்டா விவரங்களை விளக்குகிறது.",
  },
  error: {
    state: "error",
    labelEn: "Error / Sorry",
    labelTa: "தவறு / மன்னிக்கவும்",
    motionDescription: "Polite empathetic wing shrug with slight head tilt",
    reducedMotionPose: "Slightly raised shoulders/wings shrug with tilted head",
    liveAnnouncementEn:
      "Quanta encountered an issue. You can continue via text or call Kavi's team.",
    liveAnnouncementTa: "சிறிய சிக்கல் ஏற்பட்டுள்ளது. நேரடியாகத் தொடர்பு கொள்ளலாம்.",
  },
  goodbye: {
    state: "goodbye",
    labelEn: "Goodbye",
    labelTa: "விடைபெறுதல்",
    motionDescription: "Warm slow parting wing wave",
    reducedMotionPose: "Parting wing wave held steady",
    liveAnnouncementEn: "Thank you for visiting Kavi Interior Designer.",
    liveAnnouncementTa: "கவி இன்டீரியர் டிசைனரைத் தொடர்பு கொண்டதற்கு நன்றி.",
  },
};

export function getQuantaWelcomeMessage(locale: "en" | "ta"): string {
  const g = locale === "ta" ? QUANTA_DRAFT_GREETINGS.ta : QUANTA_DRAFT_GREETINGS.en;
  return `${g.text}\n\n*${g.disclosure}*`;
}

export function getQuantaStateAnnouncement(state: QuantaState, locale: "en" | "ta"): string {
  const meta = QUANTA_STATES_META[state];
  return locale === "ta" ? meta.liveAnnouncementTa : meta.liveAnnouncementEn;
}
