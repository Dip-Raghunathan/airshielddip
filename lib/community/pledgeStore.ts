import type { CommunityPledge } from '../types.ts';

export interface CommunityPostRecord {
  id: string;
  author: string;
  neighborhood: string;
  city: string;
  category: 'transit' | 'heating' | 'cleaning' | 'community';
  message: string;
  impactNote: string;
  cheers: number;
  createdAtLabel: string;
}

let activeRegionalShields = 14820;

const communityPosts: CommunityPostRecord[] = [
  {
    id: 'post-1',
    author: 'Meera & Kabir Nair',
    neighborhood: 'Mayur Vihar Phase 1',
    city: 'Delhi-NCR',
    category: 'heating',
    message:
      'Our RWA pooled ₹4,200 to gift three oil-filled electric heaters to our gate security guards so no plastic or dry leaves are burned near our ground-floor flats after 9 PM.',
    impactNote: 'Eliminated nightly open-fire smoke plume',
    cheers: 64,
    createdAtLabel: '18 mins ago',
  },
  {
    id: 'post-2',
    author: 'Rohan Malhotra',
    neighborhood: 'DLF Phase 4',
    city: 'Gurugram',
    category: 'transit',
    message:
      'Switched my 24 km round-trip office commute to Rapid Metro + shared EV shuttle all week during GRAP Stage III.',
    impactNote: 'Spared ~51 g tailpipe exhaust today',
    cheers: 41,
    createdAtLabel: '42 mins ago',
  },
  {
    id: 'post-3',
    author: 'Dr. Ananya Chatterjee',
    neighborhood: 'Ballygunge Place',
    city: 'Kolkata',
    category: 'cleaning',
    message:
      'Built two DIY Corsi-Rosenthal filter boxes with MERV-13 panels for our parents’ bedroom and clinic waiting corner. Indoor PM dropped noticeably overnight.',
    impactNote: 'Active 85% indoor PM2.5 filtration',
    cheers: 53,
    createdAtLabel: '1 hr ago',
  },
  {
    id: 'post-4',
    author: 'Zainab & Tariq Siddiqui',
    neighborhood: 'Gulberg III',
    city: 'Lahore',
    category: 'community',
    message:
      'Replaced dry morning street sweeping in our lane with damp bucket mopping at 1 PM during solar mixing so toddlers aren’t walking through kicked-up soot.',
    impactNote: '18 households joined wet-mop protocol',
    cheers: 79,
    createdAtLabel: '2 hrs ago',
  },
  {
    id: 'post-5',
    author: 'Siddharth Verma',
    neighborhood: 'Gomti Nagar',
    city: 'Lucknow',
    category: 'transit',
    message:
      'Organized a 4-family school carpool rota with cabin AC locked on internal air recirculation so only 1 car idles near the school gate instead of 4.',
    impactNote: '3 fewer cold-start cars at school pickup',
    cheers: 36,
    createdAtLabel: '3 hrs ago',
  },
];

const VALID_CATEGORIES = new Set(['transit', 'heating', 'cleaning', 'community']);

export function getCommunityFeed(): {
  activeRegionalShields: number;
  posts: CommunityPostRecord[];
  pledges: CommunityPledge[];
} {
  const pledges: CommunityPledge[] = communityPosts.map((p) => ({
    id: p.id,
    author: p.author,
    subRegion: `${p.neighborhood}, ${p.city}`,
    action: p.message,
    impactScore: Math.min(100, 15 + Math.round(p.cheers / 2)),
    timestamp: p.createdAtLabel,
    cheersCount: p.cheers,
  }));

  return {
    activeRegionalShields,
    posts: [...communityPosts],
    pledges,
  };
}

export function addCommunityPost(input: {
  author: string;
  neighborhood: string;
  city: string;
  category: string;
  message: string;
  impactNote?: string;
}): { post: CommunityPostRecord; activeRegionalShields: number } {
  const category = VALID_CATEGORIES.has(input.category)
    ? (input.category as CommunityPostRecord['category'])
    : 'community';

  const newPost: CommunityPostRecord = {
    id: `post-${Date.now()}`,
    author: input.author.trim().slice(0, 60),
    neighborhood: input.neighborhood.trim().slice(0, 60),
    city: input.city.trim().slice(0, 40),
    category,
    message: input.message.trim().slice(0, 320),
    impactNote:
      input.impactNote && input.impactNote.trim().length > 0
        ? input.impactNote.trim().slice(0, 80)
        : 'Verified household clean-air action',
    cheers: 1,
    createdAtLabel: 'Just now',
  };

  communityPosts.unshift(newPost);
  activeRegionalShields += 1;

  return { post: newPost, activeRegionalShields };
}

export function cheerCommunityPost(
  id: string,
  action: 'cheer' | 'uncheer'
): { id: string; cheers: number } | null {
  const post = communityPosts.find((item) => item.id === id);
  if (!post) return null;
  const delta = action === 'uncheer' ? -1 : 1;
  post.cheers = Math.max(0, post.cheers + delta);
  return { id: post.id, cheers: post.cheers };
}
