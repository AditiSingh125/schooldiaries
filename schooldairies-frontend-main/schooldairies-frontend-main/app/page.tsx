"use client";

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, useInView, useMotionValue, useSpring, AnimatePresence } from 'motion/react';
import {
  GraduationCap, Users, ClipboardCheck, IndianRupee, Calendar, BookOpen,
  Bus, HeartPulse, BarChart3, MessageSquare, Shield, Zap, Globe, Award,
  ArrowRight, CheckCircle2, School, Brain, Star, Twitter, Linkedin,
  Youtube, Instagram, Mail, Phone, MapPin, ChevronDown, Play, Lock,
  RefreshCw, Wifi, TrendingUp, FileText, Bell, Package, UserCog,
  ChevronRight, Menu, X, Sparkles, MoveRight, Hash, Circle,
} from 'lucide-react';

/* ─────────────────────────────────────────────
   THEME TOKENS  (warm white + teal + slate)
───────────────────────────────────────────── */
const C = {
  cream:   '#f8fafb',
  ink:     '#0f172a',
  inkSoft: '#475569',
  border:  '#e2e8f0',
  indigo:  '#0d9488',   // teal-600
  indigoL: '#f0fdfa',   // teal-50
  amber:   '#d97706',
  amberL:  '#fef3c7',
  midnight:'#0c0b14',   // unused but kept
  midSub:  '#1e1d2e',   // unused but kept
};

/* ─────────────────────────────────────────────
   DATA
───────────────────────────────────────────── */
const NAV = [
  { label: 'Product',      href: '#features'      },
  { label: 'How It Works', href: '#how'           },
  { label: 'Modules',      href: '#modules'       },
  { label: 'Testimonials', href: '#testimonials'  },
  { label: 'Pricing',      href: '#pricing'       },
];

const SCHOOLS = [
  'Delhi Public School','Kendriya Vidyalaya','Ryan International','Greenwood Academy',
  'Sunrise School','St. Xavier\'s','Mount Carmel','Vidya Mandir','Narayana Group',
  'DAV Public School','Army Public School','Amity International','Heritage School',
  'Silver Oaks','Orchid International','Podar International','The Shri Ram School',
];

const PAIN_POINTS = [
  { n:'01', title:'Three softwares for one school', body:'Attendance in one system. Fees in a spreadsheet. Payroll in yet another tool. Data never agrees. Staff never know which number is right.' },
  { n:'02', title:'Chasing parents for fees — manually', body:'WhatsApp reminders sent one by one. No automated receipts. No way to know who has paid, who hasn\'t, and who needs a call.' },
  { n:'03', title:'Reports that take three days to build', body:'Year-end progress cards, attendance registers, salary slips — each one a copy-paste nightmare that costs your admin team a week every term.' },
  { n:'04', title:'No early warning for at-risk students', body:'You find out a student has crossed the 25% absence threshold too late — after parents are already upset and the situation is hard to fix.' },
];

const FEATURES = [
  {
    id: 'attendance', label: 'Attendance', icon: ClipboardCheck, color: '#059669', bg: '#d1fae5',
    headline: 'Know who\'s present before the first bell.',
    body: 'Biometric, QR, and manual — all three work simultaneously. The moment a student is marked absent, their parent gets a WhatsApp message. Teachers spend under a minute. The system does the rest.',
    points: [
      'Biometric & QR scanner integration out-of-the-box',
      'Instant WhatsApp + SMS alerts to parents',
      'AI flags students nearing 75% threshold proactively',
      'Monthly, term, and year attendance certificates auto-generated',
      'Leave applications tied directly to attendance history',
    ],
  },
  {
    id: 'fees', label: 'Fee Collection', icon: IndianRupee, color: '#0d9488', bg: '#ccfbf1',
    headline: 'Collect 94% of fees — without chasing.',
    body: 'Custom fee heads, installment plans, scholarship waivers, sibling discounts — all configurable. Automated reminders go out 7, 3, and 1 days before due dates. Parents pay by UPI in 30 seconds.',
    points: [
      'UPI, card, net banking & cash — all reconciled automatically',
      'Multi-head fee structures (tuition, transport, hostel, lab)',
      'Digital receipts with school letterhead, auto-emailed',
      'Defaulter lists, overdue aging reports, one-click follow-ups',
      'Tally and accounting software export in one click',
    ],
  },
  {
    id: 'exams', label: 'Examinations', icon: FileText, color: '#0f766e', bg: '#f0fdfa',
    headline: 'Question paper to report card — in minutes.',
    body: 'Build question banks, schedule exams, enter marks, and publish report cards — all in one place. Parents see results the second you publish. No printing, no distribution, no complaints about lost cards.',
    points: [
      'Question bank with subject, chapter, difficulty tagging',
      'Online exam mode with tab-switch detection',
      'OMR import for offline exams',
      'Auto-grade calculation across CBSE, ICSE, IB, State Boards',
      'Progress cards generated & distributed in under 5 minutes',
    ],
  },
  {
    id: 'ai', label: 'AI Insights', icon: Brain, color: '#b45309', bg: '#fef3c7',
    headline: 'The answers were in your data. Now you can see them.',
    body: 'Our AI runs quietly in the background — correlating attendance, fees, and grades to surface at-risk students weeks before they drop out. Every morning, principals get a prioritised action list, not a dashboard full of graphs.',
    points: [
      'Dropout risk prediction with 89% field-tested accuracy',
      'Fee default probability scored per student, per term',
      'Natural language report summaries in English & Hindi',
      'Smart timetable suggestions to reduce gaps and teacher overload',
      'Weekly AI digest emailed to principal every Monday',
    ],
  },
];

const MODULES = [
  { icon: Users,       name: 'Student Management',  color: '#3b82f6' },
  { icon: ClipboardCheck, name: 'Attendance System', color: '#10b981' },
  { icon: IndianRupee, name: 'Fee Management',       color: '#6366f1' },
  { icon: FileText,    name: 'Examinations',         color: '#8b5cf6' },
  { icon: Calendar,    name: 'Smart Timetable',      color: '#f59e0b' },
  { icon: BarChart3,   name: 'HR & Payroll',         color: '#ec4899' },
  { icon: MessageSquare, name: 'Communication',      color: '#06b6d4' },
  { icon: Bus,         name: 'Transport & GPS',      color: '#f97316' },
  { icon: BookOpen,    name: 'Library System',       color: '#6366f1' },
  { icon: HeartPulse,  name: 'Health Records',       color: '#ef4444' },
  { icon: Brain,       name: 'AI Insights Engine',   color: '#8b5cf6' },
  { icon: Globe,       name: 'Multi-Language / RTL', color: '#14b8a6' },
  { icon: FileText,    name: 'Reports & Analytics',  color: '#3b82f6' },
  { icon: Bell,        name: 'Push Notifications',   color: '#f59e0b' },
  { icon: Shield,      name: 'Role-based Access',    color: '#6366f1' },
  { icon: Package,     name: 'Inventory & Stores',   color: '#84cc16' },
  { icon: TrendingUp,  name: 'Finance & Accounts',   color: '#10b981' },
  { icon: UserCog,     name: 'Staff Management',     color: '#ec4899' },
  { icon: Users,       name: 'Parent Portal',        color: '#06b6d4' },
  { icon: Award,       name: 'Certificates & TC',    color: '#f97316' },
  { icon: RefreshCw,   name: 'Admissions CRM',       color: '#8b5cf6' },
  { icon: Hash,        name: 'Roll Number Generator',color: '#3b82f6' },
  { icon: Lock,        name: 'Data Security Vault',  color: '#ef4444' },
  { icon: Wifi,        name: 'Offline PWA Mode',     color: '#10b981' },
];

const ROLES = [
  {
    role: 'Principal', icon: Award, grad: 'from-teal-600 to-teal-700',
    tagline: 'Your entire school — one morning brief.',
    desc: 'AI-curated daily digest, at-risk student radar, finance summary, and staff overview. You spend your time acting on insights, not digging for them.',
    items: ['AI morning briefing every day','At-risk student radar','Cross-module drill-downs','Finance & staff snapshot'],
  },
  {
    role: 'Teacher', icon: GraduationCap, grad: 'from-emerald-600 to-teal-700',
    tagline: 'Less paperwork. More teaching.',
    desc: 'One-tap attendance, grade entry, assignment publishing, and parent messaging — all from one screen. Your class data stays yours.',
    items: ['One-tap attendance marking','Grade entry & report cards','Homework & assignment portal','Parent communication log'],
  },
  {
    role: 'Parent', icon: Users, grad: 'from-teal-600 to-cyan-700',
    tagline: 'Never miss a moment in your child\'s school life.',
    desc: 'Live attendance alerts, fee payment, exam results, bus location, and a direct line to teachers — all in the parent app.',
    items: ['Instant absence notifications','Fee payment & digital receipts','Exam results & progress view','Bus live-tracking on map'],
  },
  {
    role: 'Accountant', icon: IndianRupee, grad: 'from-amber-600 to-orange-700',
    tagline: 'Close your books without the headaches.',
    desc: 'Every payment logged automatically. Defaulter lists, aging reports, Tally exports — everything your CA needs, ready without asking.',
    items: ['Fee collection dashboard','Overdue aging & chase automation','Multi-head ledger reconciliation','Tally & Excel exports'],
  },
  {
    role: 'Student', icon: BookOpen, grad: 'from-teal-600 to-purple-700',
    tagline: 'Everything you need, one place.',
    desc: 'Timetable, homework, exam schedule, library, and your own fee receipts. Students actually use it because it\'s actually useful.',
    items: ['Live timetable & schedule','Exam results & grade history','Library catalogue & borrows','Fee receipt downloads'],
  },
  {
    role: 'HR Manager', icon: UserCog, grad: 'from-pink-600 to-rose-700',
    tagline: 'Staff management — actually managed.',
    desc: 'One-click payroll, leave approvals, appraisal tracking, and offer letter generation. Everything compliant, nothing manual.',
    items: ['One-click payroll processing','Leave workflow & approvals','Appraisal cycle management','Offer & appointment letters'],
  },
];

const TESTIMONIALS = [
  {
    quote: 'We switched from three separate tools and our fee collection rate jumped from 78% to 96% in the first term. The automated reminders do what my accounts team was doing manually every week.',
    name: 'Dr. Anita Sharma', role: 'Principal', school: 'Greenwood International School, Mumbai',
    highlight: 'Fee collection: 78% → 96%', initials: 'AS', hue: 'from-teal-500 to-teal-600',
  },
  {
    quote: 'Managing 12 branches from one dashboard felt impossible before Schooldairies. Now I can see which branch is falling behind on attendance or fees before the branch head even knows there\'s a problem.',
    name: 'Rajesh Kumar', role: 'Director (12 Branches)', school: 'Sunrise Academy Group, Delhi',
    highlight: '12 branches, 1 dashboard', initials: 'RK', hue: 'from-teal-500 to-cyan-600',
  },
  {
    quote: 'The onboarding team had us fully live in 18 hours. I expected weeks of IT work. The Excel import, SMS gateway, and SSO were all done in a single session. Support is genuinely exceptional.',
    name: 'Kavitha Sundaram', role: 'Head of IT', school: 'Saraswati Vidyalaya Group, Chennai',
    highlight: 'Fully live in 18 hours', initials: 'KS', hue: 'from-emerald-500 to-teal-600',
  },
  {
    quote: 'The Urdu RTL layout and multi-language support was the deciding factor for us. No other ERP we evaluated handled it correctly. Our teachers and parents feel completely at home.',
    name: 'Mohammed Farhan', role: 'Chairman', school: 'Al-Huda International School, Hyderabad',
    highlight: 'Full Urdu + RTL support', initials: 'MF', hue: 'from-amber-500 to-orange-600',
  },
  {
    quote: 'Progress cards for 1,400 students used to take my team three full days. With Schooldairies, I generate and distribute them in 8 minutes. I cannot describe how much that changes year-end.',
    name: 'Sunita Patel', role: 'School Secretary', school: 'Kendriya Vidyalaya No. 3, Pune',
    highlight: '3 days → 8 minutes', initials: 'SP', hue: 'from-teal-500 to-purple-600',
  },
  {
    quote: 'Parent engagement on our internal surveys went from 3.2 to 4.7 out of 5 after launching the parent portal. They can see attendance, results, bus location, and pay fees — all in one app.',
    name: 'Priya Mehta', role: 'Admin Head', school: 'Delhi Public School – R.K. Puram',
    highlight: 'Parent satisfaction: 3.2 → 4.7', initials: 'PM', hue: 'from-pink-500 to-rose-600',
  },
];

const PLANS = [
  {
    name: 'Starter', monthly: 'Free', annual: 'Free',
    sub: 'Up to 200 students · Perfect for small schools.',
    features: ['5 core modules','Attendance & fee basics','3 user roles','Mobile app access','Email support','Basic PDF reports'],
    missing: ['AI insights','WhatsApp notifications','Custom integrations'],
    cta: 'Start free', ctaStyle: 'border border-[#111010] text-[#111010] hover:bg-[#111010] hover:text-white',
    badge: '', highlight: false,
  },
  {
    name: 'Growth', monthly: '₹1,499', annual: '₹999',
    sub: 'Up to 2,000 students · Everything a school needs.',
    features: [
      'All 24 modules included','All 11 user roles','AI-powered insights engine',
      'WhatsApp & SMS notifications','Advanced analytics & custom reports',
      'Timetable, transport & library','Health records & HR payroll',
      'Priority support — 4 hr response','Custom fee heads & scholarship rules',
    ],
    missing: ['Custom ERP integrations','Dedicated CSM'],
    cta: 'Start 30-day trial', ctaStyle: 'bg-[#0d9488] text-white hover:bg-[#3730a3]',
    badge: 'Most popular', highlight: true,
  },
  {
    name: 'Enterprise', monthly: 'Custom', annual: 'Custom',
    sub: 'Unlimited students & branches.',
    features: [
      'Everything in Growth','Multi-branch unified dashboard',
      'Custom integrations (Tally, SAP, HRMS)','Dedicated Customer Success Manager',
      'White-label & custom domain option','On-premise deployment available',
      'Custom AI model fine-tuning','99.9% uptime SLA guarantee','Data residency control',
    ],
    missing: [],
    cta: 'Talk to our team', ctaStyle: 'border border-[#111010] text-[#111010] hover:bg-[#111010] hover:text-white',
    badge: '', highlight: false,
  },
];

const FAQS = [
  { q: 'How long does onboarding actually take?', a: 'Most schools are fully live within 24–48 hours. Our team imports your student and staff data from Excel, configures your fee structure, and trains your admin staff in one session. Groups with 10+ branches typically take 3–5 working days.' },
  { q: 'Does it work for CBSE, ICSE, IB, and state boards?', a: 'Yes — completely board-agnostic. You define your own grading scales, exam patterns, and report card formats. CBSE CCE, ICSE, IB MYP/DP, and all major state boards are supported out of the box, with custom builders for anything else.' },
  { q: 'Can parents pay fees directly in the app?', a: 'Yes. UPI, debit/credit card, and net banking — all from the parent portal or mobile app. Payments reconcile automatically and digital receipts are generated and emailed instantly.' },
  { q: 'What happens when the internet goes down?', a: 'Our Progressive Web App caches critical functions. Teachers mark attendance offline, and records sync the moment connectivity returns. Built specifically for areas with unreliable internet.' },
  { q: 'Is our student data secure?', a: 'All data is encrypted in transit (TLS 1.3) and at rest (AES-256), hosted on AWS India (ap-south-1) with daily automated backups retained for 90 days. Each school\'s data is completely isolated — cross-tenant access is architecturally impossible.' },
  { q: 'Can we migrate from another school ERP?', a: 'Yes. We have pre-built importers for Fedena, Entab, iSAMS, and most Excel-based setups. A dedicated migration specialist handles your move with zero data loss guaranteed.' },
  { q: 'Is there a proper mobile app for parents and students?', a: 'iOS and Android apps for parents and students. Staff and admins get a full Progressive Web App that works on any device, even offline.' },
];

const FOOTER_COLS = {
  Product: [
    'Features Overview','All 24 Modules','AI Insights Engine',
    'Parent & Student Apps','Security & Compliance','Integrations',
    'Changelog','Public Roadmap',
  ],
  Solutions: [
    'For Principals','For Teachers','For Parents','For Students',
    'For Accountants','For HR Managers','School Chains & Trusts',
    'Government Schools',
  ],
  Resources: [
    'Help Centre','API Documentation','Developer SDK',
    'Community Forum','Webinars & Demos','Case Studies',
    'School ERP Blog','System Status',
  ],
  Company: [
    'About Schooldairies','Careers — We\'re Hiring','Press & Media Kit',
    'Partner Programme','Contact Sales','Privacy Policy',
    'Terms of Service','Grievance Officer',
  ],
};

/* ─────────────────────────────────────────────
   ANIMATION PRESETS
───────────────────────────────────────────── */
const ease = [0.22, 1, 0.36, 1] as const;
const fadeUp = {
  hidden:  { opacity: 0, y: 36 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease } },
};
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

/* ─────────────────────────────────────────────
   ANIMATED COUNTER
───────────────────────────────────────────── */
function Counter({ to, suffix, decimals = 0 }: { to: number; suffix: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 55, damping: 18 });
  const [disp, setDisp] = useState('0');
  useEffect(() => { if (inView) mv.set(to); }, [inView, mv, to]);
  useEffect(() => spring.on('change', v => setDisp(decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString('en-IN'))), [spring, decimals]);
  return <span ref={ref}>{disp}{suffix}</span>;
}

/* ─────────────────────────────────────────────
   MARQUEE
───────────────────────────────────────────── */
function Marquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden select-none">
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        className="flex gap-10 whitespace-nowrap"
      >
        {doubled.map((s, i) => (
          <span key={i} className="inline-flex items-center gap-3 text-sm" style={{ color: '#9ca3af' }}>
            <span className="size-1 rounded-full bg-teal-400 inline-block flex-shrink-0" />
            {s}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   SECTION LABEL
───────────────────────────────────────────── */
function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] mb-4"
      style={{ color: C.indigo }}>
      <span className="size-1.5 rounded-full inline-block" style={{ background: C.indigo }} />
      {children}
    </span>
  );
}

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
export default function LandingPage() {
  const [activeFeature, setActiveFeature] = useState('attendance');
  const [annual, setAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const feat = FEATURES.find(f => f.id === activeFeature)!;

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", background: C.cream, color: C.ink, overflowX: 'hidden' }}>

      {/* ══════════════════════ NAV ══════════════════════ */}
      <motion.header
        initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{ background: 'rgba(250,248,245,0.88)', borderBottom: `1px solid ${C.border}` }}
        className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl"
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-10 h-[60px] flex items-center gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="size-[30px] rounded-[8px] flex items-center justify-center text-white"
              style={{ background: 'linear-gradient(135deg,#0d9488,#0f766e)' }}>
              <School className="size-[15px]" />
            </div>
            <span className="font-bold text-[15px]" style={{ color: C.ink, fontFamily: "'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", letterSpacing: '-0.02em' }}>
              Schooldairies
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-7 flex-1">
            {NAV.map(l => (
              <a key={l.label} href={l.href}
                className="text-[13px] font-medium transition-colors"
                style={{ color: C.inkSoft }}
                onMouseEnter={e => (e.currentTarget.style.color = C.ink)}
                onMouseLeave={e => (e.currentTarget.style.color = C.inkSoft)}
              >{l.label}</a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3 ml-auto">
            <Link href="/auth/login" className="text-[13px] font-medium px-3.5 py-2 rounded-lg transition-colors"
              style={{ color: C.inkSoft }}>Log in</Link>
            <Link href="/auth/login"
              className="text-[13px] font-semibold px-4 py-2 rounded-xl text-white transition-all hover:opacity-90 hover:-translate-y-px"
              style={{ background: 'linear-gradient(135deg,#0d9488,#0891b2)', boxShadow: '0 1px 12px rgba(67,56,202,0.35)' }}>
              Get started free
            </Link>
          </div>
          <button className="md:hidden ml-auto p-1.5" onClick={() => setMenuOpen(v => !v)}>
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              style={{ borderTop: `1px solid ${C.border}`, background: C.cream }}
              className="md:hidden overflow-hidden px-5 pb-5">
              <div className="pt-4 space-y-1">
                {NAV.map(l => (
                  <a key={l.label} href={l.href} onClick={() => setMenuOpen(false)}
                    className="block py-2.5 text-sm font-medium border-b" style={{ color: C.inkSoft, borderColor: C.border }}>
                    {l.label}
                  </a>
                ))}
                <div className="pt-4 space-y-2">
                  <Link href="/auth/login" className="block text-center py-2.5 text-sm font-medium border rounded-xl" style={{ borderColor: C.border }}>Log in</Link>
                  <Link href="/auth/login" className="block text-center py-2.5 text-sm font-semibold rounded-xl text-white"
                    style={{ background: 'linear-gradient(135deg,#0d9488,#0891b2)' }}>Get started free</Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ══════════════════════ HERO ══════════════════════ */}
      <section className="relative pt-36 pb-28 px-5 lg:px-10 overflow-hidden">
        {/* Decorative mesh */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-[700px] h-[700px] rounded-full opacity-[0.07]"
            style={{ background: 'radial-gradient(circle,#0d9488,transparent 70%)', transform: 'translate(30%,-30%)' }} />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full opacity-[0.05]"
            style={{ background: 'radial-gradient(circle,#0f766e,transparent 70%)', transform: 'translate(-30%,30%)' }} />
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="pg" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="1" fill={C.border} />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#pg)" />
          </svg>
        </div>

        <div className="max-w-5xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-9"
              style={{ background: C.indigoL, color: C.indigo, border: `1px solid #99f6e4` }}>
              <Sparkles className="size-3" /> India's most complete School ERP · Now with AI
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease }}
            className="mb-7"
            style={{ fontFamily: "'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize: 'clamp(2.6rem,7vw,5.5rem)', fontWeight: 800, lineHeight: 1.03, letterSpacing: '-0.03em', color: C.ink }}
          >
            Where every{' '}
            <span style={{ background: 'linear-gradient(135deg,#0d9488,#0f766e)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', color: 'transparent' }}>
              school story
            </span>
            <br />gets told right.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22 }}
            className="text-lg max-w-2xl mx-auto mb-10 leading-relaxed"
            style={{ color: C.inkSoft }}
          >
            Schooldairies replaces your attendance sheets, fee spreadsheets, exam registers, and payroll files with one smart platform — designed from the ground up for Indian schools.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-5"
          >
            <Link href="/auth/login"
              className="group flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-sm font-bold text-white transition-all hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg,#0d9488,#0891b2)', boxShadow: '0 4px 24px rgba(67,56,202,0.4)' }}>
              Start free — no card needed
              <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a href="#how"
              className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-semibold transition-all hover:-translate-y-0.5"
              style={{ background: 'white', color: C.ink, border: `1px solid ${C.border}`, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' }}>
              <Play className="size-3.5" style={{ color: C.indigo }} fill="#0d9488" />
              See how it works
            </a>
          </motion.div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
            className="text-xs" style={{ color: '#9ca3af' }}>
            Free for up to 200 students · Live in 30 minutes · No consultant needed
          </motion.p>

          {/* ── Dashboard card ── */}
          <motion.div
            initial={{ opacity: 0, y: 64 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.42, ease }}
            className="relative mt-16 max-w-4xl mx-auto"
          >
            {/* Floating cards */}
            <motion.div animate={{ y: [0,-8,0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -left-16 top-12 z-20 hidden lg:block">
              <div className="rounded-2xl px-4 py-3 w-56" style={{ background:'white', border:`1px solid ${C.border}`, boxShadow:'0 8px 32px rgba(0,0,0,0.10)' }}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="size-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                  <span className="text-[11px] font-bold" style={{ color: C.ink }}>Attendance Alert</span>
                </div>
                <p className="text-[11px]" style={{ color: C.inkSoft }}>Priya Sharma absent · Class 10-B</p>
                <p className="text-[11px] mt-1" style={{ color: '#059669' }}>Parent notified via WhatsApp ✓</p>
              </div>
            </motion.div>

            <motion.div animate={{ y: [0,8,0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute -right-14 top-20 z-20 hidden lg:block">
              <div className="rounded-2xl px-4 py-3 w-52" style={{ background:'white', border:`1px solid ${C.border}`, boxShadow:'0 8px 32px rgba(0,0,0,0.10)' }}>
                <div className="flex items-center gap-2 mb-1.5">
                  <IndianRupee className="size-3" style={{ color: C.indigo }} />
                  <span className="text-[11px] font-bold" style={{ color: C.ink }}>Fee Received</span>
                </div>
                <p className="text-[11px]" style={{ color: C.inkSoft }}>₹24,500 · Arjun Mehta · Q2 Tuition</p>
                <p className="text-[11px] mt-1" style={{ color: '#059669' }}>Receipt auto-sent ✓</p>
              </div>
            </motion.div>

            <motion.div animate={{ y: [0,-6,0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 2.2 }}
              className="absolute -right-12 bottom-16 z-20 hidden lg:block">
              <div className="rounded-2xl px-4 py-3 w-52" style={{ background:'white', border:`1px solid ${C.border}`, boxShadow:'0 8px 32px rgba(0,0,0,0.10)' }}>
                <div className="flex items-center gap-2 mb-1.5">
                  <Brain className="size-3" style={{ color: '#0f766e' }} />
                  <span className="text-[11px] font-bold" style={{ color: C.ink }}>AI Insight</span>
                </div>
                <p className="text-[11px]" style={{ color: C.inkSoft }}>3 students at dropout risk</p>
                <p className="text-[11px] mt-1" style={{ color: '#0f766e' }}>View action plan →</p>
              </div>
            </motion.div>

            {/* Browser chrome */}
            <div className="rounded-2xl overflow-hidden" style={{ border:`1px solid ${C.border}`, boxShadow:'0 24px 80px rgba(0,0,0,0.13)' }}>
              <div className="flex items-center gap-2 px-4 py-3" style={{ background:'#f1f0ec', borderBottom:`1px solid ${C.border}` }}>
                <div className="flex gap-1.5">
                  {['#fc5f5a','#fdbc40','#34c84a'].map(c => <div key={c} className="size-3 rounded-full" style={{ background: c }} />)}
                </div>
                <div className="flex-1 mx-3 rounded-full px-3 h-6 flex items-center text-[11px]" style={{ background:'white', border:`1px solid ${C.border}`, color:'#9ca3af' }}>
                  app.schooldairies.in/dashboard/principal
                </div>
              </div>

              <div className="p-5" style={{ background:'#faf9f6' }}>
                {/* Header row */}
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-[10px]" style={{ color:'#9ca3af' }}>Good morning,</p>
                    <p className="text-sm font-bold" style={{ color:C.ink }}>Dr. Anita Sharma · Principal</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] px-2.5 py-1 rounded-full font-semibold" style={{ background:C.indigoL, color:C.indigo }}>AI Brief Ready</span>
                    <Bell className="size-4" style={{ color:'#9ca3af' }} />
                  </div>
                </div>

                {/* KPI row */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {[
                    { label:'Students',    val:'1,248', sub:'+12 this month', ic:'bg-teal-500'   },
                    { label:'Present',     val:'95.1%', sub:'1,187 / 1,248',  ic:'bg-emerald-500'},
                    { label:'Fee Collected',val:'₹45.2L',sub:'75% of term',  ic:'bg-teal-500' },
                    { label:'Teachers',    val:'89',    sub:'82 present',     ic:'bg-teal-500' },
                  ].map(s => (
                    <div key={s.label} className="rounded-xl p-3" style={{ background:'white', border:`1px solid ${C.border}` }}>
                      <div className={`size-6 rounded-md ${s.ic} mb-2`} />
                      <div className="text-sm font-bold" style={{ color:C.ink }}>{s.val}</div>
                      <div className="text-[10px]" style={{ color:'#9ca3af' }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Charts row */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2 rounded-xl p-4" style={{ background:'white', border:`1px solid ${C.border}` }}>
                    <p className="text-[10px] font-semibold mb-3" style={{ color:'#9ca3af' }}>WEEKLY ATTENDANCE</p>
                    <div className="flex items-end gap-2 h-16">
                      {[78,91,87,96,84,93,88].map((h, i) => (
                        <div key={i} className="flex-1 rounded-t-sm" style={{ height:`${h}%`, background:'linear-gradient(to top,#0d9488,#5eead4)' }} />
                      ))}
                    </div>
                    <div className="flex justify-between mt-1.5">
                      {['M','T','W','T','F','S','S'].map((d,i) => <span key={i} className="flex-1 text-center text-[9px]" style={{ color:'#9ca3af' }}>{d}</span>)}
                    </div>
                  </div>
                  <div className="rounded-xl p-4" style={{ background:'white', border:`1px solid ${C.border}` }}>
                    <p className="text-[10px] font-semibold mb-3" style={{ color:'#9ca3af' }}>FEE STATUS</p>
                    <div className="flex justify-center">
                      <svg viewBox="0 0 36 36" className="size-14 -rotate-90">
                        <circle cx="18" cy="18" r="14" fill="none" stroke="#f1f5f9" strokeWidth="4" />
                        <circle cx="18" cy="18" r="14" fill="none" stroke="#0d9488" strokeWidth="4" strokeDasharray="66 88" />
                        <circle cx="18" cy="18" r="14" fill="none" stroke="#f59e0b" strokeWidth="4" strokeDasharray="15.8 88" strokeDashoffset="-66" />
                        <circle cx="18" cy="18" r="14" fill="none" stroke="#10b981" strokeWidth="4" strokeDasharray="6.2 88" strokeDashoffset="-81.8" />
                      </svg>
                    </div>
                    <div className="space-y-1 mt-2">
                      {[['#0d9488','75% Collected'],['#f59e0b','18% Pending'],['#10b981','7% Waived']].map(([c,l]) => (
                        <div key={l} className="flex items-center gap-1.5">
                          <div className="size-1.5 rounded-full flex-shrink-0" style={{ background:c }} />
                          <span className="text-[9px]" style={{ color:'#9ca3af' }}>{l}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
              style={{ background:`linear-gradient(to top,${C.cream},transparent)` }} />
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ SCHOOL MARQUEE ══════════════════════ */}
      <div className="py-8 border-y" style={{ borderColor: C.border }}>
        <p className="text-center text-[10px] font-bold uppercase tracking-[0.2em] mb-5" style={{ color:'#9ca3af' }}>
          Trusted by 512+ schools across India
        </p>
        <Marquee items={SCHOOLS} />
      </div>

      {/* ══════════════════════ THE PROBLEM ══════════════════════ */}
      <section className="py-28 px-5 lg:px-10" style={{ background:'#f4f2ee' }}>
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="mb-16">
            <Label>The Problem</Label>
            <h2 style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize:'clamp(2rem,4.5vw,3.2rem)', fontWeight:800, letterSpacing:'-0.03em', lineHeight:1.1, maxWidth:'640px', color:C.ink }}>
              School management in India is still broken in four predictable ways.
            </h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin:'-60px' }} variants={stagger}
            className="grid md:grid-cols-2 gap-5">
            {PAIN_POINTS.map((p, i) => (
              <motion.div key={p.n} variants={fadeUp}
                className="rounded-2xl p-7 group hover:scale-[1.01] transition-transform"
                style={{ background:'white', border:`1px solid ${C.border}`, boxShadow:'0 1px 12px rgba(0,0,0,0.05)' }}>
                <div className="flex items-start gap-4">
                  <span className="text-5xl font-black select-none leading-none mt-1"
                    style={{ color:C.border, fontFamily:"'Bricolage Grotesque',sans-serif" }}>{p.n}</span>
                  <div>
                    <h3 className="text-base font-bold mb-2" style={{ color:C.ink }}>{p.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color:C.inkSoft }}>{p.body}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="mt-14 text-center">
            <p className="text-lg font-semibold mb-3" style={{ color:C.ink }}>Schooldairies fixes all four. Permanently.</p>
            <Link href="/auth/login" className="inline-flex items-center gap-2 text-sm font-bold px-6 py-3 rounded-xl text-white transition-all hover:opacity-90"
              style={{ background:'linear-gradient(135deg,#0d9488,#0891b2)' }}>
              See how <ArrowRight className="size-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ STATS ══════════════════════ */}
      <section className="py-20 px-5 lg:px-10" style={{ background:'linear-gradient(135deg,#0d9488 0%,#0891b2 100%)' }}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
          {[
            { to:512, suffix:'+', label:'Schools enrolled', sub:'Across 18 states', dec:0 },
            { to:2.5, suffix:'L+', label:'Students managed', sub:'Active daily users', dec:1 },
            { to:99.97, suffix:'%', label:'Platform uptime', sub:'12-month SLA', dec:2 },
            { to:24, suffix:'', label:'Core modules', sub:'Fully integrated', dec:0 },
          ].map((s, i) => (
            <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center">
              <div className="text-4xl md:text-5xl font-black mb-1.5 text-white"
                style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", letterSpacing:'-0.03em' }}>
                <Counter to={s.to} suffix={s.suffix} decimals={s.dec} />
              </div>
              <p className="text-sm font-semibold mb-0.5" style={{ color:'rgba(255,255,255,0.85)' }}>{s.label}</p>
              <p className="text-xs" style={{ color:'rgba(255,255,255,0.55)' }}>{s.sub}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══════════════════════ HOW IT WORKS ══════════════════════ */}
      <section id="how" className="py-28 px-5 lg:px-10" style={{ background: C.cream }}>
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
            <Label>Getting started</Label>
            <h2 style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize:'clamp(1.9rem,4vw,3rem)', fontWeight:800, letterSpacing:'-0.03em', color:C.ink }}>
              Live in three steps.
            </h2>
            <p className="mt-3 max-w-xl mx-auto text-base" style={{ color:C.inkSoft }}>
              No long implementations. No hidden setup fees. No consultant. Just three clear steps and your school is running.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { n:'01', title:'Quick school setup', desc:'Import students and staff from Excel, configure your academic year, set up fee heads — our onboarding team guides you live. You\'re running in under 30 minutes, not 30 days.', tags:['Excel import','Bulk upload','Live onboarding call'] },
              { n:'02', title:'Assign roles & access', desc:'Invite your principal, teachers, accountants, HR, and transport staff. Each person gets a dashboard built exactly for their job. Parents and students get their own portals automatically.', tags:['11 role types','Invite by email or SMS','Role-based access control'] },
              { n:'03', title:'Run your school smarter', desc:'Real-time attendance, automated fee reminders, one-click payroll, AI-flagged at-risk students — all running in the background while your staff focuses on teaching and learning.', tags:['AI insights','Automated workflows','Real-time alerts'] },
            ].map((s, i) => (
              <motion.div key={s.n} initial={{ opacity:0, y:32 }} whileInView={{ opacity:1, y:0 }}
                viewport={{ once: true, margin:'-60px' }} transition={{ duration:0.65, delay:i*0.15, ease }}
                className="rounded-2xl p-8 relative group hover:-translate-y-1 transition-transform"
                style={{ background:'white', border:`1px solid ${C.border}`, boxShadow:'0 1px 16px rgba(0,0,0,0.05)' }}>
                <span className="block text-[4.5rem] font-black leading-none mb-5 select-none"
                  style={{ color:C.border, fontFamily:"'Bricolage Grotesque',sans-serif" }}>{s.n}</span>
                <h3 className="font-bold text-lg mb-3" style={{ color:C.ink }}>{s.title}</h3>
                <p className="text-sm leading-relaxed mb-5" style={{ color:C.inkSoft }}>{s.desc}</p>
                <div className="flex flex-wrap gap-2">
                  {s.tags.map(t => (
                    <span key={t} className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
                      style={{ background:C.indigoL, color:C.indigo }}>{t}</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ FEATURE DEEP DIVE ══════════════════════ */}
      <section id="features" className="py-28 px-5 lg:px-10" style={{ background: C.cream }}>
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="mb-12">
            <Label>Core capabilities</Label>
            <h2 style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize:'clamp(1.9rem,4vw,3rem)', fontWeight:800, letterSpacing:'-0.03em', maxWidth:'560px', color:C.ink }}>
              Built for how Indian schools actually work.
            </h2>
          </motion.div>

          {/* Tab pills */}
          <div className="flex gap-2 mb-10 overflow-x-auto pb-2">
            {FEATURES.map(f => {
              const Icon = f.icon;
              const active = activeFeature === f.id;
              return (
                <button key={f.id} onClick={() => setActiveFeature(f.id)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-all"
                  style={{
                    background: active ? C.indigo : 'white',
                    color: active ? 'white' : C.inkSoft,
                    border: active ? 'none' : `1px solid ${C.border}`,
                    boxShadow: active ? '0 2px 12px rgba(67,56,202,0.3)' : 'none',
                  }}>
                  <Icon className="size-3.5" />
                  {f.label}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={activeFeature}
              initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }}
              transition={{ duration:0.32 }}
              className="grid md:grid-cols-2 gap-10 items-center">
              {/* Text side */}
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-6"
                  style={{ background: feat.bg, color: feat.color }}>
                  <feat.icon className="size-3" />
                  {feat.label}
                </div>
                <h3 className="text-2xl md:text-3xl font-extrabold mb-4 leading-tight"
                  style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", letterSpacing:'-0.025em', color:C.ink }}>
                  {feat.headline}
                </h3>
                <p className="text-sm leading-relaxed mb-7" style={{ color:C.inkSoft }}>{feat.body}</p>
                <ul className="space-y-3">
                  {feat.points.map(pt => (
                    <li key={pt} className="flex items-start gap-3">
                      <CheckCircle2 className="size-4 flex-shrink-0 mt-0.5" style={{ color:'#059669' }} />
                      <span className="text-sm" style={{ color:C.inkSoft }}>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Visual side */}
              <div className="rounded-2xl p-6" style={{ background:'white', border:`1px solid ${C.border}`, boxShadow:'0 2px 20px rgba(0,0,0,0.06)' }}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="size-9 rounded-xl flex items-center justify-center" style={{ background: feat.bg }}>
                    <feat.icon className="size-4" style={{ color: feat.color }} />
                  </div>
                  <span className="font-bold" style={{ color:C.ink }}>{feat.label}</span>
                  <span className="ml-auto text-[10px] px-2 py-1 rounded-full font-medium" style={{ background:C.indigoL, color:C.indigo }}>Live demo</span>
                </div>
                <div className="space-y-2.5">
                  {feat.points.slice(0,4).map((pt, i) => (
                    <motion.div key={pt}
                      initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay: i*0.08 }}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl"
                      style={{ background:'#f8f7f4', border:`1px solid ${C.border}` }}>
                      <div className="size-1.5 rounded-full flex-shrink-0" style={{ background: feat.color }} />
                      <span className="text-sm" style={{ color:C.inkSoft }}>{pt}</span>
                    </motion.div>
                  ))}
                </div>
                <Link href="/auth/login"
                  className="inline-flex items-center gap-2 text-sm font-bold mt-6 transition-all hover:gap-3"
                  style={{ color: feat.color }}>
                  Explore {feat.label} <ChevronRight className="size-4" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ══════════════════════ 24 MODULES ══════════════════════ */}
      <section id="modules" className="py-28 px-5 lg:px-10" style={{ background: C.cream }}>
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-14">
            <Label>All 24 modules</Label>
            <h2 style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize:'clamp(1.9rem,4vw,3rem)', fontWeight:800, letterSpacing:'-0.03em', color:C.ink }}>
              One system. Zero gaps.
            </h2>
            <p className="mt-3 max-w-lg mx-auto text-base" style={{ color:C.inkSoft }}>
              Growth plan includes everything. No module add-ons, no upsell popups, no surprises at invoice time.
            </p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin:'-60px' }} variants={stagger}
            className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {MODULES.map(m => {
              const Icon = m.icon;
              return (
                <motion.div key={m.name} variants={fadeUp}
                  className="flex flex-col items-center text-center p-4 rounded-2xl cursor-default group hover:-translate-y-1 transition-all"
                  style={{ background:'white', border:`1px solid ${C.border}` }}>
                  <div className="size-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform"
                    style={{ background:`${m.color}18` }}>
                    <Icon className="size-5" style={{ color: m.color }} />
                  </div>
                  <span className="text-[11px] font-semibold leading-tight" style={{ color:C.ink }}>{m.name}</span>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ ROLES ══════════════════════ */}
      <section className="py-28 px-5 lg:px-10" style={{ background:'#f4f2ef' }}>
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-14">
            <Label>11 user roles</Label>
            <h2 style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize:'clamp(1.9rem,4vw,3rem)', fontWeight:800, letterSpacing:'-0.03em', color:C.ink }}>
              For every person in your school.
            </h2>
            <p className="mt-3 max-w-xl mx-auto text-base" style={{ color:C.inkSoft }}>
              No one gets a watered-down experience. Every role has a purpose-built dashboard for their exact job — nothing more, nothing less.
            </p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin:'-60px' }} variants={stagger}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ROLES.map(r => {
              const Icon = r.icon;
              return (
                <motion.div key={r.role} variants={fadeUp}
                  className="rounded-2xl p-6 group hover:shadow-lg hover:-translate-y-0.5 transition-all"
                  style={{ background:'white', border:`1px solid ${C.border}` }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`size-11 rounded-xl bg-gradient-to-br ${r.grad} flex items-center justify-center`}>
                      <Icon className="size-5 text-white" />
                    </div>
                    <div>
                      <p className="font-bold" style={{ color:C.ink }}>{r.role}</p>
                      <p className="text-[11px]" style={{ color:C.inkSoft }}>{r.tagline}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed mb-4" style={{ color:C.inkSoft }}>{r.desc}</p>
                  <ul className="space-y-1.5">
                    {r.items.map(it => (
                      <li key={it} className="flex items-center gap-2.5 text-sm" style={{ color:C.inkSoft }}>
                        <span className="size-1.5 rounded-full flex-shrink-0" style={{ background: C.indigo }} />
                        {it}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ TRUST / SECURITY ══════════════════════ */}
      <section className="py-28 px-5 lg:px-10" style={{ background: C.cream }}>
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <Label>Enterprise security</Label>
            <h2 className="mb-5" style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize:'clamp(1.8rem,3.5vw,2.8rem)', fontWeight:800, letterSpacing:'-0.03em', color:C.ink }}>
              Your data stays yours. Completely.
            </h2>
            <p className="text-base leading-relaxed mb-9" style={{ color:C.inkSoft }}>
              Student records, financial data, and staff information are among the most sensitive data a school holds. We treat it with the same rigour a bank uses. Each school's data is architecturally isolated — one tenant cannot access another's data even if they tried.
            </p>
            <div className="grid grid-cols-2 gap-4 mb-8">
              {[
                { t:'AES-256 at rest',  d:'All stored data encrypted'     },
                { t:'TLS 1.3 in transit',d:'Every connection secured'     },
                { t:'AWS India hosting', d:'ap-south-1, in-country data'  },
                { t:'90-day backups',    d:'Automated, daily snapshots'   },
                { t:'DPDP Act ready',    d:'India data protection law'    },
                { t:'Full audit logs',   d:'Every change is traceable'    },
              ].map(i => (
                <div key={i.t} className="flex items-start gap-3">
                  <div className="size-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background:'#d1fae5' }}>
                    <Lock className="size-3.5" style={{ color:'#059669' }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color:C.ink }}>{i.t}</p>
                    <p className="text-xs" style={{ color:C.inkSoft }}>{i.d}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4">
              {['SOC 2 Ready','ISO 27001','DPDP Compliant'].map(b => (
                <span key={b} className="text-[11px] font-bold px-3 py-1.5 rounded-full"
                  style={{ background:C.indigoL, color:C.indigo, border:`1px solid #99f6e4` }}>{b}</span>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity:0, x:32 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }} transition={{ duration:0.7, ease }}>
            <div className="rounded-2xl p-7" style={{ background:'white', border:`1px solid ${C.border}`, boxShadow:'0 2px 20px rgba(0,0,0,0.06)' }}>
              <div className="flex items-center gap-2 mb-6">
                <Shield className="size-4" style={{ color:C.indigo }} />
                <span className="text-sm font-bold" style={{ color:C.ink }}>Security Dashboard</span>
                <span className="ml-auto text-[10px] px-2.5 py-1 rounded-full font-semibold" style={{ background:'#d1fae5', color:'#059669' }}>All systems normal</span>
              </div>
              {[
                { l:'Uptime (30d)',    v:'99.97%', w:99 },
                { l:'Avg. response',  v:'84 ms',  w:90 },
                { l:'Last backup',    v:'Today 3:00 AM', w:100 },
                { l:'Active sessions',v:'4,281',  w:72 },
              ].map(m => (
                <div key={m.l} className="mb-4">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span style={{ color:C.inkSoft }}>{m.l}</span>
                    <span className="font-medium" style={{ color:C.ink }}>{m.v}</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background:C.border }}>
                    <div className="h-full rounded-full" style={{ width:`${m.w}%`, background:'linear-gradient(to right,#0d9488,#5eead4)' }} />
                  </div>
                </div>
              ))}
              <div className="grid grid-cols-3 gap-2 mt-6 pt-5" style={{ borderTop:`1px solid ${C.border}` }}>
                {['99.97% Uptime','256-bit SSL','Zero breaches'].map(b => (
                  <div key={b} className="rounded-xl py-2.5 text-center" style={{ background:C.indigoL }}>
                    <p className="text-[11px] font-medium" style={{ color:C.indigo }}>{b}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ TESTIMONIALS ══════════════════════ */}
      <section id="testimonials" className="py-28 px-5 lg:px-10" style={{ background:'#f4f2ee' }}>
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-14">
            <Label>Real results</Label>
            <h2 style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize:'clamp(1.9rem,4vw,3rem)', fontWeight:800, letterSpacing:'-0.03em', color:C.ink }}>
              Schools that stopped guessing.
            </h2>
            <p className="mt-3 max-w-lg mx-auto text-base" style={{ color:C.inkSoft }}>
              Every result here is real, measurable, and verifiable. We only quote outcomes we can stand behind.
            </p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin:'-60px' }} variants={stagger}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {TESTIMONIALS.map(t => (
              <motion.div key={t.name} variants={fadeUp}
                className="rounded-2xl p-6 flex flex-col gap-4"
                style={{ background:'white', border:`1px solid ${C.border}`, boxShadow:'0 1px 12px rgba(0,0,0,0.05)' }}>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-3.5 fill-amber-400 text-amber-400" />)}
                </div>
                <div className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full w-fit"
                  style={{ background:C.indigoL, color:C.indigo }}>
                  {t.highlight}
                </div>
                <p className="text-sm leading-relaxed flex-1" style={{ color:C.inkSoft }}>"{t.quote}"</p>
                <div className="flex items-center gap-3 pt-4" style={{ borderTop:`1px solid ${C.border}` }}>
                  <div className={`size-9 rounded-full bg-gradient-to-br ${t.hue} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color:C.ink }}>{t.name}</p>
                    <p className="text-[11px]" style={{ color:C.inkSoft }}>{t.role} · {t.school}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ PRICING ══════════════════════ */}
      <section id="pricing" className="py-28 px-5 lg:px-10" style={{ background: C.cream }}>
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
            <Label>Pricing</Label>
            <h2 style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize:'clamp(1.9rem,4vw,3rem)', fontWeight:800, letterSpacing:'-0.03em', color:C.ink }}>
              Transparent. No surprises. Ever.
            </h2>
            <p className="mt-3 max-w-lg mx-auto text-base mb-8" style={{ color:C.inkSoft }}>
              No per-module charges. No setup fees. No consultant invoice. You pay for students — and you get everything.
            </p>
            <div className="inline-flex items-center gap-1 p-1 rounded-full" style={{ background:'#ede9e3' }}>
              {[['Monthly', false],['Annual', true]].map(([label, val]) => (
                <button key={String(label)} onClick={() => setAnnual(val as boolean)}
                  className="px-5 py-1.5 rounded-full text-sm font-semibold transition-all"
                  style={{ background: annual === val ? 'white' : 'transparent', color: annual === val ? C.ink : C.inkSoft, boxShadow: annual === val ? '0 1px 4px rgba(0,0,0,0.08)' : 'none' }}>
                  {label}
                  {val && <span className="ml-1.5 text-[10px] font-bold" style={{ color:'#059669' }}>Save 33%</span>}
                </button>
              ))}
            </div>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-5 items-start">
            {PLANS.map((p, i) => (
              <motion.div key={p.name}
                initial={{ opacity:0, y:28 }} whileInView={{ opacity:1, y:0 }}
                viewport={{ once: true }} transition={{ duration:0.55, delay:i*0.12 }}
                className="rounded-2xl p-7 relative"
                style={{
                  background:'white',
                  border: p.highlight ? `2px solid ${C.indigo}` : `1px solid ${C.border}`,
                  boxShadow: p.highlight ? '0 8px 40px rgba(67,56,202,0.14)' : '0 1px 8px rgba(0,0,0,0.04)',
                  marginTop: p.highlight ? '-12px' : '0',
                }}>
                {p.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[11px] font-bold px-4 py-1 rounded-full text-white"
                    style={{ background: C.indigo }}>{p.badge}</div>
                )}
                <h3 className="font-extrabold text-xl mb-1" style={{ fontFamily:"'Bricolage Grotesque',sans-serif", color:C.ink }}>{p.name}</h3>
                <p className="text-xs mb-5" style={{ color:C.inkSoft }}>{p.sub}</p>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-black" style={{ fontFamily:"'Bricolage Grotesque',sans-serif", color:C.ink }}>
                    {annual ? p.annual : p.monthly}
                  </span>
                  {p.monthly !== 'Free' && p.monthly !== 'Custom' && <span className="text-sm" style={{ color:C.inkSoft }}>/mo</span>}
                </div>
                {annual && p.monthly !== 'Free' && p.monthly !== 'Custom' && (
                  <p className="text-xs mb-5" style={{ color:'#059669' }}>Billed annually · Save ₹6,000/yr</p>
                )}
                <Link href="/auth/login"
                  className={`w-full block text-center py-3 rounded-xl text-sm font-bold transition-all mb-7 ${p.ctaStyle}`}>
                  {p.cta}
                </Link>
                <div className="space-y-2.5">
                  {p.features.map(f => (
                    <div key={f} className="flex items-start gap-2.5">
                      <CheckCircle2 className="size-4 flex-shrink-0 mt-0.5" style={{ color:'#059669' }} />
                      <span className="text-sm" style={{ color:C.ink }}>{f}</span>
                    </div>
                  ))}
                  {p.missing.map(f => (
                    <div key={f} className="flex items-start gap-2.5 opacity-35">
                      <X className="size-4 flex-shrink-0 mt-0.5" style={{ color:C.inkSoft }} />
                      <span className="text-sm" style={{ color:C.inkSoft }}>{f}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-xs mt-8" style={{ color:'#9ca3af' }}>
            All plans include 30-day free trial · No credit card required · Cancel anytime
          </p>
        </div>
      </section>

      {/* ══════════════════════ FAQ ══════════════════════ */}
      <section className="py-28 px-5 lg:px-10" style={{ background:'#f4f2ef' }}>
        <div className="max-w-2xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-14">
            <Label>FAQ</Label>
            <h2 style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize:'clamp(1.8rem,4vw,2.8rem)', fontWeight:800, letterSpacing:'-0.03em', color:C.ink }}>
              Questions we always get asked.
            </h2>
          </motion.div>
          <div className="space-y-2">
            {FAQS.map((faq, i) => (
              <motion.div key={i} initial={{ opacity:0, y:10 }} whileInView={{ opacity:1, y:0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                className="rounded-2xl overflow-hidden"
                style={{ background:'white', border:`1px solid ${C.border}` }}>
                <button className="w-full flex items-center justify-between px-6 py-5 text-left gap-4"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  <span className="text-sm font-semibold" style={{ color:C.ink }}>{faq.q}</span>
                  <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }} transition={{ duration:0.2 }} className="flex-shrink-0">
                    <ChevronDown className="size-4" style={{ color:C.inkSoft }} />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div initial={{ height:0 }} animate={{ height:'auto' }} exit={{ height:0 }}
                      transition={{ duration:0.25 }} className="overflow-hidden">
                      <p className="px-6 pb-5 text-sm leading-relaxed" style={{ color:C.inkSoft }}>{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ FINAL CTA ══════════════════════ */}
      <section className="py-28 px-5 lg:px-10" style={{ background: C.cream }}>
        <div className="max-w-5xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="rounded-3xl overflow-hidden relative px-10 md:px-20 py-20 text-center"
            style={{ background:'linear-gradient(135deg,#312e81 0%,#0d9488 40%,#0891b2 100%)' }}>
            {/* Orbs */}
            <div className="absolute top-0 left-1/4 w-72 h-72 rounded-full pointer-events-none -translate-y-1/2"
              style={{ background:'radial-gradient(circle,rgba(13,148,136,0.25),transparent 70%)' }} />
            <div className="absolute bottom-0 right-1/4 w-60 h-60 rounded-full pointer-events-none translate-y-1/2"
              style={{ background:'radial-gradient(circle,rgba(124,58,237,0.25),transparent 70%)' }} />
            <div className="relative">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-8"
                style={{ background:'rgba(13,148,136,0.15)', color:'#99f6e4', border:'1px solid rgba(13,148,136,0.25)' }}>
                <Zap className="size-3" /> Join 512+ schools already on Schooldairies
              </p>
              <h2 className="text-white mb-5"
                style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif", fontSize:'clamp(2rem,5vw,4rem)', fontWeight:800, letterSpacing:'-0.03em', lineHeight:1.06 }}>
                Your school deserves<br />better software.
              </h2>
              <p className="text-base mb-10 max-w-xl mx-auto" style={{ color:'#99f6e4' }}>
                Start free today. No card, no commitment, no consultant. Most schools are live before lunch.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/auth/login"
                  className="flex items-center gap-2 px-8 py-4 rounded-2xl text-sm font-bold transition-all hover:-translate-y-0.5"
                  style={{ background:'white', color:C.indigo, boxShadow:'0 8px 32px rgba(0,0,0,0.25)' }}>
                  Start your free trial <ArrowRight className="size-4" />
                </Link>
                <a href="tel:+918000000000"
                  className="flex items-center gap-2 px-8 py-4 rounded-2xl text-sm font-semibold transition-all text-white"
                  style={{ border:'1px solid rgba(255,255,255,0.2)' }}>
                  <Phone className="size-4" /> Talk to our team
                </a>
              </div>
              <p className="mt-6 text-xs" style={{ color:'rgba(165,180,252,0.6)' }}>Free for up to 200 students · No credit card</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ FOOTER ══════════════════════ */}
      <footer style={{ background:'#080810', color:'#9ca3af' }}>

        {/* Newsletter bar */}
        <div style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
          <div className="max-w-7xl mx-auto px-5 lg:px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-sm font-semibold text-white mb-1">Stay ahead of the curve.</p>
              <p className="text-xs" style={{ color:'#6b7280' }}>School management tips, product updates, and ERP insights — once a month, no spam.</p>
            </div>
            <form className="flex gap-2 w-full md:w-auto" onSubmit={e => e.preventDefault()}>
              <input type="email" placeholder="principal@yourschool.in"
                className="flex-1 md:w-64 text-sm rounded-xl px-4 py-2.5 outline-none transition-colors"
                style={{ background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.1)', color:'white' }} />
              <button type="submit" className="flex-shrink-0 text-sm font-bold px-5 py-2.5 rounded-xl text-white transition-colors"
                style={{ background: C.indigo }}>
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Main grid */}
        <div className="max-w-7xl mx-auto px-5 lg:px-10 py-16">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-10">

            {/* Brand column */}
            <div className="col-span-2">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="size-8 rounded-[8px] flex items-center justify-center text-white"
                  style={{ background:'linear-gradient(135deg,#0d9488,#0f766e)' }}>
                  <School className="size-[15px]" />
                </div>
                <span className="font-bold text-base text-white" style={{ fontFamily:"'Bricolage Grotesque','Plus Jakarta Sans',sans-serif" }}>
                  Schooldairies
                </span>
              </div>
              <p className="text-sm leading-relaxed mb-7" style={{ color:'#6b7280', maxWidth:'240px' }}>
                India's most complete School ERP. Built for principals who want clarity, not complexity.
              </p>

              {/* Contact */}
              <div className="space-y-3 mb-7">
                {[
                  { Icon: Phone, text: '+91 80000 00000', href: 'tel:+918000000000' },
                  { Icon: Mail,  text: 'hello@schooldairies.in', href: 'mailto:hello@schooldairies.in' },
                  { Icon: MapPin,text: 'Koramangala, Bengaluru 560034', href: '#' },
                ].map(({ Icon, text, href }) => (
                  <a key={text} href={href}
                    className="flex items-start gap-3 text-xs transition-colors"
                    style={{ color:'#6b7280' }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'white')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#6b7280')}>
                    <Icon className="size-3.5 mt-0.5 flex-shrink-0" style={{ color: C.indigo }} />
                    {text}
                  </a>
                ))}
              </div>

              {/* Socials */}
              <div className="flex items-center gap-2.5">
                {[
                  { Icon: Twitter,   label:'Twitter'   },
                  { Icon: Linkedin,  label:'LinkedIn'  },
                  { Icon: Youtube,   label:'YouTube'   },
                  { Icon: Instagram, label:'Instagram' },
                ].map(({ Icon, label }) => (
                  <a key={label} href="#" aria-label={label}
                    className="size-8 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                    style={{ background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.07)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = C.indigo; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)'; }}>
                    <Icon className="size-3.5 text-white" />
                  </a>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {Object.entries(FOOTER_COLS).map(([col, links]) => (
              <div key={col}>
                <p className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color:'rgba(255,255,255,0.5)', letterSpacing:'0.15em' }}>{col}</p>
                <ul className="space-y-3">
                  {links.map(l => (
                    <li key={l}>
                      <a href="#" className="text-xs transition-colors"
                        style={{ color:'#6b7280' }}
                        onMouseEnter={e => (e.currentTarget.style.color = 'white')}
                        onMouseLeave={e => (e.currentTarget.style.color = '#6b7280')}>
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Trust badges */}
          <div className="mt-14 pt-8 flex flex-wrap gap-3" style={{ borderTop:'1px solid rgba(255,255,255,0.06)' }}>
            {['SOC 2 Type II Ready','ISO 27001 Aligned','DPDP Act Compliant','AWS India Hosted','99.97% SLA Uptime','256-bit AES Encryption'].map(b => (
              <span key={b} className="text-[10px] font-semibold px-3 py-1.5 rounded-full"
                style={{ background:'rgba(255,255,255,0.05)', color:'#6b7280', border:'1px solid rgba(255,255,255,0.07)' }}>
                {b}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ borderTop:'1px solid rgba(255,255,255,0.05)' }}>
          <div className="max-w-7xl mx-auto px-5 lg:px-10 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-[11px]" style={{ color:'#4b5563' }}>
              © 2026 Schooldairies Technologies Pvt. Ltd. · CIN: U72900KA2024PTC000000
            </p>
            <div className="flex flex-wrap items-center gap-5">
              {['Privacy Policy','Terms of Service','Cookie Policy','Refund Policy','Grievance Officer'].map(l => (
                <a key={l} href="#" className="text-[11px] transition-colors" style={{ color:'#4b5563' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#9ca3af')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#4b5563')}>
                  {l}
                </a>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
              <span className="text-[11px]" style={{ color:'#4b5563' }}>All systems operational</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
