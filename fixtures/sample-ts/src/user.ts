import { add } from './math';

export class User {
  constructor(public name: string) {}

  greet(): string {
    return `hi ${this.name}`;
  }

  score(): number {
    return add(1, 1);
  }
}
