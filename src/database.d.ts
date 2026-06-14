import { Pool, PoolClient } from 'pg';
export declare const dbPool: Pool;
export declare function assertDatabaseConfig(): void;
export declare function getDbClient(): Promise<PoolClient>;
