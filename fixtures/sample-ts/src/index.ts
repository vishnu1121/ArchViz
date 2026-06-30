import { add } from './math';
import { User } from './user';

export function main(): number {
  const user = new User('ada');
  user.greet();
  return add(1, 2);
}
