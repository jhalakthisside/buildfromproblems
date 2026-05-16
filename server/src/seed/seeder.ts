import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db';
import { User } from '../models/User';
import { Category } from '../models/Category';
import { ProblemPost } from '../models/ProblemPost';
import { Tag } from '../models/Tag';
import { Comment } from '../models/Comment';
import { BuildProject } from '../models/BuildProject';
import { Role, DifficultyLevel } from '../types';

const categories = [
  { name: 'College Problems', slug: 'college-problems', description: 'Academic and campus life challenges', icon: '🎓' },
  { name: 'Productivity', slug: 'productivity', description: 'Tools and systems to get more done', icon: '⚡' },
  { name: 'AI Tools', slug: 'ai-tools', description: 'AI-powered solutions and utilities', icon: '🤖' },
  { name: 'Finance', slug: 'finance', description: 'Money management and fintech ideas', icon: '💰' },
  { name: 'Automation', slug: 'automation', description: 'Automate repetitive tasks', icon: '🔄' },
  { name: 'Developer Tools', slug: 'developer-tools', description: 'Tools for developers by developers', icon: '🛠️' },
  { name: 'Social Apps', slug: 'social-apps', description: 'Connect people in new ways', icon: '🌐' },
  { name: 'Healthcare', slug: 'healthcare', description: 'Health and wellness solutions', icon: '🏥' },
  { name: 'Education', slug: 'education', description: 'Learning and teaching tools', icon: '📚' },
  { name: 'Startup Ideas', slug: 'startup-ideas', description: 'Entrepreneurial ventures', icon: '🚀' },
  { name: 'Daily Life', slug: 'daily-life', description: 'Everyday problem solvers', icon: '🏠' },
];

const seed = async () => {
  await connectDB();
  // Clear all
  await Promise.all([User.deleteMany({}), Category.deleteMany({}), ProblemPost.deleteMany({}), Tag.deleteMany({}), Comment.deleteMany({}), BuildProject.deleteMany({})]);
  console.log('Cleared existing data');

  // Categories
  const cats = await Category.insertMany(categories);
  console.log(`Seeded ${cats.length} categories`);

  // Tags
  const tagNames = ['react', 'node', 'python', 'ai', 'machine-learning', 'mobile', 'web', 'api', 'database', 'devops', 'ux', 'saas', 'open-source', 'typescript', 'rust'];
  const tags = await Tag.insertMany(tagNames.map((n) => ({ name: n })));

  // Users
  const hash = await bcrypt.hash('password123', 12);
  const users = await User.insertMany([
    { username: 'admin', email: 'admin@bfp.com', passwordHash: hash, displayName: 'Admin User', role: Role.ADMIN, reputationScore: 5000, bio: 'Platform administrator', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Admin', skills: ['management', 'moderation'] },
    { username: 'alexdev', email: 'alex@example.com', passwordHash: hash, displayName: 'Alex Chen', reputationScore: 1250, bio: 'Full-stack developer passionate about solving real problems', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Alex', skills: ['react', 'node.js', 'python'], githubUrl: 'https://github.com/alexdev' },
    { username: 'sarahbuilds', email: 'sarah@example.com', passwordHash: hash, displayName: 'Sarah Kim', reputationScore: 890, bio: 'Building the future one project at a time', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Sarah', skills: ['rust', 'typescript', 'devops'] },
    { username: 'mjohnson', email: 'mike@example.com', passwordHash: hash, displayName: 'Mike Johnson', reputationScore: 620, bio: 'AI enthusiast and indie hacker', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Mike', skills: ['machine-learning', 'python', 'pytorch'] },
    { username: 'priyacode', email: 'priya@example.com', passwordHash: hash, displayName: 'Priya Sharma', reputationScore: 340, bio: 'CS student exploring the world of software', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Priya', skills: ['java', 'react', 'sql'] },
  ]);
  console.log(`Seeded ${users.length} users`);

  // Posts
  const posts = await ProblemPost.insertMany([
    { author: users[1]._id, category: cats[5]._id, title: 'A CLI tool that explains error messages in plain English', description: 'Every developer has spent hours debugging cryptic error messages. What if there was a CLI tool that takes an error message and explains it in simple terms, suggests fixes, and links to relevant docs?\n\nIt could:\n- Parse stack traces\n- Suggest common fixes\n- Link to StackOverflow answers\n- Support multiple languages', difficultyLevel: DifficultyLevel.INTERMEDIATE, techStackSuggestions: ['Node.js', 'OpenAI API', 'CLI'], tags: [tags[1]._id, tags[3]._id, tags[13]._id], upvoteCount: 47, commentCount: 12, viewCount: 830, trendingScore: 15.2 },
    { author: users[2]._id, category: cats[1]._id, title: 'Smart meeting notes that auto-generate action items', description: 'Meetings are productive but notes are messy. Build a tool that records meetings, transcribes them, and auto-generates structured action items with assignees and deadlines.\n\nFeatures:\n- Real-time transcription\n- AI-powered action item extraction\n- Integration with Slack/Teams\n- Calendar sync', difficultyLevel: DifficultyLevel.ADVANCED, techStackSuggestions: ['Python', 'Whisper API', 'React', 'FastAPI'], tags: [tags[3]._id, tags[4]._id, tags[6]._id], upvoteCount: 35, commentCount: 8, viewCount: 540, trendingScore: 12.1 },
    { author: users[3]._id, category: cats[2]._id, title: 'AI-powered resume tailor for specific job postings', description: 'Job seekers often send the same resume everywhere. Build an AI tool that takes your resume and a job posting URL, then tailors your resume to highlight relevant skills and experience.\n\nShould include:\n- ATS optimization\n- Keyword matching\n- Cover letter generation\n- Multiple output formats (PDF, DOCX)', difficultyLevel: DifficultyLevel.INTERMEDIATE, techStackSuggestions: ['Python', 'LangChain', 'React'], tags: [tags[3]._id, tags[4]._id, tags[12]._id], upvoteCount: 62, commentCount: 15, viewCount: 1200, trendingScore: 18.5 },
    { author: users[4]._id, category: cats[0]._id, title: 'Campus food ordering app with group ordering', description: 'College dining halls and cafeterias need a modern ordering system. Build an app where students can browse menus, place orders, and even do group orders with friends to split costs.\n\nKey features:\n- Real-time menu updates\n- Group ordering\n- Cost splitting\n- Order tracking\n- Dietary filters', difficultyLevel: DifficultyLevel.BEGINNER, techStackSuggestions: ['React Native', 'Node.js', 'MongoDB'], tags: [tags[5]._id, tags[6]._id, tags[8]._id], upvoteCount: 28, commentCount: 6, viewCount: 380, trendingScore: 8.3 },
    { author: users[1]._id, category: cats[9]._id, title: 'Open-source alternative to Calendly with better UX', description: 'Calendly is great but expensive for teams. Build an open-source scheduling tool with modern UX, team calendars, round-robin routing, and custom booking pages.\n\nMust have:\n- Google/Outlook calendar sync\n- Custom availability\n- Team scheduling\n- Embed widget\n- Webhook integrations', difficultyLevel: DifficultyLevel.ADVANCED, techStackSuggestions: ['Next.js', 'Prisma', 'PostgreSQL', 'tRPC'], tags: [tags[6]._id, tags[12]._id, tags[13]._id], upvoteCount: 89, commentCount: 22, viewCount: 2100, trendingScore: 25.7, bounty: '$500 for best implementation' },
  ]);
  console.log(`Seeded ${posts.length} posts`);

  // Update category counts
  for (const cat of cats) {
    const count = await ProblemPost.countDocuments({ category: cat._id });
    cat.postCount = count;
    await cat.save();
  }

  // Comments
  await Comment.insertMany([
    { author: users[2]._id, post: posts[0]._id, content: 'This is brilliant! I\'ve wasted so many hours on cryptic Python tracebacks. Would love to see support for Rust error messages too — they\'re informative but verbose.', upvoteCount: 8 },
    { author: users[3]._id, post: posts[0]._id, content: 'I actually started working on something similar. The tricky part is context — the same error can mean different things depending on the framework.', upvoteCount: 5 },
    { author: users[1]._id, post: posts[2]._id, content: 'The ATS optimization angle is key. Most resumes get filtered out by automated systems before a human ever sees them.', upvoteCount: 12 },
    { author: users[4]._id, post: posts[4]._id, content: 'Would love to contribute to this! The scheduling space needs more open-source options. Cal.com exists but the UX could be much better.', upvoteCount: 6 },
  ]);
  console.log('Seeded comments');

  // Build projects
  await BuildProject.insertMany([
    { builder: users[2]._id, problemPost: posts[0]._id, title: 'ErrorExplainer CLI', description: 'A Node.js CLI tool that uses GPT-4 to explain error messages. Supports JavaScript, Python, and Rust. Just pipe your error to it: `myapp 2>&1 | errorexplain`', githubUrl: 'https://github.com/sarahbuilds/error-explainer', liveDemoUrl: '', techStack: ['Node.js', 'TypeScript', 'OpenAI API'], upvoteCount: 15 },
    { builder: users[3]._id, problemPost: posts[2]._id, title: 'ResumeAI', description: 'AI-powered resume tailor built with Python and React. Upload your resume, paste a job URL, and get an optimized version in seconds.', githubUrl: 'https://github.com/mjohnson/resume-ai', liveDemoUrl: 'https://resume-ai.demo.com', techStack: ['Python', 'FastAPI', 'React', 'LangChain'], upvoteCount: 23 },
  ]);
  console.log('Seeded build projects');

  // Update build counts
  await ProblemPost.findByIdAndUpdate(posts[0]._id, { $set: { buildCount: 1 } });
  await ProblemPost.findByIdAndUpdate(posts[2]._id, { $set: { buildCount: 1 } });

  console.log('\n✅ Database seeded successfully!');
  console.log('Demo accounts (password: password123):');
  console.log('  admin@bfp.com (Admin)');
  console.log('  alex@example.com');
  console.log('  sarah@example.com');
  console.log('  mike@example.com');
  console.log('  priya@example.com');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
