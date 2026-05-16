import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { BadRequestError, ConflictError, NotFoundError, UnauthorizedError } from '../utils/errors';

export class AuthService {
  async register(data: { username: string; email: string; password: string; displayName: string }) {
    // Check existing
    const existingUser = await User.findOne({
      $or: [{ email: data.email }, { username: data.username }],
    });
    if (existingUser) {
      throw new ConflictError(
        existingUser.email === data.email ? 'Email already registered' : 'Username already taken'
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({
      username: data.username,
      email: data.email,
      passwordHash,
      displayName: data.displayName,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${data.displayName}`,
    });

    const accessToken = generateAccessToken({ userId: user._id.toString(), role: user.role });
    const refreshToken = generateRefreshToken({ userId: user._id.toString(), role: user.role });

    user.refreshToken = refreshToken;
    await user.save();

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken,
    };
  }

  async login(data: { email: string; password: string }) {
    const user = await User.findOne({ email: data.email }).select('+passwordHash +refreshToken');
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (user.isBanned) {
      throw new UnauthorizedError('Account has been suspended');
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const accessToken = generateAccessToken({ userId: user._id.toString(), role: user.role });
    const refreshToken = generateRefreshToken({ userId: user._id.toString(), role: user.role });

    user.refreshToken = refreshToken;
    await user.save();

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(token: string) {
    try {
      const decoded = verifyRefreshToken(token);
      const user = await User.findById(decoded.userId).select('+refreshToken');

      if (!user || user.refreshToken !== token) {
        throw new UnauthorizedError('Invalid refresh token');
      }

      const accessToken = generateAccessToken({ userId: user._id.toString(), role: user.role });
      const refreshToken = generateRefreshToken({ userId: user._id.toString(), role: user.role });

      user.refreshToken = refreshToken;
      await user.save();

      return { accessToken, refreshToken };
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }
  }

  async logout(userId: string) {
    await User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
  }

  async getMe(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new NotFoundError('User');
    return user;
  }
}

export const authService = new AuthService();
