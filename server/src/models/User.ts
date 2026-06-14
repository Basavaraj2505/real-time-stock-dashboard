import fs from 'fs';
import path from 'path';
import { StockSymbol } from '../config/constants';

/**
 * User document interface.
 * Matches the original Mongoose document shape.
 */
export interface IUser {
  _id: string;
  email: string;
  subscriptions: StockSymbol[];
  createdAt: Date;
  updatedAt: Date;
  save(): Promise<IUser>;
}

// Store the db.json file in the root workspace folder to survive restarts
const DB_FILE = path.join(__dirname, '../../../../db.json');

/**
 * Read users from db.json file.
 */
function readDb(): any[] {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return [];
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

/**
 * Write users to db.json file.
 */
function writeDb(data: any[]): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save to local DB file:', err);
  }
}

/**
 * High-fidelity Mock of Mongoose Model for User.
 * Bypasses real database connections.
 */
export class User {
  _id: string;
  email: string;
  subscriptions: StockSymbol[];
  createdAt: Date;
  updatedAt: Date;

  constructor(data: any) {
    this._id = data._id || Math.random().toString(36).substring(2, 9);
    this.email = data.email.toLowerCase().trim();
    this.subscriptions = data.subscriptions || [];
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
    this.updatedAt = data.updatedAt ? new Date(data.updatedAt) : new Date();
  }

  async save(): Promise<IUser> {
    const db = readDb();
    const idx = db.findIndex((u: any) => u._id === this._id || u.email === this.email);
    this.updatedAt = new Date();
    const plain = {
      _id: this._id,
      email: this.email,
      subscriptions: this.subscriptions,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
    if (idx >= 0) {
      db[idx] = plain;
    } else {
      db.push(plain);
    }
    writeDb(db);
    return this as unknown as IUser;
  }

  static async findOne(query: any): Promise<IUser | null> {
    const db = readDb();
    const email = query.email?.toLowerCase().trim();
    if (!email) return null;
    const record = db.find((u: any) => u.email === email);
    if (!record) return null;
    return new User(record) as unknown as IUser;
  }

  static findById(id: string) {
    const db = readDb();
    const record = db.find((u: any) => u._id === id);
    const instance = record ? new User(record) : null;

    // Chain to support standard model.findById(id).lean()
    const chain = {
      lean: async () => record || null,
      then: (onfulfilled?: any, onrejected?: any) => {
        return Promise.resolve(instance).then(onfulfilled, onrejected);
      }
    };
    return chain as any;
  }

  static async findByIdAndUpdate(id: string, update: any, options?: any): Promise<IUser | null> {
    const db = readDb();
    const idx = db.findIndex((u: any) => u._id === id);
    if (idx < 0) return null;

    const record = db[idx];

    if (update.$addToSet && update.$addToSet.subscriptions) {
      const symbol = update.$addToSet.subscriptions;
      if (!record.subscriptions.includes(symbol)) {
        record.subscriptions.push(symbol);
      }
    }

    if (update.$pull && update.$pull.subscriptions) {
      const symbol = update.$pull.subscriptions;
      record.subscriptions = record.subscriptions.filter((s: string) => s !== symbol);
    }

    record.updatedAt = new Date();
    db[idx] = record;
    writeDb(db);
    return new User(record) as unknown as IUser;
  }
}
