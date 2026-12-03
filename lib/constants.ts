/**
 * All site copy lives here so it can be edited without touching components.
 *
 * Anything marked PLACEHOLDER is sample content. Replace it with real data
 * before launch, then set SITE.showPlaceholderLabels to false.
 */

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://app.ssglobalai.com";

export const SITE = {
  name: "AI Ad Creative Studio",
  company: "S&S Global AI Solutions",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://ssglobalai.com",
  title: "AI Ad Creative Studio – Turn Any Photo Into Pro Ads | S&S Global AI",
  description:
    "Upload one photo and get 4–8 ready-to-post ads in under a minute. AI detects your business, designs the layout and writes the copy in English, Hindi, Hinglish or your regional language. Every platform size, no design skills.",
  tagline: "One photo. Ten ready ads. Zero design skills.",
  email: "team@ssglobalai.com",
  /** Shows small "Sample" chips next to placeholder logos, stats and testimonials. */
  showPlaceholderLabels: true,
  /** Drop an MP4 into /public/media and set its path here to enable the demo video. */
  demoVideoSrc: "" as string,
  links: {
    signup: `${APP_URL}/signup`,
    login: `${APP_URL}/login`,
  },
} as const;

export const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Industries", href: "#industries" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
] as const;

export const HERO = {
  headline: "Turn any photo into a *pro ad* in seconds.",
  subheadline:
    "Upload a photo. Our AI detects your business, designs 8 ad styles, and writes the copy in English, Hindi or your language.",
  primaryCta: "Create your first ad free",
  secondaryCta: "Watch 30-sec demo",
  trustLine: "No design skills. No credit card. 10 free ads.",
  stages: [
    "Your phone photo",
    "Detected: food dish · 98%",
    "Building a new scene",
    "Writing the copy",
    "Ad ready to post",
  ],
} as const;

/** PLACEHOLDER — fictional business names for the logo marquee. */
export const TRUST = {
  line: "Loved by 1,000+ shops, cafes and agencies",
  logos: [
    { name: "Masala Bay", mark: "circle" },
    { name: "Kaira Ethnic", mark: "diamond" },
    { name: "Wavely", mark: "wave" },
    { name: "Skyvista Homes", mark: "roof" },
    { name: "Glow Studio", mark: "spark" },
    { name: "Brightpath", mark: "arc" },
    { name: "Neon Nights", mark: "bolt" },
    { name: "Chai Point Co.", mark: "cup" },
    { name: "Urban Thread", mark: "stitch" },
    { name: "PixelNest Agency", mark: "grid" },
  ],
} as const;

export const HOW_IT_WORKS = {
  heading: "From phone photo to *posted ad* in four steps",
  intro: "Scroll to watch one photo of a burger become a week of posts.",
  steps: [
    {
      title: "Upload",
      body: "Drop in any photo from your phone. Product, dish, room or storefront.",
    },
    {
      title: "AI detects",
      body: "It reads what's in the photo and picks layouts that suit your kind of business.",
    },
    {
      title: "Designs",
      body: "You get up to 8 finished ad styles at once, each with its own scene and copy.",
    },
    {
      title: "Edit and post",
      body: "Change any word, price or colour, then export for Instagram, WhatsApp and Facebook.",
    },
  ],
} as const;

export type IndustryKey =
  | "ecommerce"
  | "fashion"
  | "food"
  | "realestate"
  | "salon"
  | "coaching"
  | "events";

/** Copy that appears inside the generated sample ads. All businesses are fictional. */
export const AD_COPY: Record<
  IndustryKey,
  {
    label: string;
    brand: string;
    headline: [string, string];
    sub: string;
    price: string;
    priceNote: string;
    cta: string;
    detect: string;
    blurb: string;
  }
> = {
  ecommerce: {
    label: "E-commerce",
    brand: "Wavely Audio",
    headline: ["Hear every", "beat."],
    sub: "40-hour battery, noise cancelling",
    price: "₹2,999",
    priceNote: "launch price",
    cta: "Buy now",
    detect: "Headphones · 97%",
    blurb: "Launch posts, price drops and catalogue ads for every SKU.",
  },
  fashion: {
    label: "Fashion",
    brand: "Kaira Ethnic",
    headline: ["The festive", "edit is here"],
    sub: "Hand-embroidered anarkalis",
    price: "₹1,499",
    priceNote: "from",
    cta: "Shop the look",
    detect: "Ethnic wear · 96%",
    blurb: "Lookbooks, new-drop teasers and festive sale creatives.",
  },
  food: {
    label: "Restaurant",
    brand: "Masala Bay",
    headline: ["Smash burger", "Fridays"],
    sub: "Double patty, melted cheddar",
    price: "₹199",
    priceNote: "only",
    cta: "Order now",
    detect: "Food dish · 98%",
    blurb: "Daily specials, combo offers and delivery-app banners.",
  },
  realestate: {
    label: "Real Estate",
    brand: "Skyvista Homes",
    headline: ["3 BHK villas", "in Whitefield"],
    sub: "Possession December 2027",
    price: "₹1.2 Cr",
    priceNote: "onwards",
    cta: "Book a visit",
    detect: "Property · 95%",
    blurb: "Listing posts, site-visit invites and open-house reels.",
  },
  salon: {
    label: "Services",
    brand: "Glow Studio",
    headline: ["Bridal glow", "package"],
    sub: "Facial, hair and make-up",
    price: "₹4,999",
    priceNote: "all in",
    cta: "Book a slot",
    detect: "Beauty product · 96%",
    blurb: "Offers for salons, clinics, gyms and home services.",
  },
  coaching: {
    label: "Education",
    brand: "Brightpath Classes",
    headline: ["JEE 2027", "batch is open"],
    sub: "Live classes and weekly tests",
    price: "₹999",
    priceNote: "per month",
    cta: "Enrol free",
    detect: "Books and study · 94%",
    blurb: "Admission drives, results posts and webinar invites.",
  },
  events: {
    label: "Events",
    brand: "Neon Nights",
    headline: ["Live this", "Saturday"],
    sub: "Indie DJ night from 9 pm",
    price: "₹499",
    priceNote: "entry",
    cta: "Get passes",
    detect: "Event · 95%",
    blurb: "Ticket launches, line-up reveals and countdown stories.",
  },
};

export const DEMO_TABS: { key: IndustryKey; label: string }[] = [
  { key: "ecommerce", label: "E-commerce" },
  { key: "fashion", label: "Fashion" },
  { key: "food", label: "Restaurant" },
  { key: "realestate", label: "Real Estate" },
  { key: "salon", label: "Services" },
  { key: "coaching", label: "Education" },
  { key: "events", label: "Events" },
];

export const BEFORE_AFTER = {
  heading: "Drag to see what *one photo* becomes",
  intro: "Left is the photo a shop owner took on their phone. Right is the ad it turned into, untouched.",
  beforeLabel: "Phone photo",
  afterLabel: "AI ad",
  sliderLabel: "Compare the phone photo with the finished ad",
};

export const FEATURES = {
  heading: "Everything a small business needs to post *every day*",
  intro: "No templates to hunt for and no blank canvas. Just a photo in and finished ads out.",
  items: [
    {
      key: "detect",
      title: "Auto category detection",
      body: "Knows a biryani from a bracelet and picks layouts that suit each.",
    },
    {
      key: "scenes",
      title: "AI background scenes",
      body: "Replaces a cluttered counter with a clean studio, a festive set or a lifestyle shot.",
    },
    {
      key: "styles",
      title: "8 ad styles per photo",
      body: "Bold sale, minimal, festive, premium and more, generated together so you can pick.",
    },
    {
      key: "layers",
      title: "Editable text layers",
      body: "Every headline, price and button stays editable. Fix a typo without starting over.",
    },
    {
      key: "languages",
      title: "Hindi, English and regional languages",
      body: "Copy written natively in Hindi, Hinglish, Tamil, Bengali, Marathi and more.",
    },
    {
      key: "brand",
      title: "Brand kit",
      body: "Save your logo, colours and fonts once. Every ad comes out on-brand.",
    },
    {
      key: "sizes",
      title: "All platform sizes in one click",
      body: "1:1, 4:5, 9:16, 16:9 and WhatsApp status, resized without cropping your product.",
    },
    {
      key: "bulk",
      title: "Bulk mode for 50 products",
      body: "Upload a catalogue and get a full set of ads for every item in one go.",
    },
    {
      key: "motion",
      title: "Motion and video ads",
      body: "Short animated posts and AI video ads from the same photo.",
      badge: "Coming soon",
    },
  ],
} as const;

export const MULTILINGUAL = {
  heading: "Speak your *customer's language.*",
  intro:
    "The same ad, rewritten rather than translated, so it reads the way your customers talk.",
  variants: [
    {
      lang: "en",
      name: "English",
      headline: "Diwali sale: 40% off everything",
      sub: "This weekend only, in store and online",
      cta: "Shop now",
    },
    {
      lang: "hi",
      name: "हिंदी",
      headline: "दिवाली सेल: हर चीज़ पर 40% छूट",
      sub: "सिर्फ़ इस वीकेंड, स्टोर और ऑनलाइन",
      cta: "अभी खरीदें",
    },
    {
      lang: "hi-Latn",
      name: "Hinglish",
      headline: "Diwali sale: sab kuch 40% off",
      sub: "Sirf is weekend, store aur online",
      cta: "Abhi shop karo",
    },
    {
      lang: "ta",
      name: "தமிழ்",
      headline: "தீபாவளி சேல்: அனைத்துக்கும் 40% தள்ளுபடி",
      sub: "இந்த வாரயிறுதி மட்டும், கடையிலும் ஆன்லைனிலும்",
      cta: "இப்போதே வாங்குங்கள்",
    },
    {
      lang: "bn",
      name: "বাংলা",
      headline: "দীপাবলি সেল: সব কিছুতে ৪০% ছাড়",
      sub: "শুধু এই সপ্তাহান্তে, দোকানে ও অনলাইনে",
      cta: "এখনই কিনুন",
    },
  ],
  more: "Also Marathi, Gujarati, Telugu, Kannada, Malayalam and Punjabi.",
} as const;

export const INDUSTRIES = {
  heading: "Built for the way *your business* sells",
  intro: "Each industry gets its own layouts, scenes and copy style.",
  order: ["food", "fashion", "ecommerce", "realestate", "salon", "coaching", "events"] as IndustryKey[],
};

/** PLACEHOLDER figures. */
export const STATS = [
  { value: 50000, suffix: "+", label: "ads created" },
  { value: 30, suffix: " sec", label: "average time per photo" },
  { value: 8, suffix: "", label: "styles per photo" },
  { value: 10, suffix: "+", label: "languages" },
] as const;

/** PLACEHOLDER — sample testimonials, not real customers. */
export const TESTIMONIALS = {
  heading: "What owners say after their *first week*",
  note: "Sample testimonials shown for layout. Real customer stories coming soon.",
  items: [
    { name: "Priya S.", business: "Home bakery", city: "Pune", quote: "I used to spend Sunday evenings on Canva. Now I take one photo of the cake and I'm done before the oven cools." },
    { name: "Arjun M.", business: "Electronics store", city: "Indore", quote: "The Hinglish captions sound like how my customers actually message me. Engagement went up the first week." },
    { name: "Fatima K.", business: "Boutique", city: "Hyderabad", quote: "Festive season used to mean hiring a designer. This made 40 posts for our new collection in an afternoon." },
    { name: "Rahul D.", business: "Real estate broker", city: "Bengaluru", quote: "A plain phone shot of the living room turned into a listing ad that looks like it came from an agency." },
    { name: "Meera I.", business: "Salon owner", city: "Chennai", quote: "I post offers in Tamil and English every day now. My regulars forward them on WhatsApp." },
    { name: "Daniel O.", business: "Coffee cart", city: "London", quote: "Took a photo of a flat white, got eight ads that all looked like a proper brand. Mad." },
    { name: "Sneha R.", business: "Coaching institute", city: "Kota", quote: "Admission season posters used to take days. We now test five versions and keep the one that gets calls." },
    { name: "Vikram T.", business: "Freelance marketer", city: "Delhi", quote: "Bulk mode is the reason I can take on three more clients. Catalogue ads in minutes, not days." },
    { name: "Aisha N.", business: "Event organiser", city: "Mumbai", quote: "Line-up reveals, countdowns and ticket ads, all from the same poster photo. It saved our launch." },
    { name: "Karthik P.", business: "Restaurant", city: "Coimbatore", quote: "The price badge and the Order now button are exactly where they should be. My staff can make ads now." },
  ],
} as const;

export type Currency = "INR" | "USD";
export type Billing = "monthly" | "yearly";

export const PRICING = {
  heading: "Simple pricing that *grows* with you",
  intro: "Start free. Upgrade when the ads start paying for themselves.",
  yearlyNote: "2 months free",
  smallPrint: "1 credit = 1 ad. Edits and re-exports are free.",
  plans: [
    {
      key: "free",
      name: "Free",
      blurb: "Try it on your own photos.",
      price: { INR: { monthly: 0, yearly: 0 }, USD: { monthly: 0, yearly: 0 } },
      credits: 10,
      cta: "Start free",
      features: ["10 credits", "Watermark on exports", "1 brand", "All languages"],
    },
    {
      key: "starter",
      name: "Starter",
      blurb: "For shops posting a few times a week.",
      price: { INR: { monthly: 399, yearly: 333 }, USD: { monthly: 9, yearly: 7.5 } },
      credits: 120,
      cta: "Choose Starter",
      features: ["120 credits a month", "No watermark", "All platform sizes", "1 brand"],
    },
    {
      key: "pro",
      name: "Pro",
      blurb: "For businesses that post every day.",
      price: { INR: { monthly: 999, yearly: 833 }, USD: { monthly: 19, yearly: 15.83 } },
      credits: 400,
      cta: "Choose Pro",
      popular: true,
      features: ["400 credits a month", "Motion ads", "Bulk mode", "3 brands", "Everything in Starter"],
    },
    {
      key: "business",
      name: "Business",
      blurb: "For agencies and multi-outlet brands.",
      price: { INR: { monthly: 2499, yearly: 2083 }, USD: { monthly: 49, yearly: 40.83 } },
      credits: 1200,
      cta: "Choose Business",
      features: ["1,200 credits a month", "AI video ads", "Team seats", "10 brands", "Everything in Pro"],
    },
  ],
} as const;

export const FAQ = {
  heading: "Questions, *answered*",
  items: [
    {
      q: "Do I need design skills?",
      a: "No. You upload a photo and pick the ad you like. If you want to change a word or a colour, you tap it and type. There are no layers panels or design tools to learn.",
    },
    {
      q: "Which languages are supported?",
      a: "English, Hindi and Hinglish, plus Tamil, Bengali, Marathi, Gujarati, Telugu, Kannada, Malayalam and Punjabi. The copy is written in each language rather than machine-translated, so it reads naturally.",
    },
    {
      q: "Can I edit the text?",
      a: "Yes. Every headline, price, offer and button is a separate text layer you can edit, restyle or delete. Edits and re-exports never use extra credits.",
    },
    {
      q: "Who owns the ads?",
      a: "You do. The ads you create are yours to use commercially on any platform, in print or in paid campaigns. We don't use your photos to promote anyone else.",
    },
    {
      q: "Can I cancel anytime?",
      a: "Yes. Cancel from your account settings in two clicks. You keep your plan until the end of the billing period and can still download everything you made.",
    },
    {
      q: "Do you support video?",
      a: "Short motion ads arrive first on the Pro plan, followed by AI video ads on Business. Both are coming soon and will work from the same single photo.",
    },
  ],
} as const;

export const FINAL_CTA = {
  headline: "Your next ad is *one photo* away.",
  body: "10 free ads. No credit card. Ready in under a minute.",
  cta: "Start free",
};

export const FOOTER = {
  description:
    "AI Ad Creative Studio turns any photo into ready-to-post ads for shops, cafes, creators and agencies. Made in India for businesses everywhere.",
  product: [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Industries", href: "#industries" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ],
  company: [
    { label: "About", href: "https://ssglobalai.com" },
    { label: "Contact", href: "mailto:team@ssglobalai.com" },
  ],
  legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ],
  /** Replace with real profile URLs. */
  social: [
    { label: "Instagram", icon: "instagram", href: "https://instagram.com" },
    { label: "LinkedIn", icon: "linkedin", href: "https://linkedin.com" },
    { label: "YouTube", icon: "youtube", href: "https://youtube.com" },
    { label: "X", icon: "x", href: "https://x.com" },
  ],
  copyright: "© 2026 S&S Global AI Solutions",
} as const;
