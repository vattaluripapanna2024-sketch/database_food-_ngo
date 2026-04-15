import bcrypt from 'bcryptjs';
import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  deliveries,
  donations,
  getNextId,
  ngoRequests,
  users,
  volunteers,
} from './data';
import { getMatchingSuggestions, getNearbyDonationsForNgo } from './matching';
import { UserRole } from './types';

const app = express();
const port = Number(process.env.PORT || 4000);
const jwtSecret = process.env.JWT_SECRET || 'foodshare-dev-secret';

app.use(cors());
app.use(express.json());

interface AuthRequest extends Request {
  user?: {
    user_id: number;
    role: UserRole;
  };
}

function auth(requiredRoles?: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Missing auth token' });
    }
    try {
      const token = authHeader.replace('Bearer ', '');
      const decoded = jwt.verify(token, jwtSecret) as { user_id: number; role: UserRole };
      if (requiredRoles && !requiredRoles.includes(decoded.role)) {
        return res.status(403).json({ message: 'Permission denied' });
      }
      req.user = decoded;
      next();
    } catch {
      return res.status(401).json({ message: 'Invalid token' });
    }
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: 'FoodShare Connect API' });
});

app.post('/api/auth/register', (req, res) => {
  const {
    name,
    email,
    password,
    role,
    city,
    area,
    address,
    pincode,
    gps_lat,
    gps_lng,
    vehicle_type,
    capacity,
    driver_name,
    contact_number,
  } = req.body;

  if (!name || !email || !password || !role || !city || !area || !address || !pincode) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  if (!['donor', 'ngo', 'volunteer'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
  if (users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ message: 'Email already exists' });
  }

  const user_id = getNextId('user');
  const user = {
    user_id,
    name,
    email,
    password_hash: bcrypt.hashSync(password, 8),
    role: role as UserRole,
    city,
    area,
    address,
    pincode,
    gps_lat,
    gps_lng,
  };
  users.push(user);

  if (role === 'volunteer') {
    volunteers.push({
      volunteer_id: getNextId('volunteer'),
      user_id,
      vehicle_type: vehicle_type || 'bike',
      capacity: Number(capacity || 20),
      driver_name: driver_name || name,
      contact_number: contact_number || '',
    });
  }

  res.status(201).json({ message: 'Registered successfully' });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user || !bcrypt.compareSync(String(password || ''), user.password_hash)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const token = jwt.sign({ user_id: user.user_id, role: user.role }, jwtSecret, {
    expiresIn: '8h',
  });
  res.json({
    token,
    user: {
      user_id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
      city: user.city,
      area: user.area,
      address: user.address,
      pincode: user.pincode,
    },
  });
});

app.post('/api/donations', auth(['donor']), (req: AuthRequest, res) => {
  const { food_name, food_type, quantity, expiry_time, pickup_address, city, area, special_notes } =
    req.body;
  if (!food_name || !food_type || !quantity || !expiry_time || !pickup_address || !city || !area) {
    return res.status(400).json({ message: 'Missing donation fields' });
  }
  const donation = {
    donation_id: getNextId('donation'),
    donor_id: req.user!.user_id,
    food_name,
    food_type,
    quantity: Number(quantity),
    expiry_time,
    pickup_address,
    city,
    area,
    special_notes,
    status: 'pending' as const,
  };
  donations.push(donation);
  res.status(201).json(donation);
});

app.get('/api/donations/my', auth(['donor']), (req: AuthRequest, res) => {
  res.json(donations.filter((d) => d.donor_id === req.user!.user_id));
});

app.post('/api/ngo-requests', auth(['ngo']), (req: AuthRequest, res) => {
  const { food_type, quantity, urgency, city, area, address } = req.body;
  if (!food_type || !quantity || !urgency || !city || !area || !address) {
    return res.status(400).json({ message: 'Missing NGO request fields' });
  }
  const request = {
    request_id: getNextId('request'),
    ngo_id: req.user!.user_id,
    food_type,
    quantity: Number(quantity),
    urgency,
    city,
    area,
    address,
  };
  ngoRequests.push(request);
  res.status(201).json(request);
});

app.get('/api/ngo-requests/my', auth(['ngo']), (req: AuthRequest, res) => {
  res.json(ngoRequests.filter((r) => r.ngo_id === req.user!.user_id));
});

app.get('/api/ngo/matches', auth(['ngo']), (req: AuthRequest, res) => {
  const area = typeof req.query.area === 'string' ? req.query.area : undefined;
  res.json(getNearbyDonationsForNgo(req.user!.user_id, area));
});

app.get('/api/matches/suggestions', auth(), (req, res) => {
  const city = typeof req.query.city === 'string' ? req.query.city : undefined;
  const area = typeof req.query.area === 'string' ? req.query.area : undefined;
  res.json(getMatchingSuggestions(city, area));
});

app.get('/api/volunteer/tasks', auth(['volunteer']), (req: AuthRequest, res) => {
  const user = users.find((u) => u.user_id === req.user!.user_id)!;
  const volunteer = volunteers.find((v) => v.user_id === req.user!.user_id);
  const suggestions = getMatchingSuggestions(user.city, user.area).map((s) => {
    const donation = donations.find((d) => d.donation_id === s.donation_id);
    const request = ngoRequests.find((r) => r.request_id === s.request_id);
    const ngo = users.find((u) => u.user_id === s.ngo_id);
    return { ...s, donation, request, ngo, volunteer_capacity: volunteer?.capacity ?? 0 };
  });
  res.json(suggestions);
});

app.post('/api/deliveries/assign', auth(['volunteer']), (req: AuthRequest, res) => {
  const { donation_id, request_id, vehicle_assigned } = req.body;
  if (!donation_id || !request_id || !vehicle_assigned) {
    return res.status(400).json({ message: 'Missing delivery assignment fields' });
  }
  const existing = deliveries.find((d) => d.donation_id === Number(donation_id));
  if (existing) return res.status(409).json({ message: 'Donation already assigned' });

  const volunteer = volunteers.find((v) => v.user_id === req.user!.user_id);
  if (!volunteer) return res.status(404).json({ message: 'Volunteer profile missing' });

  const donation = donations.find((d) => d.donation_id === Number(donation_id));
  if (!donation) return res.status(404).json({ message: 'Donation not found' });
  if (donation.status !== 'pending') {
    return res.status(409).json({ message: 'Donation is not pending' });
  }

  donation.status = 'assigned';
  const delivery = {
    delivery_id: getNextId('delivery'),
    donation_id: Number(donation_id),
    request_id: Number(request_id),
    volunteer_id: volunteer.volunteer_id,
    vehicle_assigned: String(vehicle_assigned),
    status: 'assigned' as const,
    pickup_time: new Date().toISOString(),
  };
  deliveries.push(delivery);

  res.status(201).json({
    ...delivery,
    notification: `Delivery assigned for donation #${donation_id}`,
  });
});

app.patch('/api/deliveries/:deliveryId/status', auth(['volunteer']), (req, res) => {
  const deliveryId = Number(req.params.deliveryId);
  const { status } = req.body;
  const allowed = ['assigned', 'picked_up', 'in_transit', 'completed'];
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

  const delivery = deliveries.find((d) => d.delivery_id === deliveryId);
  if (!delivery) return res.status(404).json({ message: 'Delivery not found' });
  delivery.status = status;

  if (status === 'completed') {
    delivery.delivery_time = new Date().toISOString();
    const donation = donations.find((d) => d.donation_id === delivery.donation_id);
    if (donation) donation.status = 'delivered';
  }

  res.json(delivery);
});

app.get('/api/deliveries/my', auth(['volunteer']), (req: AuthRequest, res) => {
  const volunteer = volunteers.find((v) => v.user_id === req.user!.user_id);
  if (!volunteer) return res.json([]);
  res.json(deliveries.filter((d) => d.volunteer_id === volunteer.volunteer_id));
});

app.listen(port, () => {
  console.log(`FoodShare Connect API running on http://localhost:${port}`);
});
