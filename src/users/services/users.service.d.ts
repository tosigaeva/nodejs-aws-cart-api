import { User } from '../models';
export declare class UsersService {
    findOne(name: string): Promise<User>;
    createOne({ name, email, password }: User): Promise<User>;
}
