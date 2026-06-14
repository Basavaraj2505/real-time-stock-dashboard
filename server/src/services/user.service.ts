import { User, IUser } from '../models/User';
import { StockSymbol } from '../config/constants';

/**
 * Find an existing user by email, or create a new one.
 * Used during login — no password required.
 */
export const findOrCreateUser = async (email: string): Promise<IUser> => {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) return existing;

  const newUser = new User({
    email: normalizedEmail,
    subscriptions: [],
  });
  return newUser.save();
};

/**
 * Get a user document by their MongoDB _id.
 */
export const getUserById = async (id: string): Promise<IUser | null> => {
  return User.findById(id);
};

/**
 * Retrieve the list of stock subscriptions for a user.
 */
export const getUserSubscriptions = async (userId: string): Promise<StockSymbol[]> => {
  const user = await User.findById(userId).lean();
  return (user?.subscriptions as StockSymbol[]) ?? [];
};

/**
 * Add a stock to the user's subscriptions.
 * Uses $addToSet to prevent duplicate entries.
 */
export const addSubscription = async (
  userId: string,
  symbol: StockSymbol
): Promise<StockSymbol[]> => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $addToSet: { subscriptions: symbol } },
    { new: true }
  );
  return (user?.subscriptions as StockSymbol[]) ?? [];
};

/**
 * Remove a stock from the user's subscriptions.
 * Uses $pull to safely remove the symbol.
 */
export const removeSubscription = async (
  userId: string,
  symbol: StockSymbol
): Promise<StockSymbol[]> => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $pull: { subscriptions: symbol } },
    { new: true }
  );
  return (user?.subscriptions as StockSymbol[]) ?? [];
};
