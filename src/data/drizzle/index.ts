import { DrizzleDecksRepository } from "./decks";

const decksRepositoryFactory = () => DrizzleDecksRepository.singleton();

export { decksRepositoryFactory };
