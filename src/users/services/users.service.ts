import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { getDbClient } from '../../database';
import { User } from '../models';

@Injectable()
export class UsersService {
  async findOne(name: string): Promise<User> {
    const client = await getDbClient();

    try {
      const { rows } = await client.query(
        'SELECT id, name, email, password FROM users WHERE name = $1',
        [name],
      );

      return rows[0];
    } finally {
      client.release();
    }
  }

  async createOne({ name, email, password }: User): Promise<User> {
    const client = await getDbClient();
    const id = randomUUID();

    try {
      const { rows } = await client.query(
        `
          INSERT INTO users (id, name, email, password)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (name) DO UPDATE SET
            email = COALESCE(EXCLUDED.email, users.email),
            password = EXCLUDED.password
          RETURNING id, name, email, password
        `,
        [id, name, email ?? null, password],
      );

      return rows[0];
    } finally {
      client.release();
    }
  }
}
