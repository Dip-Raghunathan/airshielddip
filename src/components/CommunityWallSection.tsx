import React, { useState } from 'react';
import { Heart, Send, Users } from 'lucide-react';
import { CommunityPost, PledgeCategory } from '../types/aeroshield';
import { TranslationBundle } from '../data/i18n';

interface CommunityWallSectionProps {
  posts: CommunityPost[];
  activeRegionalShields: number;
  activeCity: string;
  isLoading: boolean;
  onCheer: (postId: string) => void;
  onSubmitPost: (payload: {
    author: string;
    neighborhood: string;
    city: string;
    category: PledgeCategory;
    message: string;
    impactNote: string;
  }) => Promise<boolean>;
  t: TranslationBundle;
}

const CATEGORY_FILTERS: { value: 'all' | PledgeCategory; label: string }[] = [
  { value: 'all', label: 'All Actions' },
  { value: 'transit', label: 'Transit & Metro' },
  { value: 'heating', label: 'Guard Heaters' },
  { value: 'cleaning', label: 'Wet Mopping' },
  { value: 'community', label: 'RWA & Schools' },
];

export const CommunityWallSection: React.FC<CommunityWallSectionProps> = ({
  posts,
  activeRegionalShields,
  activeCity,
  isLoading,
  onCheer,
  onSubmitPost,
  t,
}) => {
  const [filter, setFilter] = useState<'all' | PledgeCategory>('all');
  const [author, setAuthor] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState(activeCity);
  const [category, setCategory] = useState<PledgeCategory>('transit');
  const [message, setMessage] = useState('');
  const [impactNote, setImpactNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const visiblePosts =
    filter === 'all' ? posts : posts.filter((p) => p.category === filter);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!author.trim() || !neighborhood.trim() || !message.trim()) {
      setFormError('Please fill in your name, neighborhood, and micro-action message.');
      return;
    }
    setSubmitting(true);
    const ok = await onSubmitPost({
      author: author.trim(),
      neighborhood: neighborhood.trim(),
      city: city.trim() || activeCity,
      category,
      message: message.trim(),
      impactNote: impactNote.trim(),
    });
    setSubmitting(false);
    if (ok) {
      setAuthor('');
      setNeighborhood('');
      setMessage('');
      setImpactNote('');
    } else {
      setFormError('Could not post pledge right now. Please try again.');
    }
  };

  return (
    <section aria-label="Community Clean Air Wall and Action Pledges" className="space-y-5">
      {/* Header & Live Regional Shield Count */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
            {t.community.heading}
          </h2>
          <p className="text-sm text-slate-600 mt-1">{t.community.subheading}</p>
        </div>

        <div className="bg-teal-50/70 border border-teal-200 rounded-xl px-4 py-3 flex items-center gap-3 shrink-0">
          <Users className="w-5 h-5 text-teal-700" aria-hidden="true" />
          <div>
            <div className="text-xs text-teal-800 font-medium">
              {t.community.activeShieldsLabel}
            </div>
            <div className="text-2xl font-display font-bold text-slate-900 tabular-nums">
              {activeRegionalShields.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Pledge Composer */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5"
        >
          <h3 className="text-base font-display font-semibold text-slate-900">
            {t.community.postPledgeTitle}
          </h3>

          <div>
            <label htmlFor="pledge-author" className="block text-xs font-medium text-slate-700 mb-1">
              Family or Name
            </label>
            <input
              id="pledge-author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g., Sharma Family"
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="pledge-neighborhood" className="block text-xs font-medium text-slate-700 mb-1">
                Neighborhood
              </label>
              <input
                id="pledge-neighborhood"
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Sector 50"
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div>
              <label htmlFor="pledge-city" className="block text-xs font-medium text-slate-700 mb-1">
                City
              </label>
              <input
                id="pledge-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={activeCity}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pledge-category" className="block text-xs font-medium text-slate-700 mb-1">
              Action Type
            </label>
            <select
              id="pledge-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as PledgeCategory)}
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer"
            >
              <option value="transit">Metro / Carpool Switch</option>
              <option value="heating">Electric Heater for Guard</option>
              <option value="cleaning">Society Wet Mopping</option>
              <option value="community">Neighborhood Clean-Air Drive</option>
            </select>
          </div>

          <div>
            <label htmlFor="pledge-message" className="block text-xs font-medium text-slate-700 mb-1">
              What did your household do today?
            </label>
            <textarea
              id="pledge-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g., Gifted an oil heater to our lane security cabin and switched to wet mopping..."
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label htmlFor="pledge-impact" className="block text-xs font-medium text-slate-700 mb-1">
              Estimated Local Benefit (optional)
            </label>
            <input
              id="pledge-impact"
              type="text"
              value={impactNote}
              onChange={(e) => setImpactNote(e.target.value)}
              placeholder="e.g., 2 fewer open fires tonight"
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          {formError && (
            <p className="text-xs text-rose-700" role="alert">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Posting...' : t.community.submitPledge}</span>
          </button>
        </form>

        {/* Community Feed */}
        <div className="lg:col-span-8 space-y-4" aria-live="polite">
          {/* Interactive Filter Tabs */}
          <div role="group" aria-label="Filter community actions" className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORY_FILTERS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                aria-pressed={filter === tab.value}
                onClick={() => setFilter(tab.value)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.value
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-slate-200 rounded-2xl p-5 h-32 animate-pulse"
                />
              ))}
            </div>
          ) : visiblePosts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
              <p className="text-sm text-slate-600">
                No pledges in this category yet. Share the first action for your neighborhood.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visiblePosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900">
                        {post.author}
                      </h4>
                      <div className="text-xs text-slate-500">
                        {post.neighborhood} · {post.city} · {post.createdAtLabel}
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-pressed={Boolean(post.cheeredByMe)}
                      onClick={() => onCheer(post.id)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        post.cheeredByMe
                          ? 'bg-teal-50 border-teal-300 text-teal-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          post.cheeredByMe ? 'fill-teal-700 text-teal-700' : 'text-slate-500'
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {post.cheeredByMe ? t.community.cheeredLabel : t.community.cheerLabel}
                      </span>
                      <span className="font-mono tabular-nums">({post.cheers})</span>
                    </button>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{post.message}</p>

                  <div className="text-xs text-teal-800 font-medium">
                    Impact · {post.impactNote}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
