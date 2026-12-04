import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  Leaf,
  Calendar,
  Star,
  CheckCircle2,
  Heart,
  Droplet,
  Award,
} from 'lucide-react';
import api from '../services/api';
import { supabase } from '../services/supabaseClient';
import JuiceCard from '../components/products/JuiceCard';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import { fallbackJuices } from '../data/fallbackJuices';

/**
 * UNIT II & V: HOMEPAGE COMPONENT
 * Incorporates TanStack React Query for data fetching, responsive Tailwind layout, and reusable cards.
 */
export const Home = () => {
  // Fetch juices from backend using React Query with offline fallback
  const { data = fallbackJuices, isLoading } = useQuery({
    queryKey: ['juices', 'featured'],
    queryFn: async () => {
      try {
        const res = await api.get('/juices');
        return res.data.data;
      } catch (err) {
        console.warn('Backend server offline or unreachable; using offline catalogue for viva demonstration.');
        return fallbackJuices;
      }
    },
    initialData: fallbackJuices,
  });

  const featuredJuices = data?.filter((j) => j.isFeatured) || data?.slice(0, 4) || [];

  // Fetch customer feedback for the sliding testimonials section
  const { data: liveFeedback = [] } = useQuery({
    queryKey: ['public-feedback'],
    queryFn: async () => {
      try {
        const res = await api.get('/helpdesk/feedback/public');
        if (res.data?.success && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {}

      if (supabase) {
        try {
          const { data: rows, error } = await supabase
            .from('feedback')
            .select('id, rating, category, comment, created_at, profiles(name)')
            .order('created_at', { ascending: false })
            .limit(20);

          if (!error && rows) {
            return rows.map((row) => ({
              id: row.id,
              name: row.profiles?.name || 'JuiceTech Customer',
              role: row.category || 'Verified Subscriber',
              rating: Number(row.rating) || 5,
              comment: row.comment,
            }));
          }
        } catch {}
      }

      try {
        const local = JSON.parse(localStorage.getItem('juicetech_helpdesk_feedback') || '[]');
        return local.map((f) => ({
          id: f.id || f._id,
          name: typeof f.user === 'object' ? f.user?.name : 'JuiceTech Customer',
          role: f.category || 'Verified Subscriber',
          rating: Number(f.rating) || 5,
          comment: f.comment,
        }));
      } catch {
        return [];
      }
    },
  });

  const defaultReviews = [
    {
      id: 'rev_default_1',
      name: 'Aarav Mehta',
      role: 'B.Tech CSE Student, LPU',
      comment:
        'The Green Detox Booster arrives at 6:30 AM right outside my hostel room. It has completely replaced coffee and my energy stays high through lab sessions.',
      rating: 5,
    },
    {
      id: 'rev_default_2',
      name: 'Priya Sharma',
      role: 'University Marathon Runner',
      comment:
        'Beetroot Stamina Vitality gives me an incredible natural stamina boost before morning track workouts. Clean ingredients, no added sugar!',
      rating: 5,
    },
    {
      id: 'rev_default_3',
      name: 'Dr. Rajesh Nair',
      role: 'Faculty Member',
      comment:
        'Subscribing to the Citrus Immunity Glow has been a game-changer for the season. The glass bottle recycling initiative is also commendable.',
      rating: 5,
    },
  ];

  const allReviews = [...liveFeedback, ...defaultReviews];

  return (
    <div className="space-y-24 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 md:pt-20">
        {/* Subtle decorative background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-brand-200/30 via-citrus-100/30 to-amber-100/20 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-200/80 text-brand-800 text-xs font-semibold shadow-xs">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>100% Raw, Pure Cold-Pressed • Never Pasteurized</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-[1.15]">
            Freshness Delivered, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-emerald-600 to-citrus-500">
              Your Way.
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Elevate your daily nutrition with custom fruit & vegetable juice subscriptions. Handcrafted every dawn from organic farms, poured into glass bottles, and delivered right to your door.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/planner">
              <Button size="lg" variant="primary" icon={ArrowRight}>
                Start Your Subscription
              </Button>
            </Link>
            <Link to="/juices">
              <Button size="lg" variant="outline">
                Explore All Juices
              </Button>
            </Link>
          </div>

          {/* Key Value Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 max-w-4xl mx-auto text-left">
            {[
              { icon: Droplet, title: 'Zero Added Water', desc: '100% pure fruit extraction' },
              { icon: ShieldCheck, title: 'Zero Preservatives', desc: 'No chemicals or refined sugars' },
              { icon: Truck, title: 'Daily 6 AM Delivery', desc: 'Chilled doorstep drop' },
              { icon: Award, title: 'Glass Bottle Eco-Plan', desc: 'Return & earn loyalty credits' },
            ].map((feature, i) => (
              <div
                key={i}
                className="bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-slate-100 shadow-xs flex items-start gap-3"
              >
                <feature.icon className="w-5 h-5 text-brand-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{feature.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. FEATURED JUICE PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-citrus-600">
              Farm-Fresh Cold-Pressed
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Popular Blends of the Season
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Top-rated detox, immunity, and stamina elixirs formulated by university nutritionists.
            </p>
          </div>
          <Link to="/juices" className="text-sm font-semibold text-brand-700 hover:text-brand-800 flex items-center gap-1 group">
            Browse All 8 Blends <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {isLoading && !featuredJuices.length ? (
          <LoadingSpinner message="Fetching freshly pressed juices..." />
        ) : (
          <div className="relative overflow-hidden py-2">
            {/* Soft edge fade gradients */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-[#faf9f5] to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-[#faf9f5] to-transparent z-10" />

            {/* Continuous Horizontal Animated Slider (pauses on hover) */}
            <div className="animate-slide-horizontal gap-6">
              {[...featuredJuices, ...featuredJuices].map((juice, index) => (
                <div
                  key={`${juice._id || juice.id}-${index}`}
                  className="w-[280px] sm:w-[300px] flex-shrink-0 transition-transform duration-300 hover:-translate-y-1.5"
                >
                  <JuiceCard juice={juice} />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. HOW IT WORKS SECTION */}
      <section className="bg-brand-900 text-white py-20 rounded-3xl mx-4 sm:mx-6 lg:mx-8 px-6 sm:px-12 relative overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-citrus-400">
              Effortless Wellness
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              How JuiceTech Works
            </h2>
            <p className="text-sm text-emerald-200">
              Subscribing takes less than 2 minutes. Enjoy complete flexibility to modify, pause, or cancel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Curate Your Juice Box',
                desc: 'Select from raw cold-pressed greens, immunity citrus, and vitality elixirs. Choose individual bottle sizes (250ml to 1L).',
              },
              {
                step: '02',
                title: 'Set Frequency & Schedule',
                desc: 'Choose Daily, Alternate Days, or Weekday schedules. Pick your preferred delivery time slot (6:00 AM - 8:00 AM).',
              },
              {
                step: '03',
                title: 'Dawn Doorstep Delivery',
                desc: 'Freshly cold-pressed at 4 AM and delivered ice-cold to your campus hostel, home, or office before your day begins.',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/10 flex flex-col justify-between hover:bg-white/15 transition-colors"
              >
                <div>
                  <span className="text-4xl font-extrabold text-citrus-400 block mb-4">
                    {item.step}
                  </span>
                  <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-emerald-100/80 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center pt-4">
            <Link to="/planner">
              <Button size="lg" variant="secondary" icon={ArrowRight}>
                Build My Juice Plan Now
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. SUBSCRIPTION BENEFITS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Why Subscribe?
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Perks Built for Healthy Routines
          </h2>
          <p className="text-sm text-slate-500">
            A subscription makes consistency effortless while offering guaranteed savings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: 'Up to 10% Off Every Bottle',
              desc: 'Subscribers unlock automatic discounted rates compared to one-off purchases, with transparent pricing.',
              icon: Award,
              tag: 'Guaranteed Savings',
            },
            {
              title: 'One-Click Pause & Resume',
              desc: 'Going home for the holidays or traveling for exams? Pause deliveries anytime and resume when you are back.',
              icon: Calendar,
              tag: '100% Flexible',
            },
            {
              title: 'Glass Bottle Eco-Reward Program',
              desc: 'Return sanitized glass bottles to earn credits directly in your JuiceTech wallet or redeem eco-rewards.',
              icon: Leaf,
              tag: 'Sustainable',
            },
          ].map((benefit, i) => (
            <div
              key={i}
              className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center font-bold">
                <benefit.icon className="w-6 h-6" />
              </div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-citrus-600">
                {benefit.tag}
              </span>
              <h3 className="text-lg font-bold text-slate-800">{benefit.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{benefit.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. STUDENT & CUSTOMER TESTIMONIALS */}
      <section className="bg-slate-50 py-16 rounded-3xl mx-4 sm:mx-6 lg:mx-8 px-6 sm:px-12 border border-slate-100">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Loved by Health Enthusiasts
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Read how daily cold-pressed subscriptions are powering university students and faculty.
            </p>
          </div>

          <div className="relative overflow-hidden py-2">
            {/* Soft edge fade gradients */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-16 bg-gradient-to-r from-slate-50 to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-16 bg-gradient-to-l from-slate-50 to-transparent z-10" />

            {/* Continuous Horizontal Sliding Testimonials (pauses on hover) */}
            <div className="animate-slide-horizontal gap-6">
              {[...allReviews, ...allReviews].map((review, i) => (
                <div
                  key={`${review.id || review.name}-${i}`}
                  className="group w-[300px] sm:w-[350px] flex-shrink-0 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-3 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:border-brand-200 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(review.rating || 5)].map((_, s) => (
                        <Star
                          key={s}
                          className="w-4 h-4 fill-amber-400 transition-transform duration-300 group-hover:scale-110"
                        />
                      ))}
                    </div>
                    <p className="text-xs text-slate-600 italic leading-relaxed group-hover:text-slate-700 transition-colors">
                      "{review.comment}"
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-50 group-hover:border-brand-100 transition-colors">
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-brand-700 transition-colors">
                      {review.name}
                    </h4>
                    <span className="text-[11px] text-slate-400">{review.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-600 via-emerald-600 to-citrus-600 text-white rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-xl shadow-brand-600/20">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready for Your Daily Health Upgrade?
          </h2>
          <p className="text-sm sm:text-base text-emerald-100 max-w-xl mx-auto">
            Design your custom juice plan in minutes and receive your first cold-pressed bottle tomorrow morning.
          </p>
          <div className="flex items-center justify-center gap-4 pt-2">
            <Link to="/planner">
              <Button size="lg" variant="white" className="font-bold">
                Get Started with Juice Planner
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
