import { describe, it, expect } from 'vitest';
import {
  addCommunityPost,
  cheerCommunityPost,
  getCommunityFeed,
} from './pledgeStore.ts';

describe('Community pledge store', () => {
  it('returns seeded Indian community posts and regional shield count', () => {
    const feed = getCommunityFeed();
    expect(feed.activeRegionalShields).toBeGreaterThanOrEqual(14820);
    expect(feed.posts.length).toBeGreaterThanOrEqual(5);
    expect(feed.pledges.length).toBe(feed.posts.length);
  });

  it('creates a new pledge post and increments activeRegionalShields', () => {
    const before = getCommunityFeed();
    const created = addCommunityPost({
      author: 'Vikram Singh',
      neighborhood: 'Saket',
      city: 'Delhi-NCR',
      category: 'cleaning',
      message: 'Switched morning sweeping to damp mopping.',
      impactNote: 'Reduced indoor dust',
    });

    expect(created.post.author).toBe('Vikram Singh');
    expect(created.post.cheers).toBe(1);
    expect(created.activeRegionalShields).toBe(before.activeRegionalShields + 1);
  });

  it('cheers and uncheers an existing post without dropping below zero', () => {
    const firstId = getCommunityFeed().posts[0].id;
    const cheered = cheerCommunityPost(firstId, 'cheer');
    expect(cheered).not.toBeNull();
    const afterCheer = cheered!.cheers;

    const uncheered = cheerCommunityPost(firstId, 'uncheer');
    expect(uncheered?.cheers).toBe(Math.max(0, afterCheer - 1));
    expect(cheerCommunityPost('non-existent-id', 'cheer')).toBeNull();
  });
});
