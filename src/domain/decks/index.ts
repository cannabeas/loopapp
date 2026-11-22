import { decksRepositoryFactory } from "@/data/drizzle";
import { DeckService } from "./service";

const deckServiceFactory = () => new DeckService(decksRepositoryFactory());

export { deckServiceFactory };
export * from "./service";
