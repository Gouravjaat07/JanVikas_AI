// Domain constants shared across pages: categories, colours, constituencies, nav.

import {
  Landmark, Send, ScrollText, Gauge, Eye, Scale, Vote, Bell,
  FileText, FileSearch, TrendingUp, Wallet, Network, MapPin, Trophy,
} from 'lucide-react'

export const CATEGORIES = [
  'Roads & Transport', 'Water Supply', 'Sanitation & Waste', 'Electricity',
  'Healthcare', 'Education', 'Public Safety', 'Housing', 'Environment',
  'Corruption', 'Employment', 'Other',
]

export const CATEGORY_ICONS = {
  'Roads & Transport': '🛣️',
  'Water Supply': '💧',
  'Sanitation & Waste': '🗑️',
  'Electricity': '⚡',
  'Healthcare': '🏥',
  'Education': '🎓',
  'Public Safety': '🛡️',
  'Housing': '🏘️',
  'Environment': '🌳',
  'Corruption': '⚖️',
  'Employment': '💼',
  'Other': '📌',
}

export const URGENCY_COLORS = {
  critical: 'bg-red-100 text-red-800 border-red-300',
  high: 'bg-orange-100 text-orange-800 border-orange-300',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  low: 'bg-emerald-100 text-emerald-800 border-emerald-300',
}

export const STATUS_COLORS = {
  submitted: 'bg-blue-100 text-blue-800 border-blue-300',
  acknowledged: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  in_progress: 'bg-amber-100 text-amber-800 border-amber-300',
  resolved: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  rejected: 'bg-gray-100 text-gray-800 border-gray-300',
}

export const CONSTITUENCIES = [
  'North Mumbai', 'South Mumbai', 'North-East Mumbai', 'North-West Mumbai',
  'South-Central Mumbai', 'North-Central Mumbai', 'Delhi (Chandni Chowk)',
  'Bengaluru South', 'Chennai Central', 'Kolkata Uttar', 'Pune',
]

// Primary nav (always-visible top-nav items)
export const NAV = [
  { id: 'home', label: 'Home', icon: Landmark },
  { id: 'submit', label: 'Submit', icon: Send },
  { id: 'track', label: 'My Complaints', icon: ScrollText },
  { id: 'mp', label: 'MP Dashboard', icon: Gauge },
  { id: 'transparency', label: 'Transparency', icon: Eye },
]

// Extended tools — accessed via grouped dropdowns.
export const NAV_GROUPS = [
  {
    group: 'Citizen',
    items: [
      { id: 'polls', label: 'Polls & Surveys', icon: Vote, desc: 'Vote on constituency priorities' },
      { id: 'notifications', label: 'Notifications', icon: Bell, desc: 'Live alerts & updates' },
    ],
  },
  {
    group: 'MP Tools',
    items: [
      { id: 'debate', label: 'AI Debate', icon: Scale, desc: 'Compare two projects head-to-head' },
      { id: 'recommendations', label: 'Recommendations', icon: Trophy, desc: 'AI-ranked development projects' },
      { id: 'planner', label: 'Development Planner', icon: Wallet, desc: 'AI budget allocator' },
      { id: 'impact', label: 'Impact Prediction', icon: TrendingUp, desc: 'Forecast a project\'s impact' },
      { id: 'gap', label: 'Gap Analysis', icon: Gauge, desc: 'Sector-wise infrastructure gaps' },
      { id: 'dpr', label: 'DPR Generator', icon: FileText, desc: 'One-click Detailed Project Report' },
      { id: 'doc', label: 'Document Analysis', icon: FileSearch, desc: 'Analyse tenders / RFPs / DPRs' },
    ],
  },
  {
    group: 'Analytics',
    items: [
      { id: 'graph', label: 'Knowledge Graph', icon: Network, desc: 'Issues ↔ schemes ↔ departments' },
      { id: 'heatmap', label: 'Demand Heatmap', icon: MapPin, desc: 'Digital twin constituency map' },
    ],
  },
]

// Flat lookup for the router / active-nav highlighting.
export const ALL_NAV = [...NAV, ...NAV_GROUPS.flatMap(g => g.items)]
