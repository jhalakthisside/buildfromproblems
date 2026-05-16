/**
 * Wilson Score trending algorithm with time decay.
 * Balances upvotes/engagement with recency.
 */
export const calculateTrendingScore = (
  upvotes: number,
  comments: number,
  builds: number,
  views: number,
  createdAt: Date
): number => {
  // Engagement score: weighted sum
  const engagement = upvotes * 3 + comments * 2 + builds * 10 + views * 0.1;

  // Time decay: hours since creation
  const hoursAge = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);
  const gravity = 1.8; // Higher = faster decay

  // Hacker News-style ranking
  return engagement / Math.pow(hoursAge + 2, gravity);
};

/**
 * Reputation points configuration
 */
export const REPUTATION_POINTS = {
  POST_CREATED: 5,
  POST_UPVOTED: 2,
  POST_DOWNVOTED: -1,
  COMMENT_CREATED: 1,
  COMMENT_UPVOTED: 1,
  BUILD_SUBMITTED: 15,
  BUILD_UPVOTED: 3,
  RECEIVED_FOLLOW: 2,
} as const;
