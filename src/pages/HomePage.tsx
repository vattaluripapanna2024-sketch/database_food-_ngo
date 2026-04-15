import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Building2, HandHeart, HeartHandshake, ShieldCheck, Truck, Users } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useStore } from '../lib/store';

export default function HomePage() {
  const { stats, reset } = useStore();

  return (
    <div className="space-y-16">
      <section className="grid lg:grid-cols-2 gap-10 items-center">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <HeartHandshake className="h-4 w-4" />
            Food Donation & NGO Management
          </div>

          <h1 className="mt-5 text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            Connect Donors, NGOs, and Volunteers to deliver food faster.
          </h1>
          <p className="mt-4 text-slate-600 text-lg leading-relaxed">
            A working allocation system that matches donations to NGO needs using urgency, expiry time, and distance — then lets
            volunteers pick up and track delivery status end-to-end.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/donor">
              <Button>Donate Food</Button>
            </Link>
            <Link to="/volunteer">
              <Button tone="secondary">Become Volunteer</Button>
            </Link>
            <button
              onClick={reset}
              className="text-sm font-semibold text-slate-500 hover:text-slate-700 underline underline-offset-4"
            >
              Reset demo data
            </button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
          <Card className="bg-gradient-to-br from-emerald-600 to-emerald-900 text-white border-emerald-900/10">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/10 p-4">
                <div className="text-sm font-bold text-emerald-100">Meals impacted (demo)</div>
                <div className="mt-2 text-3xl font-extrabold">{stats.meals.toLocaleString()}</div>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <div className="text-sm font-bold text-emerald-100">Active volunteers</div>
                <div className="mt-2 text-3xl font-extrabold">{stats.volunteers.toLocaleString()}</div>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 sm:col-span-2">
                <div className="text-sm font-bold text-emerald-100">Partner NGOs</div>
                <div className="mt-2 text-3xl font-extrabold">{stats.ngos.toLocaleString()}</div>
              </div>
            </div>
            <p className="mt-4 text-sm text-emerald-100/90">
              This project runs without authentication and stores data locally so it works instantly.
            </p>
          </Card>
        </motion.div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        <RoleCard
          title="Donor"
          icon={<HandHeart className="h-5 w-5" />}
          desc="Create a donation with food type, quantity, pickup location, and expiry time."
          to="/donor"
        />
        <RoleCard
          title="NGO"
          icon={<Building2 className="h-5 w-5" />}
          desc="Create requests with urgency and required quantity, and track assigned volunteers."
          to="/ngo"
        />
        <RoleCard
          title="Volunteer"
          icon={<Truck className="h-5 w-5" />}
          desc="See matches ranked by urgency + expiry + distance, accept tasks, and update delivery status."
          to="/volunteer"
        />
      </section>

      <section className="grid lg:grid-cols-2 gap-6 items-start">
        <Card>
          <h2 className="text-xl font-extrabold">How it works</h2>
          <ol className="mt-4 space-y-3 text-slate-700">
            <li className="flex gap-3">
              <span className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 font-bold text-sm">
                1
              </span>
              <div>
                <div className="font-bold">Donate</div>
                <div className="text-sm text-slate-600">Donors list available food with quantity and expiry.</div>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 font-bold text-sm">
                2
              </span>
              <div>
                <div className="font-bold">NGO requests</div>
                <div className="text-sm text-slate-600">NGOs post required quantity and urgency at their location.</div>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 font-bold text-sm">
                3
              </span>
              <div>
                <div className="font-bold">Volunteer delivery</div>
                <div className="text-sm text-slate-600">
                  Volunteers accept the best match and update status: Picked Up → In Transit → Delivered.
                </div>
              </div>
            </li>
          </ol>
        </Card>

        <Card>
          <h2 className="text-xl font-extrabold">What’s implemented (real logic)</h2>
          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            <MiniFeature icon={<ShieldCheck className="h-4 w-4" />} title="No-auth runtime" desc="Runs without login; data stored locally." />
            <MiniFeature icon={<Users className="h-4 w-4" />} title="Profiles" desc="Donor/NGO/Volunteer profiles saved per role." />
            <MiniFeature icon={<Truck className="h-4 w-4" />} title="Task workflow" desc="Accept tasks + status updates affect donations/requests." />
            <MiniFeature icon={<HeartHandshake className="h-4 w-4" />} title="Smart matching" desc="Urgency + expiry + distance + quantity fit scoring." />
          </div>
        </Card>
      </section>

      <section className="rounded-[2.5rem] border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-2xl md:text-3xl font-extrabold">Ready to make an impact?</h2>
        <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
          Start by adding a donation or an NGO request — then jump into the volunteer dashboard to see ranked matches and deliver.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/donor">
            <Button>Donate Food</Button>
          </Link>
          <Link to="/ngo">
            <Button tone="secondary">NGO Dashboard</Button>
          </Link>
          <Link to="/volunteer">
            <Button tone="secondary">Volunteer Dashboard</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

function RoleCard({ title, desc, to, icon }: { title: string; desc: string; to: string; icon: ReactNode }) {
  return (
    <Link to={to} className="group">
      <Card className="h-full hover:shadow-md transition-shadow">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            {icon}
          </span>
          <div>
            <div className="font-extrabold text-slate-900">{title}</div>
            <div className="text-sm text-slate-600">{desc}</div>
          </div>
        </div>
        <div className="mt-4 text-sm font-semibold text-emerald-700 group-hover:underline underline-offset-4">
          Open dashboard →
        </div>
      </Card>
    </Link>
  );
}

function MiniFeature({ icon, title, desc }: { icon: ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 p-4">
      <div className="flex items-center gap-2 text-slate-900 font-bold">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100">{icon}</span>
        {title}
      </div>
      <div className="mt-2 text-sm text-slate-600">{desc}</div>
    </div>
  );
}

